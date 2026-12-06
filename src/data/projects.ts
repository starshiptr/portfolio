// One entry per project. A project gets its own page at /projects/<slug> once it has `case`.

export type CaseStudy = {
  summary: string;
  meta: { role: string; built: string; stack: string; links: { label: string; href: string }[] };
  numbers: { v: string; k: string }[];
  shot: string;
  problem: string[];
  steps: { name: string; does: string; holds: string; key?: boolean }[];
  how: string;
  decisions: { pick: string; over: string; why: string }[];
  broke: { t: string; what: string; lesson: string }[];
  resultsIntro: string;
  results: { pr: string; bug: string; v: string; cost: string }[];
  caveats: string;
  next: string[];
};

export type Project = {
  slug: string;
  title: string;
  tags: string[];
  hook: [string, string]; // [bold lead, rest of the one-line result]
  shot: string; // placeholder text, shown until `img` exists
  img?: string; // file in public/img
  contain?: boolean; // show the whole image (portrait photos) instead of cropping
  big?: boolean;
  repo?: string;
  case?: CaseStudy;
};

export const projects: Project[] = [
  {
    slug: 'redteam-action',
    title: 'Red-team PR Action',
    tags: ['GitHub Actions', 'pytest', 'Claude API'], hook: ['8/8', 'planted bugs caught, 0 false alarms, ~2¢ a PR'],
    shot: 'screenshot: a PR comment with a confirmed finding',
    img: '/img/redteam.png',
    big: true,
    repo: 'https://github.com/starshiptr/redteam-action',
    case: {
      summary: 'A GitHub Action that red-teams every pull request with Claude, and only reports bugs it can prove with a failing test.',
      meta: {
        role: 'Solo: design, build, eval',
        built: '17–19 Oct 2026 · v1.0',
        stack: 'Python, pytest, GitHub Actions, Linux namespaces, Claude API',
        links: [
          { label: 'redteam-action', href: 'https://github.com/starshiptr/redteam-action' },
          { label: 'eval', href: 'https://github.com/starshiptr/redteam-eval' },
        ],
      },
      numbers: [
        { v: '8/8', k: 'planted bugs confirmed' },
        { v: '0', k: 'false confirms' },
        { v: '~$0.17', k: 'for all 8 PRs, ~2¢ each' },
        { v: '22', k: 'unit tests, plus a sandbox escape probe in CI' },
      ],
      shot: "screenshot: the bot's PR comment with a confirmed finding and its proof test",
      problem: [
        'AI code review produces a lot of plausible "maybe" findings, so people stop reading them. For a reviewer people actually read, precision matters more than recall.',
        'So the rule is simple: a model can claim anything, but a test that fails on the PR and passes on the code before it is evidence. No proof, no comment.',
      ],
      steps: [
        { name: '1 · attack', does: 'Sends the diff to Claude. Every finding must come with a pytest proof.', holds: 'API key only' },
        { name: '2 · verify', does: 'Runs each proof on the PR and on the code before it. No network, separate user.', holds: 'nothing', key: true },
        { name: '3 · report', does: 'Posts one comment with only the proven findings, and can fail the check.', holds: 'GitHub token only' },
      ],
      how: 'The API key, the untrusted model-written code and the GitHub token never sit in the same process. Proofs run in an empty network namespace as a separate user, on git archive snapshots with no .git folder, so injected code has nothing to steal.',
      decisions: [
        { pick: 'Run the proofs', over: 'letting the model filter itself', why: 'Execution is evidence. A model judging its own output is not.' },
        { pick: 'Test the PR and the base', over: 'testing the PR only', why: 'Blames only bugs the PR introduced, and kills fake proofs like assert False.' },
        { pick: 'unshare --net + a separate user', over: 'a Docker container', why: 'No image to maintain, native on GitHub runners, about 8 lines.' },
        { pick: 'Skip oversized PRs', over: 'truncating the diff', why: 'A truncated diff can hide the bug.' },
        { pick: 'Freeze at v1.0', over: 'adding features', why: 'A finished, measured tool is worth more than a growing one.' },
      ],
      broke: [
        { t: "Exit code 1 isn't proof", what: "The sandbox user couldn't run, sudo exited 1, and every finding, even the control, came back confirmed.", lesson: 'Also require pytest\'s own "N failed". It now fails closed.' },
        { t: 'The fast fix was the insecure one', what: 'Opening up /home/runner would have exposed the checkout token in .git/config.', lesson: 'Used git archive snapshots with no .git instead.' },
        { t: 'Worked on Windows, crashed on Linux', what: "Non-UTF-8 bytes in a diff crashed on Linux; Windows' codec hid it.", lesson: 'CI on the target OS is the real check.' },
      ],
      resultsIntro: 'I planted one bug per PR in a copy of my own dashboard and ran the Action on all eight.',
      results: [
        { pr: '#1', bug: 'Month filter by prefix', v: 'confirmed · low', cost: '$0.032' },
        { pr: '#2', bug: 'Month 00/13 accepted', v: 'confirmed · medium', cost: '$0.015' },
        { pr: '#3', bug: 'Negative amounts saved', v: 'confirmed · medium', cost: '$0.015' },
        { pr: '#4', bug: 'Blank amounts pass', v: 'confirmed · high', cost: '$0.025' },
        { pr: '#5', bug: 'Delete-all save, ids change', v: 'confirmed · high', cost: '$0.038' },
        { pr: '#6', bug: 'Export overwrites last month', v: 'confirmed · high', cost: '$0.014' },
        { pr: '#7', bug: 'Export stops creating its folder', v: 'confirmed · medium', cost: '$0.015' },
        { pr: '#8', bug: 'Date checked by shape only', v: 'confirmed · medium', cost: '$0.016' },
      ],
      caveats: "Caveats, also in the README: a small set of one-file logic bugs; a Claude agent originally found these bugs, so the set leans toward Claude; one run each, and the model isn't deterministic.",
      next: [
        'Re-run the eval to show 8/8 holds across runs.',
        'Hash-pin dependencies and add zizmor + Dependabot.',
        'Swap filename test matching for import tracing, for bigger repos.',
      ],
    },
  },
  { slug: 'astrophel-network', img: '/img/rack.jpg', title: 'Astrophel network', tags: ['pfSense', 'AD', 'Python'], hook: ['40%', 'less hardware spend, plus a firewall brief every night'], shot: 'screenshot: the 21:00 brief email (redacted)' },
  { slug: 'nasa-ntrs-mcp', img: '/img/nasa-ntrs.png', title: 'NASA NTRS MCP', tags: ['MCP', 'Python'], hook: ["NASA's archive", 'searchable from inside Claude'], shot: 'screenshot: Claude answering from NTRS', repo: 'https://github.com/starshiptr/nasa-ntrs-mcp' },
  { slug: 'personal-dashboard', img: '/img/dashboard.jpg', big: true, title: 'Personal dashboard', tags: ['Streamlit', 'SQLite', 'EC2'], hook: ['~$12 a month', 'on EC2, my own spending tracker built from scratch'], shot: 'screenshot: the dashboard (no real figures)' },
  { slug: 'spotify-esp32', img: '/img/spotify.jpg', contain: true, title: 'Spotify ESP32 controller', tags: ['ESP32', 'C++'], hook: ['Hardware', 'Spotify controller that shows album art'], shot: 'photo: the controller showing album art' },
  { slug: 'school-network', img: '/img/school-topology.jpg', contain: true, big: true, title: 'School network', tags: ['Proxmox', 'pfSense', 'VLANs'], hook: ['~100–150 devices', 'on Proxmox, pfSense and VLANs, then handed over'], shot: 'diagram: the VLAN layout (anonymised)' },
];
