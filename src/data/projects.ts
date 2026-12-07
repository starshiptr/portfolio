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
  resultsHead?: string[]; // table headers, default PR / planted bug / verdict / cost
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
  center?: boolean; // crop around the middle instead of the top (portrait photos)
  left?: boolean; // pin wide screenshots to the left edge so titles aren't cut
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
  { slug: 'astrophel-network', big: true, img: '/img/rack.jpg', title: 'Astrophel network', tags: ['pfSense', 'AD', 'Python'], hook: ['40%', 'less hardware spend'], shot: 'screenshot: the 21:00 brief email (redacted)', repo: 'https://github.com/starshiptr/Office-IT-Infrastructure' },
  {
    slug: 'portfolio',
    title: 'This site',
    img: '/img/portfolio.jpg',
    big: true,
    tags: ['Terraform', 'AWS', 'GitHub Actions'],
    hook: ['0 stored keys', 'Terraform on S3 + CloudFront, deployed over OIDC'],
    shot: 'screenshot: this site',
    repo: 'https://github.com/starshiptr/portfolio',
    case: {
      summary: 'A static Astro build on a private S3 bucket behind CloudFront, with every piece of infrastructure in Terraform and a deploy that holds no AWS keys.',
      meta: {
        role: 'Solo: infra, CI, site',
        built: 'Dec 2026',
        stack: 'Terraform, AWS S3, CloudFront, ACM, IAM OIDC, Cloudflare DNS, GitHub Actions, Astro',
        links: [{ label: 'isaaclouis.dev', href: 'https://isaaclouis.dev' }],
      },
      numbers: [
        { v: '0', k: 'AWS keys stored anywhere' },
        { v: '4', k: 'permissions on the deploy role' },
        { v: '1–2 min', k: 'from git push to live' },
        { v: '~$0', k: 'a month on AWS at this traffic' },
      ],
      shot: 'screenshot: this site',
      problem: [
        'A portfolio that lists cloud skills should prove them. Clicking it together in the console proves nothing and cannot be rebuilt.',
        'So every piece is code, the bucket stays private, and the deploy pipeline holds no long-lived secret.',
      ],
      steps: [
        { name: '1 · build', does: 'Astro turns the source into static HTML. No server to run or patch.', holds: 'nothing secret' },
        { name: '2 · deploy', does: 'GitHub Actions assumes an AWS role over OIDC, syncs the build to S3 and invalidates CloudFront.', holds: 'a 1-hour token, main branch only', key: true },
        { name: '3 · serve', does: 'CloudFront serves over HTTPS with an ACM certificate. A CloudFront Function maps /projects/ to index.html.', holds: 'the only way into the bucket' },
      ],
      how: 'The bucket is private. CloudFront signs every request with Origin Access Control, and the bucket policy only accepts requests whose AWS:SourceArn is this distribution, which closes the confused-deputy hole. Terraform state lives in a versioned S3 bucket with native locking, so the setup survives a dead laptop.',
      decisions: [
        { pick: 'S3 + CloudFront', over: 'Amplify, a VPS', why: 'Shows the pieces Amplify hides. Nothing to patch.' },
        { pick: 'OIDC role', over: 'access keys in GitHub secrets', why: 'Nothing to leak or rotate. The trust policy matches only main of this repo.' },
        { pick: 'Cloudflare DNS, not proxied', over: 'proxied', why: 'A second CDN in front of CloudFront breaks the certificate.' },
        { pick: 'CloudFront Function', over: 'Lambda@Edge', why: 'A URI rewrite needs no Lambda. Cheaper and runs before the cache.' },
        { pick: 'S3 lockfile', over: 'DynamoDB lock table', why: 'One less resource to own.' },
      ],
      broke: [
        { t: 'Deploy denied by STS', what: "The trust policy used the classic repo:owner/name subject. This repo sends GitHub's immutable subject, with user and repo IDs.", lesson: 'CloudTrail shows the exact subject GitHub sent. Match that.' },
        { t: 'Still denied after the fix', what: 'The next run failed for about two minutes.', lesson: 'IAM is eventually consistent. Wait before re-testing.' },
        { t: 'Missing pages returned 403', what: "Without s3:ListBucket, S3 won't confirm a file doesn't exist.", lesson: 'A CloudFront custom error response maps 403 to the 404 page.' },
      ],
      resultsIntro: 'Final check on 6 Dec 2026:',
      resultsHead: ['check', 'how', 'result', 'why'],
      results: [
        { pr: 'Pages', bug: 'curl -I /, /projects/, a case study', v: '200', cost: 'X-Cache: Hit from cloudfront' },
        { pr: 'Missing page', bug: 'curl -I /nope', v: '404, custom page', cost: '403 mapped by CloudFront' },
        { pr: 'HTTP', bug: 'curl -I http://isaaclouis.dev', v: '301 to https', cost: 'redirect-to-https' },
        { pr: 'Certificate', bug: 'openssl s_client', v: 'Amazon RSA 2048, to Jun 2027', cost: 'renews itself' },
        { pr: 'Deploy', bug: 'git push to main', v: 'Actions green', cost: 'no stored keys' },
      ],
      caveats: 'Static only: no forms, no backend. The AWS account runs on Free-plan credits. At portfolio traffic S3 and CloudFront cost about nothing; the domain is about $12 a year.',
      next: [
        'Add an AWS Budgets alarm.',
        'Run terraform plan in CI so infra changes get reviewed in a pull request.',
      ],
    },
  },
  { slug: 'personal-dashboard', img: '/img/dashboard.jpg', big: true, left: true, title: 'Personal dashboard', tags: ['Streamlit', 'SQLite', 'EC2'], hook: ['~$12 a month', 'on EC2, my own spending tracker built from scratch'], shot: 'screenshot: the dashboard (no real figures)', repo: 'https://github.com/starshiptr/personal-dashboard' },
  { slug: 'nasa-ntrs-mcp', img: '/img/nasa-ntrs.png', title: 'NASA NTRS MCP', tags: ['MCP', 'Python'], hook: ["NASA's archive", 'searchable from inside Claude'], shot: 'screenshot: Claude answering from NTRS', repo: 'https://github.com/starshiptr/nasa-ntrs-mcp' },
  { slug: 'spotify-esp32', img: '/img/spotify.jpg', center: true, title: 'Spotify ESP32 controller', tags: ['ESP32', 'C++'], hook: ['Hardware', 'Spotify controller that shows album art'], shot: 'photo: the controller showing album art', repo: 'https://github.com/starshiptr/Spotify-Esp32-TFT-Controller' },
  { slug: 'school-network', img: '/img/school-topology.jpg', title: 'School network', tags: ['Proxmox', 'pfSense', 'VLANs'], hook: ['~100–150 devices', 'on Proxmox, pfSense and VLANs, then handed over'], shot: 'diagram: the VLAN layout (anonymised)', repo: 'https://github.com/starshiptr/school-network-deployment' },
];
