# Agent Plugins Specification Support

## Supported Versions

- Agent Plugins 1.0.0, the default
- Agent Plugins 1.1.0 with `specVersion: "1.1.0"` in `plugin.yml`, since Builder 0.2.0

## Schema URLs

- plugin.json: `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`
- mcp.json: `https://agent-plugins.org/schemas/1.0.0/mcp.schema.json`

For 1.1.0 the path has `1.1.0` in place of `1.0.0`, and `hooks.json` uses `hooks.schema.json`.

## Supported Component Types

- **Skills**: `skills/*/SKILL.md` with YAML frontmatter
- **MCP Servers**: `mcp.json` with stdio, streamable-http, or sse transports
- **Hooks**: `hooks.json`, 1.1.0 only, from `hooks-file`

## Supported MCP Transports

- `stdio`: Local command execution
- `streamable-http`: Remote HTTP endpoint
- `sse`: Legacy HTTP+SSE (deprecated)

## Compatible Clients

- VS Code
- Cursor
- GitHub Copilot
- ChatGPT & Codex
- Kiro

## Limitations

- No support for future spec versions (v2+)
- Extensions are preserved but not validated
- No OAuth/credential management (by spec design)
