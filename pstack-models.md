# pstack model configuration

Per-role model overrides for pstack skills in OpenCode. Each pstack SKILL.md names its defaults; these values override them. Delete a role line to use the skill's default. `inherit-parent` and `auto` run on the parent session's model by omitting `model`; an alias entry in a panel still counts as one agent. A configured model may specify a listed variant as `providerID/modelID#variant`. Each entry in an `arena runners` or `interrogate reviewers` list starts one agent. The `arena cross-judge pool` is an ordered preference list for one cross-family judge. Set `session hook: off` to disable automatic pstack routing.

feature, refactoring: github-copilot/claude-sonnet-5.6
bug-fix: github-copilot/claude-sonnet-5.6
perf-issue: github-copilot/claude-sonnet-5.6
hillclimb: github-copilot/claude-sonnet-5.6
judgment and prose: github-copilot/claude-sonnet-5.6
strongest judgment: github-copilot/claude-sonnet-5.6
arena runners: github-copilot/claude-sonnet-5.6, github-copilot/grok-4.7
arena cross-judge pool: github-copilot/grok-4.7, github-copilot/claude-sonnet-5.6
swarm workers: github-copilot/claude-sonnet-5.6
interrogate reviewers: github-copilot/claude-sonnet-5.6, github-copilot/grok-4.7
thermos reviewers: github-copilot/claude-sonnet-5.6
no-comments reviewer: github-copilot/claude-haiku-5.5

session hook: on
