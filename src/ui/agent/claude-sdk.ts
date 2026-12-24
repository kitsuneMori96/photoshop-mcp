export interface ClaudeAccountQueryOptions {
  prompt: string;
  options: Record<string, unknown>;
}

export type ClaudeAccountQuery = (
  params: ClaudeAccountQueryOptions
// SDK message shapes are intentionally loose here because the optional package is not typed at build time.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
) => AsyncIterable<any> & { close(): void };

let cached: ClaudeAccountQuery | null = null;

/**
 * Optional peer dependency loader.
 *
 * The standalone UI's "Claude account" mode is the only feature that needs
 * @anthropic-ai/claude-agent-sdk. Keeping the import non-literal means the core
 * MCP server (and the rest of the UI) works without installing that package.
 */
export async function loadClaudeAccountQuery(): Promise<ClaudeAccountQuery> {
  if (cached) return cached;
  const specifier = '@anthropic-ai/claude-agent-sdk';
  try {
    const mod = await import(specifier);
    if (typeof mod.query !== 'function') {
      throw new Error('missing query export');
    }
    cached = mod.query as ClaudeAccountQuery;
    return cached;
  } catch {
    throw new Error(
      'Claude account mode is not installed. Run `npm install @anthropic-ai/claude-agent-sdk`, or use an API key provider in the UI.'
    );
  }
}
