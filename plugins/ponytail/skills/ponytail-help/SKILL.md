---
name: ponytail-help
description: Explain OpenCode Ponytail commands, levels, defaults and the scope of a mode change.
---

# Ponytail in OpenCode

Answer in Indonesian. This reference is read-only.

- `/ponytail status` asks for the active level. `/ponytail lite|full|ultra|off` switches it. `lite` does the requested work and names a smaller option; `full` chooses the smallest complete change; `ultra` also questions unjustified requirements. `off` stops rule injection.
- Bare `/ponytail` keeps the current level when active. When off, it activates the fallback, or `full` if the fallback is also off. `/ponytail default <level>` changes the fallback, not an existing active marker.
- OpenCode's active marker is `$XDG_CONFIG_HOME/opencode/.ponytail-active` (normally `~/.config/opencode/.ponytail-active` on Linux). All sessions and folders using that configuration share it. Without a valid marker, `PONYTAIL_DEFAULT_MODE` takes precedence over `defaultMode` in the Ponytail config (`$XDG_CONFIG_HOME/ponytail/config.json`, normally `~/.config/ponytail/config.json`), then `full`.
- Switching is explicit. Ordinary chat text does not update the marker. With a level active, the adapter supplies rules on ordinary chat turns too; the instructions scope coding procedures to technical work. A control command submits a prompt to the session model.
- `/ponytail-review [target]` reviews a change; `/ponytail-audit [scope]` examines a repository or folder; `/ponytail-debt [scope or marker]` reports deliberate deferrals. Each follows the chosen workflow. `/ponytail-gain` reports the author's published benchmark. These procedures leave mode unchanged.
