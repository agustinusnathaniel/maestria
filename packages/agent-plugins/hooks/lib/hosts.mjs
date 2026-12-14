// Host adapters for maestria's hook jobs: read each host's stdin payload and write its output
// format. `claude` covers Claude Code and ZCode, which share hooks/hooks.json and its output.

/** @typedef {Record<string, unknown>} HookInput */

export const HOSTS = new Set(['claude', 'codex', 'cursor', 'devin']);

/**
 * @param {unknown} value - parsed JSON
 * @returns {value is HookInput} whether it is a JSON object
 */
const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * @param {unknown} value - a payload or environment value
 * @returns {string | undefined} the value when it is a non-empty string
 */
const nonEmpty = (value) => (typeof value === 'string' && value !== '' ? value : undefined);

/** @returns {Promise<HookInput>} the stdin payload, or an empty object when it is not JSON */
export const readInput = async () => {
  let raw = '';
  for await (const chunk of process.stdin) {
    raw += String(chunk);
  }
  try {
    /** @type {unknown} */
    const value = JSON.parse(raw);
    return isRecord(value) ? value : {};
  } catch {
    return {};
  }
};

/**
 * The project directory of the session that fired the hook.
 * @param {HookInput} input - the hook payload
 * @returns {string} the session's project directory
 */
export const sessionDirectory = (input) => {
  const roots = input.workspace_roots;
  return (
    nonEmpty(input.cwd) ??
    nonEmpty(process.env.CLAUDE_PROJECT_DIR) ??
    nonEmpty(process.env.CURSOR_PROJECT_DIR) ??
    nonEmpty(process.env.DEVIN_PROJECT_DIR) ??
    (Array.isArray(roots) ? nonEmpty(roots[0]) : undefined) ??
    process.cwd()
  );
};

/** @param {unknown} value - the JSON response for the host */
const print = (value) => {
  process.stdout.write(`${JSON.stringify(value)}\n`);
};

/**
 * Deny a tool call with a reason the model sees, in the Claude Code and Codex `PreToolUse` format.
 * @param {string} reason - why the call is denied
 */
export const denyTool = (reason) => {
  print({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `maestria: ${reason}.`,
    },
  });
};

/**
 * Add text to the session context at session start; nothing is printed for empty text.
 * @param {string} host - the host adapter name
 * @param {string} text - context to add
 */
export const respondWithContext = (host, text) => {
  if (host === 'cursor') {
    print(text === '' ? {} : { additional_context: text });
  } else if (text !== '') {
    print({ hookSpecificOutput: { additionalContext: text, hookEventName: 'SessionStart' } });
  }
};

/**
 * Run a hook job for the host named in argv. A failing job never blocks the session.
 * @param {(host: string, input: HookInput, args: string[]) => void} job - the hook job
 */
export const runJob = async (job) => {
  const [host = '', ...args] = process.argv.slice(2);
  if (!HOSTS.has(host)) {
    process.stderr.write(`maestria hook: unknown host ${host}\n`);
    return;
  }
  try {
    job(host, await readInput(), args);
  } catch (error) {
    process.stderr.write(
      `maestria hook: ${error instanceof Error ? error.message : String(error)}\n`,
    );
  }
};
