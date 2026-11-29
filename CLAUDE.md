# EuroFisk Claude Code worker guidance

When working as a worker for the Codex coordinator:

- Stay within the task's requested scope and the current project directory.
- Treat `.agent-bridge/` as runtime coordination state; do not edit or delete it unless the task explicitly asks.
- Prefer read-only investigation when the task does not require changes.
- For edits, report every changed path and the validation you ran.
- Do not overwrite another worker's in-progress work. If a conflict or ambiguous ownership appears, stop and report it.
- End each delegated task with: `STATUS`, `SUMMARY`, `FILES_CHANGED`, `TESTS`, `QUESTIONS`, and `NEXT_STEP`.
