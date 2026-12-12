/** Sample workflows in the order used by /core/pipeline/. */
export interface Lane {
  id: string;
  /** Row label. */
  name: string;
  /** Key into src/data/marks.ts. */
  mark: string;
  /** Canonical method skill this lane loads, when it is one. */
  skill?: string;
}

export interface RouteStep {
  lane: string;
  /** What the step produced, shown on the score. */
  artifact: string;
}

export interface Route {
  id: string;
  mark: string;
  /** Tab label. */
  label: string;
  /** Mode keyword typed before the task, if any (see /core/how-it-works/). */
  mode?: string;
  /** The example task shown above the score. */
  task: string;
  /** One-line rationale for why this route has these steps. */
  rationale: string;
  steps: RouteStep[];
}

export const laneGroups: { stage: string; lanes: Lane[] }[] = [
  {
    lanes: [
      { id: 'recon', mark: 'recon', name: 'Explore', skill: 'recon' },
      { id: 'diagnose', mark: 'diagnose', name: 'Diagnose', skill: 'diagnose' },
      {
        id: 'architecture-plan',
        mark: 'architecturePlan',
        name: 'Plan',
        skill: 'architecture-plan',
      },
    ],
    stage: 'Understand',
  },
  {
    lanes: [
      { id: 'implement', mark: 'implement', name: 'Build' },
      { id: 'docs-update', mark: 'docsUpdate', name: 'Document', skill: 'docs-update' },
      { id: 'verify', mark: 'verify', name: 'Verify' },
    ],
    stage: 'Make',
  },
  {
    lanes: [
      { id: 'reviewer', mark: 'reviewer', name: 'Review' },
      {
        id: 'create-pull-request',
        mark: 'pullRequest',
        name: 'Open PR',
        skill: 'create-pull-request',
      },
    ],
    stage: 'Check and deliver',
  },
];

export const routes: Route[] = [
  {
    id: 'feature',
    label: 'New feature',
    mark: 'pullRequest',
    mode: 'fein',
    rationale: 'A new API limit needs a design, tests, updated docs and an independent review.',
    steps: [
      { artifact: 'Upload path mapped', lane: 'recon' },
      { artifact: 'Per-key token bucket', lane: 'architecture-plan' },
      { artifact: 'Middleware + tests', lane: 'implement' },
      { artifact: 'API limits documented', lane: 'docs-update' },
      { artifact: 'Checks pass', lane: 'verify' },
      { artifact: 'Approved', lane: 'reviewer' },
      { artifact: 'PR opened', lane: 'create-pull-request' },
    ],
    task: 'Limit uploads per API key',
  },
  {
    id: 'bug',
    label: 'Bug fix',
    mark: 'diagnose',
    rationale: 'Reproduce the failure, fix the cause, then prove the regression test passes.',
    steps: [
      { artifact: 'Proxy body limit', lane: 'diagnose' },
      { artifact: 'Fix + regression test', lane: 'implement' },
      { artifact: 'Repro now passes', lane: 'verify' },
      { artifact: 'Approved', lane: 'reviewer' },
      { artifact: 'PR opened', lane: 'create-pull-request' },
    ],
    task: 'Uploads over 10 MB fail without an error',
  },
  {
    id: 'research',
    label: 'Research',
    mark: 'recon',
    mode: 'sonar',
    rationale: 'Compare the options and recommend a path without changing any files.',
    steps: [
      { artifact: 'Current flow mapped', lane: 'recon' },
      { artifact: 'Options + recommendation', lane: 'architecture-plan' },
    ],
    task: 'Should uploads move to presigned URLs?',
  },
  {
    id: 'small',
    label: 'Small edit',
    mark: 'docsUpdate',
    mode: 'blitz',
    rationale:
      'Fix the typo and check the rendered page. A familiar edit can skip the design work.',
    steps: [
      { artifact: 'Typo fixed', lane: 'implement' },
      { artifact: 'Page renders', lane: 'verify' },
    ],
    task: 'Fix a typo in the README',
  },
];
