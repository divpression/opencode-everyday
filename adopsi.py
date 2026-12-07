#!/usr/bin/env python3
"""Compare one existing OpenCode JSON file against the adjacent distribution."""
import ctypes
import fcntl
import grp
import json
import os
import pwd
import re
import secrets
import signal
import stat
import sys
from contextlib import ExitStack
from fnmatch import fnmatchcase
from itertools import pairwise
from pathlib import Path

SERVERS = ("github", "context7", "codebase-memory", "playwright")
SECTIONS = (*SERVERS, "plannotator")
CONFLICT = ("konflik — pertahankan definisi lokal; tinjau manual", (), None)
ADD = "tambah deklarasi dari paket"
SAME = ("sudah sesuai", (), None)


class Refuse(Exception):
    """Only static, public messages may be shown to the user."""


def unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise Refuse("kunci ganda; tentukan maksudnya secara manual")
    return obj


def invalid_number(_):
    raise Refuse("angka bukan JSON; tinjau manual")


JSON = json.JSONDecoder(object_pairs_hook=unique, parse_constant=invalid_number)
SPACE = re.compile(r"[ \t\r\n]*").match


def pin(current, wanted, path):
    if current == wanted:
        return "sudah disematkan; opsi lokal dipertahankan", (), None
    if current == wanted.rsplit("@", 1)[0] + "@latest":
        return "sematkan versi paket saja; opsi lokal dipertahankan", path, wanted
    return CONFLICT


def compare_plugin(old, entry):
    plugins = old.get("plugins", [])
    if "plugin" in old or not isinstance(plugins, list):
        return CONFLICT
    base = entry["package"].rsplit("@", 1)[0]
    found = None
    for i, item in enumerate(plugins):
        spec = item.get("package") if isinstance(item, dict) else item
        if not isinstance(spec, str):
            return CONFLICT
        if spec == base or spec.startswith(base + "@"):
            if found:
                return CONFLICT
            path = ("plugins", i) + (("package",) if isinstance(item, dict) else ())
            found = SAME if item == entry else pin(spec, entry["package"], path)
        elif "plannotator" in spec.lower() or fnmatchcase("plannotator", spec.removeprefix("-")):
            return CONFLICT
    return found or (ADD, ("plugins", len(plugins)), entry)


def same_service(server, name, entry):
    if not isinstance(server, dict):
        return False
    if "url" in entry:
        base = entry["url"].rstrip("/").removesuffix("/oauth")
        url = server.get("url")
        return isinstance(url, str) and (url.rstrip("/") == base or url.startswith(base + "/"))
    cmd = server.get("command")
    if not isinstance(cmd, list) or not cmd or not all(isinstance(arg, str) for arg in cmd):
        return False
    if name == "codebase-memory":
        return Path(cmd[0]).name == "codebase-memory-mcp"
    return any(arg == "@playwright/mcp" or arg.startswith("@playwright/mcp@") for arg in cmd)


def compare(old, public, name):
    if name == "plannotator":
        return compare_plugin(old, public["plugins"][0])
    mcp = old.get("mcp", {})
    if not isinstance(mcp, dict) or mcp.keys() - {"timeout", "servers"}:
        return CONFLICT
    servers = mcp.get("servers", {})
    if not isinstance(servers, dict):
        return CONFLICT
    entry = public["mcp"]["servers"][name]
    path = ("mcp", "servers", name)
    if any(same_service(s, name, entry) for other, s in servers.items() if other != name):
        return CONFLICT
    if name not in servers:
        return ADD, path, entry
    current = servers[name]
    if json.dumps(current, sort_keys=True) == json.dumps(entry, sort_keys=True):
        return SAME
    if name == "playwright" and isinstance(current, dict) and current.get("type") == "local":
        cmd = current.get("command")
        if isinstance(cmd, list) and len(cmd) > 1 and cmd[0] == "npx":
            index = 2 if cmd[1] in ("-y", "--yes") else 1
            if index < len(cmd):
                return pin(cmd[index], entry["command"][2], (*path, "command", index))
    return CONFLICT


def splice(text, path, value):
    """Change one JSON value or insert at the closest existing container; copy all other bytes."""
    start = SPACE(text, 0).end()
    for depth, key in enumerate(path):
        first = cursor = SPACE(text, start + 1).end()
        last = start + 1
        index = 0
        while text[cursor] not in "}]":
            item = index
            if text[start] == "{":
                item, end = JSON.raw_decode(text, cursor)
                cursor = SPACE(text, SPACE(text, end).end() + 1).end()
            _, end = JSON.raw_decode(text, cursor)
            if item == key:
                start = cursor
                break
            last = end
            index += 1
            cursor = SPACE(text, end).end()
            if text[cursor] == ",":
                cursor = SPACE(text, cursor + 1).end()
        else:
            for missing in reversed(path[depth + 1:]):
                value = [value] if missing == 0 else {missing: value}
            leading = text[start + 1:first]
            newline = "\r\n" if "\r\n" in leading else "\n"
            if "\n" in leading:
                indent = leading.rsplit("\n", 1)[1] + ("" if index else "  ")
                gap = newline + indent
                rendered = json.dumps(value, indent=2).replace("\n", gap)
            else:
                gap = " " if index else ""
                rendered = json.dumps(value)
            field = json.dumps(key) + ": " if isinstance(key, str) else ""
            return text[:last] + ("," if index else "") + gap + field + rendered + text[last:]
    return text[:start] + json.dumps(value) + text[end:]


def require(condition, message):
    if not condition:
        raise Refuse(message)


DIRECTORY = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW


def descriptor(stack, *args, **kwargs):
    fd = os.open(*args, **kwargs)
    stack.callback(os.close, fd)
    return fd


def others_can_write(fd):
    """World write, or group write unless the group is the owner's own private group."""
    info = os.fstat(fd)
    if info.st_mode & 0o002:
        return True
    if not info.st_mode & 0o020:
        return False
    try:
        owner = pwd.getpwuid(info.st_uid)
        # shortcut: getpwall() sees only enumerable accounts, upgrade if groups come from a directory service.
        private = (info.st_gid == owner.pw_gid and set(grp.getgrgid(info.st_gid).gr_mem) <= {owner.pw_name}
                   and all(user.pw_uid == owner.pw_uid for user in pwd.getpwall() if user.pw_gid == info.st_gid))
        # With an ACL the group bits are its mask, so named users or groups may write too.
        return not (private and "system.posix_acl_access" not in os.listxattr(fd))
    except (KeyError, OSError):
        return True


class Reviewed:
    """Hold the reviewed file and its directory open across the user's decision."""

    def __init__(self, stack, path):
        self.path = path
        self.parent = descriptor(stack, path.parent, DIRECTORY)
        self.fd = descriptor(stack, path.name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK | os.O_NOATIME,
                             dir_fd=self.parent)
        self.stat = os.fstat(self.fd)
        require(stat.S_ISREG(self.stat.st_mode) and self.stat.st_nlink == 1 and self.stat.st_uid == os.getuid(),
                "perlu berkas biasa milik sendiri dengan satu nama")
        require(not others_can_write(self.fd),
                "berkas dapat ditulis oleh grup atau pihak lain; jalankan chmod go-w pada berkas itu")
        self.raw = os.pread(self.fd, self.stat.st_size + 1, 0)
        self.check()

    def check(self):
        self.check_parent()
        current = self.path.lstat()
        require(os.path.samestat(current, self.stat) and current.st_ctime_ns == self.stat.st_ctime_ns
                and len(self.raw) == self.stat.st_size and os.pread(self.fd, len(self.raw) + 1, 0) == self.raw,
                "berkas berubah sejak ditinjau; ulangi perbandingan")

    def check_parent(self):
        require(self.path.parent.resolve(strict=True) == self.path.parent
                and os.path.samestat(self.path.parent.stat(), os.fstat(self.parent)),
                "direktori berubah atau berupa symlink")


def exchange(directory, slot, target):
    # Linux RENAME_EXCHANGE preserves the displaced inode even if an editor renamed at commit.
    if ctypes.CDLL(None, use_errno=True).renameat2(directory, os.fsencode(slot), target.parent,
                                                  os.fsencode(target.path.name), 2) != 0:
        raise OSError(ctypes.get_errno(), "renameat2")


def named(fd, directory, name):
    try:
        return os.path.samestat(os.fstat(fd), os.stat(name, dir_fd=directory, follow_symlinks=False))
    except FileNotFoundError:
        return False


def attributes(fd):
    return {k: os.getxattr(fd, k) for k in os.listxattr(fd)}


def stage(fd, data, target):
    with os.fdopen(os.dup(fd), "wb") as file:
        file.write(data)
    if os.fstat(fd).st_gid != target.stat.st_gid:
        os.fchown(fd, -1, target.stat.st_gid)
    os.fchmod(fd, stat.S_IMODE(target.stat.st_mode))
    attrs = attributes(target.fd)
    inherited = attributes(fd)
    for name, value in attrs.items():
        if inherited.get(name) != value:
            os.setxattr(fd, name, value)
    require(attributes(fd) == attrs and os.fstat(fd).st_gid == target.stat.st_gid
            and os.fstat(fd).st_mode == target.stat.st_mode and os.pread(fd, len(data) + 1, 0) == data,
            "salinan tidak persis; dibatalkan")
    return attrs


def install(source, target, data):
    interrupted = []
    with ExitStack() as stack:
        previous = signal.signal(signal.SIGIO, lambda *_: interrupted.append(True))
        stack.callback(signal.signal, signal.SIGIO, previous)
        fcntl.flock(target.parent, fcntl.LOCK_EX | fcntl.LOCK_NB)
        for item in (source, target):
            item.check()
            fcntl.fcntl(item.fd, fcntl.F_SETLEASE, fcntl.F_RDLCK)
            stack.callback(fcntl.fcntl, item.fd, fcntl.F_SETLEASE, fcntl.F_UNLCK)
        base = descriptor(stack, "..", DIRECTORY, dir_fd=target.parent)
        for directory in (target.parent, base):
            info = os.fstat(directory)
            require(info.st_uid == os.getuid() and info.st_dev == target.stat.st_dev,
                    "pemasangan memerlukan direktori milik sendiri pada sistem berkas yang sama")
            require(not others_can_write(directory),
                    "direktori konfigurasi atau induknya dapat ditulis oleh grup atau pihak lain; "
                    "jalankan chmod go-w pada direktori itu")
        folder = ".adopsi-" + secrets.token_hex(8)
        os.mkdir(folder, 0o700, dir_fd=base)
        private = descriptor(stack, folder, DIRECTORY, dir_fd=base)
        slot = "sebelum.bak"
        staged = descriptor(stack, slot, os.O_RDWR | os.O_CREAT | os.O_EXCL, 0o600, dir_fd=private)
        keep = False
        try:
            attrs = stage(staged, data, target)
            for fd in (staged, private, base):
                os.fsync(fd)
            source.check()
            target.check()
            require(not interrupted and named(staged, private, slot) and not os.path.lexists(target.path.with_suffix(".jsonc")),
                    "penulis lain atau JSONC terdeteksi; ulangi perbandingan")
            exchange(private, slot, target)
            keep = True
            try:
                source.check()
                target.check_parent()
                old = os.fstat(target.fd)
                # Exchange itself changes ctime; check the displaced inode's other attributes.
                unchanged = all(getattr(old, k) == getattr(target.stat, k) for k in
                                ("st_mode", "st_uid", "st_gid", "st_nlink", "st_size", "st_mtime_ns"))
                require(not interrupted and named(target.fd, private, slot)
                        and named(staged, target.parent, target.path.name)
                        and unchanged and attributes(target.fd) == attrs
                        and not os.path.lexists(target.path.with_suffix(".jsonc")),
                        "terjadi perubahan saat penggantian; ulangi perbandingan")
                require(os.pread(staged, len(data) + 1, 0) == data, "isi aktif berubah lagi; periksa secara privat")
            except (OSError, Refuse):
                if named(staged, target.parent, target.path.name) and os.pread(staged, len(data) + 1, 0) == data:
                    exchange(private, slot, target)
                    keep = not named(staged, private, slot)
                raise
            os.fsync(target.parent)
            os.fsync(private)
        finally:
            if keep:
                print(f"Periksa cadangan privat di sebelah direktori konfigurasi: {folder}/{slot}")
            elif named(staged, private, slot):
                os.unlink(slot, dir_fd=private)
                os.rmdir(folder, dir_fd=base)


def main():
    if len(sys.argv) not in (2, 3) or (len(sys.argv) == 3 and sys.argv[2] not in SECTIONS):
        raise Refuse("pakai: python3 adopsi.py /lokasi/opencode.json "
                     "[github|context7|codebase-memory|playwright|plannotator]")
    target = Path(sys.argv[1]).absolute()
    if target.name != "opencode.json" or os.path.lexists(target.with_suffix(".jsonc")):
        raise Refuse("JSONC atau dua sumber; tinjau manual")
    with ExitStack() as stack:
        source = Reviewed(stack, Path(__file__).absolute().with_name("opencode.json"))
        active = Reviewed(stack, target)
        public = JSON.decode(source.raw.decode())
        text = active.raw.decode()
        old = JSON.decode(text)
        require(isinstance(old, dict), "objek JSON diperlukan; tinjau manual")
        names = sys.argv[2:] or SECTIONS
        for name in names:
            status, path, value = compare(old, public, name)
            print(f"{name}: {status}")
        if len(sys.argv) == 2:
            return
        require(status != CONFLICT[0], "konflik; tidak diterapkan")
        if not path:
            print("Dilewati: tidak ada perubahan.")
            return
        revised = splice(text, path, value)
        # Independently verify the complete parsed result, including every unselected field.
        parent = old
        for key, following in pairwise(path):
            if isinstance(parent, dict) and key not in parent:
                parent[key] = [] if isinstance(following, int) else {}
            parent = parent[key]
        last = path[-1]
        if isinstance(parent, list):
            parent[last:last + 1] = [value]
        else:
            parent[last] = value
        require(JSON.decode(revised) == old, "hasil melampaui bagian yang dipilih; dibatalkan")
        print("Terapkan hanya bagian ini? Ketik ya untuk menyimpan:", flush=True)
        if sys.stdin.readline().strip() != "ya":
            print("Dilewati: dibatalkan.")
            return
        install(source, active, revised.encode())
        print(f"Diterapkan: {name}.")


if __name__ == "__main__":
    try:
        main()
    except (json.JSONDecodeError, UnicodeError):
        sys.exit("Gagal: bukan JSON UTF-8 ketat (misalnya komentar, koma terakhir atau sintaks rusak); tinjau manual.")
    except (Refuse, OSError, ValueError, RecursionError, KeyError, TypeError, IndexError, AttributeError) as error:
        print("Gagal:", str(error) if isinstance(error, Refuse) else
              "berkas, izin atau operasi atomik tidak dapat diverifikasi; tinjau manual", file=sys.stderr)
        sys.exit(1)
