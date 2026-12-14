import { Effect } from 'effect';
import nodePath from 'node:path';

import { isFileNotFound, readJsonRecord } from '@/lib/primitives.js';
import { CommandError } from '@/lib/shell.js';

/**
 * Codex loads no plugin hooks from a root manifest that declares the Agent Plugins `$schema`, so the
 * staged Codex copy drops it and Codex reads `.codex-plugin/plugin.json`, hooks included. The
 * published package keeps the `$schema` that portable hosts such as Hermes require.
 */
export const useCodexPluginManifest = (pluginDir: string): Effect.Effect<void, CommandError> => {
  const manifestPath = nodePath.join(pluginDir, 'plugin.json');
  return Effect.tryPromise({
    catch: (error) =>
      new CommandError({ command: `rewrite ${manifestPath}`, message: String(error) }),
    try: async () => {
      const { writeFile } = await import('node:fs/promises');
      const manifest = await readJsonRecord(manifestPath).catch((error: unknown) => {
        if (isFileNotFound(error)) {
          return;
        }
        throw error;
      });
      if (manifest === undefined || !Object.hasOwn(manifest, '$schema')) {
        return;
      }
      const portable = Object.fromEntries(
        Object.entries(manifest).filter(([key]) => key !== '$schema'),
      );
      await writeFile(manifestPath, `${JSON.stringify(portable, null, 2)}\n`);
    },
  });
};
