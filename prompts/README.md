# AI session history

Tool: **Claude Code** (Anthropic), run from the VS Code extension.

Claude Code stores every session as a JSON Lines transcript under
`~/.claude/projects/<project>/<session-id>.jsonl`. The files in this folder are
those transcripts for this repository, copied as-is and renamed only for
readability (`claude-code-session-<n>.jsonl`). Nothing inside them has been
edited, summarised or converted.

Each line is one JSON record: user messages, assistant messages (including
tool calls such as file writes, shell commands and browser actions), tool
results and system notes, in the order they happened. Local file paths and the
machine's user name appear in some records; the assessment allows redaction of
those, and nothing else has been touched.

To read a transcript comfortably, pipe it through a JSON Lines viewer or load it
in any editor with word wrap on; the `message.content` field holds the text of
each turn.
