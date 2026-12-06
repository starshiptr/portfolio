// Everything the dashboard shows that isn't layout. Edit here, not in the pages.

export const site = {
  name: 'Isaac Louis',
  email: '', // TODO: your email (copy button stays hidden while empty)
  github: 'https://github.com/starshiptr',
  linkedin: '', // TODO: your LinkedIn URL
  resume: '/resume.pdf', // TODO: drop resume.pdf into public/
};

export const typedWords = ['running.', 'secure.', 'backed up.', 'documented.'];

export const skills = [
  'pfSense', 'Active Directory', 'Proxmox', 'Tailscale', 'Linux', 'AWS', 'Terraform',
  'GitHub Actions', 'Python', 'Claude API', 'MCP servers', 'AI agents', 'Agentic workflows', 'ESP32',
];

export const moodPhotos = ['photo 1 of 3: my PC', 'photo 2 of 3: the desk at night', 'photo 3 of 3: the rack at work'];

export const experience = [
  { when: 'Mar 2025 – now', role: 'IT Specialist', org: 'Astrophel Aerospace', what: 'Office network, pfSense firewall, Active Directory, nightly automation.' },
  { when: 'Jun 2026', role: 'Network consultant', org: 'a school (client)', what: 'Designed and deployed Proxmox, pfSense and VLANs, then handed over.' },
  { when: '2025 – 2029', role: 'B.Tech Biotech / Comp Bio', org: 'SRM Chennai', what: 'Studying while working. DNA data storage research on the side.' },
];

export const inProduction = [
  { k: 'Firewall default-deny', v: 'since Sep 2026' },
  { k: 'Firewall brief', v: 'nightly 21:00' },
  { k: 'AD / RDS accounts', v: '~13 users' },
  { k: 'Voice-note → brief', v: 'nightly' },
  { k: 'Company site hosting', v: '$7 → $0/mo' },
];

export const shipped = [
  { p: 'redteam-action', w: 'PR reviewer that proves its bugs', s: 'v1.0 · GitHub Action' },
  { p: 'nasa-ntrs-mcp', w: "NASA's archive inside Claude", s: 'public repo' },
  { p: 'spotify-esp32', w: 'hardware Spotify controller', s: '[₹ parts] in parts' },
  { p: 'astrophel-firewall', w: 'default-deny + nightly brief', s: 'since Sep 2026' },
  { p: 'personal-dashboard', w: 'spending tracker on EC2', s: '[$ per month] on AWS' },
  { p: 'portfolio', w: 'this site, Terraform on AWS', s: 'in progress' },
];
