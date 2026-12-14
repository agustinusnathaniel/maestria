import { Effect } from 'effect';
import type { Scope } from 'effect';
import type { Plugin } from '@opencode/plugin/effect';
import { classifyEnvDump } from '@maestria/shared-hook-policy';

/**
 * Environment-dump guard on OpenCode's shell tool: `permission.evaluate` turns a command that
 * prints the whole environment into a native approval prompt. An explicit config deny is final and
 * never reaches the evaluate hook.
 */
export const registerShellGuard = (
  ctx: Pick<Plugin.Context, 'permission'>,
): Effect.Effect<void, never, Scope.Scope> =>
  ctx.permission
    .hook('evaluate', (event) =>
      Effect.sync(() => {
        if (event.action !== 'shell' || event.effect === 'deny') {
          return;
        }
        // OpenCode passes each pipeline or list segment as its own resource.
        const decision = classifyEnvDump(event.resources.join('\n'));
        if (decision.verdict === 'allow') {
          return;
        }
        event.effect = 'ask';
        event.message = `maestria: ${decision.reason}.`;
      }),
    )
    .pipe(Effect.asVoid);
