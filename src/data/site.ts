// Everything the dashboard shows that isn't layout. Edit here, not in the pages.

export const site = {
  name: 'Isaac Louis',
  email: '', // TODO: your email (copy button stays hidden while empty)
  github: 'https://github.com/starshiptr',
  linkedin: '', // TODO: your LinkedIn URL
  resume: '/resume.pdf', // TODO: drop resume.pdf into public/
};

export const typedWords = ['secure.', 'running.', 'backed up.', 'documented.'];

export const skills = [
  'AWS', 'Terraform', 'GitHub Actions', 'Linux', 'Windows Server', 'Active Directory',
  'pfSense', 'Proxmox', 'VLANs', 'Tailscale', 'Cloudflare', 'Python', 'MCP servers', 'AI agents',
];

// Moodboard slides (files in public/img). `video` slides loop muted.
export const moodPhotos = [
  { src: '/img/pc-loop.mp4', poster: '/img/pc-loop-poster.jpg', alt: 'My PC build, red lighting', video: true },
  { src: '/img/rack.jpg', alt: 'The network rack I built at Astrophel' },
  { src: '/img/spotify.jpg', alt: 'My ESP32 Spotify controller showing album art' },
];

export const experience = [
  { when: 'Mar 2025 – now', role: 'IT Specialist', org: 'Astrophel Aerospace', what: 'Office network, pfSense firewall, Active Directory, nightly automation and an AI voice-note brief pipeline.' },
  { when: 'Jun 2026', role: 'Network consultant', org: 'a school (client)', what: 'Designed and deployed Proxmox, pfSense and VLANs, then handed over.' },
  { when: '2025 – 2029', role: 'B.Tech ', org: 'Chennai', what: 'Studying while working. DNA data storage research on the side.' },
];

// Astrophel numbers on the currently-at tile. 40% is the resume figure (workstations -> RDS).
export const atWork = [
  { v: '6', k: 'projects shipped for Astrophel' },
  { v: '40%', k: 'less hardware spend, workstations moved onto RDS' },
  { v: '21:00', k: 'firewall brief, every night' },
];

export const shipped = [
  { p: 'redteam-action', w: 'PR reviewer that proves its bugs', s: 'v1.0 · GitHub Action' },
  { p: 'nasa-ntrs-mcp', w: "NASA's archive inside Claude", s: 'public repo' },
  { p: 'spotify-esp32', w: 'hardware Spotify controller', s: '[₹ parts] in parts' },
  { p: 'astrophel-firewall', w: 'default-deny + nightly brief', s: 'since Sep 2026' },
  { p: 'personal-dashboard', w: 'spending tracker on EC2', s: '~$12 a month on AWS' },
  { p: 'portfolio', w: 'this site, Terraform on AWS', s: 'in progress' },
];
