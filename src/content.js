// Everything the site says about the projects lives here.
// ground / ink / accent are the colours the page takes on for that chapter.
export const SITE = 'https://kenneth-rakentine.github.io/Portfolio-2026/'

const slate = { ground: '#171b20', ink: '#e8ebee', accent: '#8fb4cc' }

export const work = [
  {
    id: 'incident-resolution-tool',
    figure: 'resolve',
    title: 'Incident resolution tool',
    short: 'Resolution',
    kind: 'Internal tool, incident response',
    body: 'Gives an incident manager one organized place to work a major incident, from the first report through to resolution, so less time goes to hunting for information and more goes to restoring service.',
    ...slate,
  },
  {
    id: 'active-call-status-ticker',
    figure: 'ticker',
    title: 'Active call status ticker',
    short: 'Call ticker',
    kind: 'Internal tool, live status',
    body: 'Shows which incident calls are active and where each one stands, at a glance. The team can see the whole picture without asking around for it.',
    ...slate,
  },
  {
    id: 'infrastructure-map',
    figure: 'infra',
    title: 'Infrastructure map',
    short: 'Infra map',
    kind: 'Internal tool, system relationships',
    body: 'Lays out how systems connect to one another, so when one fails it is quicker to see what else it touches and who needs to be on the call.',
    ...slate,
  },
]

export const projects = [
  {
    id: 'rift', figure: 'rift', title: 'RIFT', short: 'RIFT', wide: 1,
    kind: 'Firmware for the Elektron Digitone II',
    body: 'A second firmware for the Digitone II, built around original machines: struck and bowed bodies, a pipe organ, wave terrain, a granular looper, and drums modeled as small electrical networks. It installs from a patcher that runs entirely in the browser.',
    links: [
      ['Open the patcher', 'https://de-pattern.github.io/dn2mk2/patcher.html#rift'],
      ['Read the manual', 'https://de-pattern.github.io/dn2mk2/rift-manual.html'],
      ['Source', 'https://github.com/De-Pattern/DN2-Rift'],
    ],
    ground: '#2b0c13', ink: '#f3e7e4', accent: '#e0607a',
  },
  {
    id: 'dn2-mk2', figure: 'steps', title: 'DN2 mk2', short: 'DN2 mk2',
    kind: 'Firmware for the Elektron Digitone II',
    body: 'Adds sample machines, a recorder, live buffers, parameter slides and classic drum machine synthesis to the Digitone II. The browser tools build the firmware from your own copies of the original files and send samples to the instrument over USB.',
    links: [
      ['Open the patcher', 'https://de-pattern.github.io/dn2mk2/patcher.html'],
      ['Import samples', 'https://de-pattern.github.io/dn2mk2/'],
      ['Source', 'https://github.com/De-Pattern/dn2mk2-firmware'],
    ],
    ground: '#0b1f20', ink: '#e4efec', accent: '#f0cd4d',
  },
  {
    id: 'waldorf-m', figure: 'wavetable', title: 'Waldorf M firmware', short: 'Waldorf M',
    kind: 'Firmware and patch librarian for the Waldorf M',
    body: 'Envelopes with punch and bendable curves, more modulation destinations, three new effects, and a redrawn display. It comes with a librarian for organizing sounds in the browser or on the desktop. Built on Brandon Tallent’s Tallent Edition.',
    links: [
      ['Open the librarian', 'https://de-pattern.github.io/waldorf-m-depattern-edition/'],
      ['Install the firmware', 'https://de-pattern.github.io/waldorf-m-depattern-edition/patcher.html'],
      ['Source', 'https://github.com/De-Pattern/waldorf-m-depattern-edition'],
    ],
    ground: '#191416', ink: '#ece4e4', accent: '#c4475c',
  },
  {
    id: 'ravel', figure: 'weave', title: 'Ravel', short: 'Ravel', wide: 1,
    kind: 'Firmware for the M-VAVE FM-1',
    body: 'Turns the FM-1 into a pocket groovebox for sound design. Eight tracks synthesize, strike and drum, and an influence grid lets any track play, excite or reshape any other. The whole instrument also runs in the browser.',
    links: [
      ['Play it in the browser', 'https://de-pattern.github.io/Ravel_FM1/'],
      ['Read the manual', 'https://de-pattern.github.io/Ravel_FM1/manual.html'],
      ['Source', 'https://github.com/De-Pattern/Ravel_FM1'],
    ],
    ground: '#16161b', ink: '#e9e1d8', accent: '#d8434b',
  },
  {
    id: 'viscera', figure: 'reels', title: 'Viscera', short: 'Viscera',
    kind: 'Firmware for the M-VAVE FM-1',
    body: 'A four-track tape looper. It records from Bluetooth or USB onto four tracks of modeled tape, then punches in, overdubs and bounces through warm preamps and an eight-band resonator.',
    links: [
      ['Visit the site', 'https://de-pattern.github.io/viscera/'],
      ['Try the emulator', 'https://de-pattern.github.io/viscera/emulator/'],
      ['Source', 'https://github.com/De-Pattern/viscera'],
    ],
    ground: '#e8e5d9', ink: '#191815', accent: '#8a1f30',
  },
  {
    id: 'blackbox', figure: 'pads', title: 'Blackbox clip recording', short: 'Blackbox',
    kind: 'Firmware mod for the 1010music Blackbox',
    body: 'Brings back a missing feature: launch clips by hand and the sequencer writes down the performance. About 2 KB of new code is appended to the stock firmware, with six points redirected into it and everything else left alone.',
    links: [
      ['Open the patcher', 'https://de-pattern.github.io/blackbox-cliprec/'],
      ['Source', 'https://github.com/De-Pattern/blackbox-cliprec'],
    ],
    ground: '#0d0e10', ink: '#f1f1ef', accent: '#ef7f3a',
  },
  {
    id: 'nebulae', figure: 'pedal', title: 'Nebulae pedal', short: 'Nebulae',
    kind: 'Hardware, a granular looper guitar pedal',
    body: 'A port of Qu-Bit’s Nebulae v2 module to a guitar pedal, on a Daisy Seed3. A phase vocoder and a granular engine read the same 120-second live buffer, with a blend between them. Checked numerically against a reference model before any firmware was written.',
    links: [['Source and build notes', 'https://github.com/De-Pattern/Nebulae-Granular_Looper_Pedal']],
    ground: '#07090f', ink: '#f4f6fb', accent: '#9db4ff',
  },
  {
    id: 'silt', figure: 'dome', title: 'Silt', short: 'Silt', wide: 1,
    kind: 'Software synthesizer, standalone and plugin',
    body: 'A synthesizer you shape by hand. There is one body of sound on screen: pull it, pinch it, swell it, twist it and carve it, then record the gesture. For Windows, macOS and Linux.',
    links: [['Get Silt', 'https://depatterning.gumroad.com/l/silt']],
    ground: '#1c1c1d', ink: '#e6e4df', accent: '#b0596b',
  },
  {
    id: 'kerf', figure: 'block', title: 'Kerf', short: 'Kerf', wide: 1,
    kind: 'Software synthesizer, standalone and plugin',
    body: 'A synthesizer you carve. Two waves are crossed into a block; tools cut into it and the cut grows back, while an orbit rides the surface and moves the sound. For Windows, macOS and Linux.',
    links: [
      ['Get Kerf', 'https://depatterning.gumroad.com/l/kerf'],
      ['Source', 'https://github.com/De-Pattern/Kerf-Synth'],
    ],
    ground: '#dcd6c6', ink: '#25211d', accent: '#b8480f',
  },
  {
    id: 'marrow', figure: 'modules', title: 'Marrow', short: 'Marrow',
    kind: 'Modular synthesis environment',
    body: 'A place to build synthesizers from their smallest parts: by cable, by drawn line, by hand, or by code. Sound and movement are the same thing, so anything can move anything. Runs in the browser, on desktop and on phones.',
    links: [
      ['Open Marrow', 'https://de-pattern.github.io/Marrow/'],
      ['Source', 'https://github.com/De-Pattern/Marrow'],
    ],
    ground: '#f1ede2', ink: '#171512', accent: '#7d1f35',
  },
  {
    id: 'fallow', figure: 'forest', title: 'Fallow', short: 'Fallow',
    kind: 'A field recording game',
    body: 'A wet, grey country, years after people left. Walk it with a handheld recorder and a small dog, make everything in it sound, and work what you record into music. Every sound is synthesized as it happens. Plays in the browser.',
    links: [
      ['Play Fallow', 'https://de-pattern.github.io/Fallow/'],
      ['Source', 'https://github.com/De-Pattern/Fallow'],
    ],
    ground: '#b5afb5', ink: '#1b181d', accent: '#5d2233',
  },
  {
    id: 'patchbay', figure: 'cables', title: 'Patchbay', short: 'Patchbay',
    kind: 'Diagram editor for hardware studios',
    body: 'Maps every synth, mixer, send and cable in a studio. Cables attach to the gear, route themselves around whatever is in the way, and re-plan as you drag. Runs in the browser, with a Windows app.',
    links: [
      ['Open Patchbay', 'https://de-pattern.github.io/Patchbay/'],
      ['Source', 'https://github.com/De-Pattern/Patchbay'],
    ],
    ground: '#14161e', ink: '#eceef4', accent: '#f4b136',
  },
  {
    id: 'gear-crawler', figure: 'windows', title: 'Gear Crawler', short: 'Gear Crawler',
    kind: 'Chrome extension',
    body: 'A deep search for used and new audio gear. Build a query from exact phrases, exclusions, condition and price, run it across Craigslist, Reverb, eBay and dozens of shops, and save it as an alert that flags new listings.',
    links: [['Source and install steps', 'https://github.com/De-Pattern/gear-crawler/tree/main/gear-crawler']],
    ground: '#cbcbc9', ink: '#0c0c0c', accent: '#4a4a52',
  },
  {
    id: 'youtube-playlists', figure: 'playlists', title: 'YouTube multi-playlist', short: 'Playlists',
    kind: 'Chrome extension',
    body: 'Save a video to several playlists in one go. YouTube began closing the save window after the first choice; this keeps it open until you are done.',
    links: [['Source and download', 'https://github.com/De-Pattern/Youtube-Multi-Select-Playlist-Fix']],
    ground: '#f0f0ef', ink: '#131313', accent: '#c8202a',
  },
  {
    id: 'occupancy-tax-calculator', figure: 'nights', title: 'Occupancy tax calculator', short: 'Tax calculator',
    kind: 'Hotel operations tool',
    body: 'When a hotel guest reaches a thirtieth night, their occupancy tax is paid back. This reads the guest’s folio as a PDF, pulls out every tax charge, finds the thirtieth night and totals the reimbursement.',
    links: [['Source', 'https://github.com/Kenneth-Rakentine/30_Night_Occupancy_Tax_Calculator']],
    ground: '#1a201c', ink: '#e7ebe4', accent: '#a9c79a',
  },
]

export const home = { id: 'top', figure: 'plate', short: 'Start', ground: '#121315', ink: '#eceae5', accent: '#c25468' }
export const about = { id: 'about', figure: 'plate', short: 'About', ground: '#121315', ink: '#eceae5', accent: '#c25468' }
export const chapters = [home, ...work, ...projects, about]

export const certifications = ['CompTIA Security+', 'CompTIA Network+', 'CompTIA A+', 'CompTIA Project+', 'ITIL 4 Foundation', 'LPI Linux Essentials']
export const contact = {
  email: 'rakentine.k@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kenneth-rakentine',
  github: 'https://github.com/Kenneth-Rakentine',
  credly: 'https://www.credly.com/users/kenneth-rakentine/badges',
}
