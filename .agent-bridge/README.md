# Codex–Claude local bridge

This directory is the runtime mailbox for the project-local Codex–Claude bridge.

The MCP server is `tools/claude-bridge/server.mjs`. Codex starts it from the project-local
`.codex/config.toml`. The bridge discovers the `claude` executable on `PATH` first, then the
Claude Code binary bundled with the macOS Claude app. Set `CLAUDE_CODE_BIN` to override it.

The bridge exposes these coordinator tools:

- `claude_start_task` starts a read-only, shared-write, or caller-provided-worktree task. Pass `agent` to select a Claude Code custom agent.
- `claude_wait_task` waits for a task and returns its handoff.
- `claude_read_task` reads status and the latest handoff.
- `claude_send_message` resumes the same Claude session for discussion or correction.
- `claude_list_tasks` lists task history.
- `claude_cancel_task` stops a running task.
- `claude_bridge_status` reports the resolved executable and active write lock.

Write tasks are serialized by the bridge. Read-only tasks may run concurrently. For larger edits,
use a separate Git worktree and pass its project-relative path as `working_directory`.

Runtime task, result, and log files are ignored by Git. Keep API keys and other credentials in the
process environment or the Claude/OS credential store; never put them in this directory.
