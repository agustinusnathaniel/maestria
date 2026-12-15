import { Effect } from 'effect';

import { getPlatform, platforms } from '@/lib/platforms.js';
import type { PlatformHandler } from '@/lib/platforms.js';
import type { PlatformStatus } from '@/types.js';

interface DetectionOptions {
  readonly includeLatest?: boolean;
}

const detectOne = (
  platform: PlatformHandler,
  options: DetectionOptions = {},
): Effect.Effect<PlatformStatus> =>
  Effect.gen(function* detectOneEffect() {
    const available = yield* platform.detect;
    if (!available) {
      return {
        available,
        id: platform.id,
        installed: false,
        installedVersion: '',
        label: platform.label,
        latestVersion: '',
      };
    }
    const [installed, installedVersion, latestVersion] = yield* Effect.all(
      [
        platform.isInstalled,
        platform.getInstalledVersion.pipe(Effect.catchEager(() => Effect.succeed('unknown'))),
        options.includeLatest === false ? Effect.succeed('') : platform.getLatestVersion,
      ],
      { concurrency: 'unbounded' },
    );

    return {
      available,
      id: platform.id,
      installed,
      installedVersion: installed ? installedVersion : '',
      label: platform.label,
      latestVersion,
    };
  });

export const detectAll = (options: DetectionOptions = {}): Effect.Effect<PlatformStatus[]> =>
  Effect.all(
    platforms.map((p) => detectOne(p, options)),
    { concurrency: 'unbounded' },
  );

export const detectSingle = (platformId: string): Effect.Effect<PlatformStatus> => {
  const handler = getPlatform(platformId);
  if (!handler) {
    return Effect.succeed({
      available: false,
      id: platformId,
      installed: false,
      installedVersion: '',
      label: platformId,
      latestVersion: '',
    });
  }
  return detectOne(handler);
};

export const detectInstalled = (options: DetectionOptions = {}): Effect.Effect<PlatformStatus[]> =>
  detectAll(options).pipe(Effect.map((stats) => stats.filter((s) => s.available && s.installed)));
