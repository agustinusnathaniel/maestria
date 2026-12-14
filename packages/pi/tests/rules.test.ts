import type {
  BeforeAgentStartEvent,
  BeforeAgentStartEventResult,
  Skill,
} from '@earendil-works/pi-coding-agent';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createModePromptHandler } from '@/rules.js';
import type { ProjectConfigFs } from '@maestria/shared-project-config';
import { createInitialState } from '@/state.js';

const getSystemPrompt = (result: BeforeAgentStartEventResult): string => {
  if (result.systemPrompt === undefined) {
    throw new Error('Mode prompt handler did not return a system prompt');
  }
  return result.systemPrompt;
};

const brokenCore = (): string => {
  throw new Error('missing skill');
};

const throwingNotify = (): void => {
  throw new Error('UI closed');
};

const makeTempRoot = (): string => mkdtempSync(path.join(tmpdir(), 'maestria-pi-rules-'));

const writeProjectFile = (root: string, rel: string, content: string): void => {
  const full = path.join(root, rel);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, content);
};

const baseEvent: BeforeAgentStartEvent = {
  messageType: 'user',
  prompt: 'build the feature',
  systemPrompt: 'You are an AI assistant.',
  systemPromptOptions: {
    appendSystemPrompt: '',
    contextFiles: [] as { path: string; content: string }[],
    cwd: '',
    hiddenTools: [] as string[],
    promptGuidelines: [] as string[],
    sections: {},
    selectedTools: [] as string[],
    skills: [] as Skill[],
    toolGuidelines: {},
    toolSnippets: {},
  },
  type: 'before_agent_start',
};

describe('createModePromptHandler', () => {
  it('always injects the always-on core after the host prompt, even with no mode', () => {
    const prompt = getSystemPrompt(createModePromptHandler(createInitialState())(baseEvent, {}));
    expect(prompt.startsWith('You are an AI assistant.')).toBe(true);
    expect(prompt).toContain('## Routing');
    expect(prompt).toContain('## Universal Floors');
    expect(prompt.indexOf('## Routing')).toBeLessThan(prompt.indexOf('## Universal Floors'));
    expect(prompt).not.toMatch(/^---$|Auto-generated from/mu);
  });

  it('surfaces an unreadable core as a STOP banner plus notify instead of throwing', () => {
    const notify = vi.fn<(message: string) => void>();
    let prompt = '';
    expect(() => {
      prompt = getSystemPrompt(
        createModePromptHandler(
          createInitialState(),
          undefined,
          brokenCore,
        )(baseEvent, {
          ui: { notify },
        }),
      );
    }).not.toThrow();
    expect(prompt.startsWith('You are an AI assistant.')).toBe(true);
    expect(prompt).toContain('STOP: the maestria always-on rules could not be loaded');
    expect(notify).toHaveBeenCalledOnce();
  });

  it('injects the core on custom runs that carry no user prompt (Pi 1.2 messageType)', () => {
    const custom = { messageType: 'custom', systemPrompt: 'You are an AI assistant.' };
    const prompt = getSystemPrompt(
      createModePromptHandler(createInitialState(), undefined, () => 'CORE')(custom, {}),
    );
    expect(prompt).toBe('You are an AI assistant.\n\nCORE\n');
  });

  it('gives a pi-subagents child the global rules without the main loop or the mode', () => {
    const state = createInitialState();
    state.mode = 'blitz';
    const child = {
      ...baseEvent,
      systemPrompt: 'You are an AI assistant.\n\n<active_agent name="general"/>\n\n# Environment',
    };
    const prompt = getSystemPrompt(createModePromptHandler(state)(child, {}));
    expect(prompt).toContain('## Universal Floors');
    expect(prompt).not.toContain('## Routing');
    expect(prompt).not.toContain('Continuation and Delivery');
    expect(prompt).not.toContain('[MODE: blitz]');
  });

  it('injects the mode marker per keyword', () => {
    const table: { mode: 'fein' | 'sonar' | 'blitz'; marker: string }[] = [
      { marker: '[MODE: fein]', mode: 'fein' },
      { marker: 'Research Only', mode: 'sonar' },
      { marker: '[MODE: blitz]', mode: 'blitz' },
    ];
    for (const { mode, marker } of table) {
      const state = createInitialState();
      state.mode = mode;
      const result = createModePromptHandler(state)(baseEvent, {});
      expect(getSystemPrompt(result)).toContain(marker);
    }
  });

  it('the returned systemPrompt starts with original systemPrompt, followed by the mode prompt', () => {
    const state = createInitialState();
    state.mode = 'blitz';
    const handler = createModePromptHandler(state);

    const result = handler(baseEvent, {});
    // Original system prompt should come first
    expect(getSystemPrompt(result).startsWith('You are an AI assistant.')).toBe(true);
    // Mode prompt should follow
    expect(getSystemPrompt(result).indexOf('[MODE: blitz]')).toBeGreaterThan(
      getSystemPrompt(result).indexOf('You are an AI assistant.'),
    );
  });
});

describe('createModePromptHandler project customization (thin: order plus STOP never-throw)', () => {
  it('leaves the prompt unchanged when both project files are absent', () => {
    const root = makeTempRoot();
    try {
      const state = createInitialState();
      const result = createModePromptHandler(
        state,
        undefined,
        () => 'CORE',
      )(baseEvent, {
        cwd: root,
      });
      expect(result).toEqual({ systemPrompt: 'You are an AI assistant.\n\nCORE\n' });
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it('injects both sections in workflow-then-rules order, mode first', () => {
    const root = makeTempRoot();
    try {
      writeProjectFile(root, '.maestria/rules.md', '# rules\n');
      writeProjectFile(root, '.maestria/workflow.md', '# workflow\n');
      const state = createInitialState();
      state.mode = 'fein';
      const prompt = getSystemPrompt(
        createModePromptHandler(state, undefined, () => 'CORE')(baseEvent, { cwd: root }),
      );
      expect(prompt.startsWith('You are an AI assistant.\n\nCORE')).toBe(true);
      expect(prompt.indexOf('[MODE: fein]')).toBeLessThan(prompt.indexOf('.maestria/workflow.md'));
      const workflowAt = prompt.indexOf('.maestria/workflow.md');
      const rulesAt = prompt.indexOf('.maestria/rules.md');
      expect(workflowAt).toBeGreaterThan(-1);
      expect(rulesAt).toBeGreaterThan(workflowAt);
      expect(prompt).toContain('# workflow');
      expect(prompt).toContain('# rules');
      expect(prompt).toContain('subordinate');
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it('skips project files without a usable session cwd', () => {
    const handler = createModePromptHandler(createInitialState(), undefined, () => 'CORE');
    for (const cwd of [undefined, '', 42]) {
      expect(handler(baseEvent, { cwd })).toEqual({
        systemPrompt: 'You are an AI assistant.\n\nCORE\n',
      });
    }
  });

  it('keeps the STOP banner when notify itself throws', () => {
    const fs: ProjectConfigFs = {
      kindOf: () => 'directory',
      readFile: () => '',
      resolveLink: (candidate) => candidate,
    };
    const prompt = getSystemPrompt(
      createModePromptHandler(createInitialState(), fs)(baseEvent, {
        cwd: '/projects/acme',
        ui: { notify: throwingNotify },
      }),
    );
    expect(prompt).toContain('STOP');
  });

  it('surfaces unusable files as a STOP banner plus notify instead of throwing', () => {
    const table: { fs: ProjectConfigFs; pattern: RegExp; rel: string }[] = [
      {
        fs: { kindOf: () => 'directory', readFile: () => '', resolveLink: (c) => c },
        pattern: /is a directory/u,
        rel: '.maestria/workflow.md',
      },
      {
        fs: {
          kindOf: () => 'file',
          readFile: () => 'evil',
          resolveLink: () => path.resolve('/elsewhere/evil.md'),
        },
        pattern: /outside the project root/u,
        rel: '.maestria/workflow.md',
      },
    ];
    for (const { fs, pattern, rel } of table) {
      const notify = vi.fn<(message: string) => void>();
      const state = createInitialState();
      let prompt = '';
      expect(() => {
        prompt = getSystemPrompt(
          createModePromptHandler(state, fs)(baseEvent, { cwd: '/projects/acme', ui: { notify } }),
        );
      }).not.toThrow();
      expect(prompt).toContain('STOP');
      expect(prompt).toContain(rel);
      expect(prompt).toMatch(pattern);
      expect(prompt).not.toContain('/projects/acme');
      expect(notify).toHaveBeenCalledOnce();
      expect(notify.mock.calls[0]?.[0]).toContain(rel);
    }
  });
});
