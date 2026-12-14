import { Effect } from 'effect';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { useCodexPluginManifest } from '@/lib/codex-manifest.js';

const roots: string[] = [];

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map(async (root) => {
      await rm(root, { force: true, recursive: true });
    }),
  );
});

const stagedPlugin = async (manifest?: object): Promise<string> => {
  const root = await mkdtemp(path.join(tmpdir(), 'maestria-codex-manifest-'));
  roots.push(root);
  if (manifest !== undefined) {
    await writeFile(path.join(root, 'plugin.json'), JSON.stringify(manifest));
  }
  return root;
};

describe('Codex staged plugin manifest', () => {
  it('drops only the Agent Plugins $schema so Codex reads its own manifest and hooks', async () => {
    const root = await stagedPlugin({
      $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
      name: 'maestria',
      version: '1.2.3',
    });

    await Effect.runPromise(useCodexPluginManifest(root));
    const once = await readFile(path.join(root, 'plugin.json'), 'utf-8');
    await Effect.runPromise(useCodexPluginManifest(root));

    expect(JSON.parse(once)).toEqual({ name: 'maestria', version: '1.2.3' });
    expect(await readFile(path.join(root, 'plugin.json'), 'utf-8')).toBe(once);
  });

  it('leaves a package without a root manifest alone', async () => {
    const root = await stagedPlugin();

    await expect(Effect.runPromise(useCodexPluginManifest(root))).resolves.toBeUndefined();
  });
});
