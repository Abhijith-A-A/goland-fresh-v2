export type ZoneId = 'vr' | 'laser' | 'bowling' | 'party';

export interface VenueZone {
  id: ZoneId;
  name: string;
  shortName: string;
  level: string;
  capacity: string;
  duration: string;
  durationMin: number;
  price: number;
  tone: 'success' | 'danger' | 'warning' | 'info';
  summary: string;
  highlights: string[];
  image: string;
  alt: string;
}

export const VENUE_ZONES: VenueZone[] = [
  {
    id: 'vr',
    name: 'GO.Land VR Arena',
    shortName: 'VR Arena',
    level: 'Ground · Center',
    capacity: '4–6 players',
    duration: '30 min',
    durationMin: 30,
    price: 75,
    tone: 'success',
    summary:
      'Wireless free-roam stage framed by forest-green and ochre timber panels right beside the cheering sofa lounge.',
    highlights: [
      'Untethered room-scale tracking for four-player co-op rounds',
      'Direct sightline from the leather lounge and burger tables',
      'Live host briefing before every match',
    ],
    image: './images/vr-arena.jpg',
    alt: 'Friends playing free-roam VR inside the geometric GO.Land arena while spectators cheer from a leather sofa.',
  },
  {
    id: 'laser',
    name: 'Two-Story Laser Tag',
    shortName: 'Laser Tag',
    level: 'West Wing · 2 Floors',
    capacity: '6–24 players',
    duration: '40 min',
    durationMin: 40,
    price: 85,
    tone: 'danger',
    summary:
      'A full Wild West saloon street connected to a second-story stone-and-timber catwalk lit by warm amber haze.',
    highlights: [
      'Ground-floor barrel cover & swinging saloon doors',
      'High-ground balcony deck overlooking the foggy maze',
      'Red Outlaws vs. Green Rangers vest feedback',
    ],
    image: './images/laser-saloon.jpg',
    alt: 'Two-story Wild West laser tag street with glowing red and green team vests behind barrels and hay bales.',
  },
  {
    id: 'bowling',
    name: 'Boutique Bowling & Bar',
    shortName: 'Bowling',
    level: 'East Wing · Ground',
    capacity: 'Up to 6 / lane',
    duration: '60 min',
    durationMin: 60,
    price: 65,
    tone: 'warning',
    summary:
      'Four hardwood lanes set between reclaimed timber columns, saddle-leather booths, cold Goldstar, and Golan hill windows.',
    highlights: [
      'Optional auto-bumpers for mixed-age family frames',
      'Burgers, sea-salt fries, and chilled pours served lane-side',
      'Natural daylight windows framing the hills',
    ],
    image: './images/bowling-bar.jpg',
    alt: 'Hardwood bowling lanes with reclaimed wood columns, leather booths, Goldstar bottles, fries, and green hills outside.',
  },
  {
    id: 'party',
    name: 'Mezzanine Party Loft',
    shortName: 'Party Loft',
    level: 'Upper Deck · Overlook',
    capacity: '10–40 guests',
    duration: '120 min',
    durationMin: 120,
    price: 55,
    tone: 'info',
    summary:
      'Long timber table perched above the bowling lanes with custom chalkboard welcome, sage balloons, pizza, and cake service.',
    highlights: [
      'Balcony overlook down onto the lanes and craft bar',
      'Dedicated party host rotating your squad between arenas',
      'Styled kraft table runner and welcome board included',
    ],
    image: './images/party-loft.jpg',
    alt: 'Birthday mezzanine overlooking the bowling lanes with pizza, cake, balloons, and chalkboard greeting.',
  },
];

export const GALLERY = [
  { src: './images/vr-arena.jpg', title: 'Geometric VR Stage', tag: 'VR Arena', alt: 'Wide shot of the GO.Land VR arena.' },
  { src: './images/laser-saloon.jpg', title: 'Main Street Saloon', tag: 'Laser Tag', alt: 'Wild West laser tag main street.' },
  { src: './images/laser-entry.jpg', title: 'Carved Timber Entry', tag: 'Laser Tag', alt: 'Stone and timber entrance to laser tag.' },
  { src: './images/laser-fort.jpg', title: 'Upper Catwalk Fort', tag: 'Laser Tag', alt: 'Second-story catwalk overlooking the laser tag fort.' },
  { src: './images/bowling-bar.jpg', title: 'Lanes & Hill View', tag: 'Bowling', alt: 'Hardwood bowling lanes and bar.' },
  { src: './images/party-loft.jpg', title: 'Birthday Mezzanine', tag: 'Party Loft', alt: 'Upstairs birthday party loft.' },
];

export const FAQ_ITEMS = [
  {
    id: 'ages',
    question: 'What ages can play each arena?',
    answer:
      'Bowling and the mezzanine loft welcome all ages (with automatic bumpers). Laser tag starts at age 7, and free-roam VR suits ages 10 and up.',
  },
  {
    id: 'booking',
    question: 'Should we book ahead or walk in?',
    answer:
      'Weekdays often have open lanes for walk-ins, while Thursday nights, Saturdays, and birthday groups fill fast — reserving guarantees back-to-back rounds.',
  },
  {
    id: 'food',
    question: 'Can we order food straight to the lanes?',
    answer:
      'Yes. Smash burgers, sharing pizzas, fries, soft drinks, and chilled Goldstar bottles are delivered straight to your bowling booth or VR sofa.',
  },
  {
    id: 'parking',
    question: 'Is parking available on site?',
    answer:
      'Free parking sits right outside the main timber entrance, including easy drop-off space for birthday groups and company buses.',
  },
];

export const SCROLL_SECTIONS = [
  { id: 'hero', label: 'Start' },
  { id: 'explore', label: 'Arenas' },
  { id: 'laser-compare', label: 'Laser Tag' },
  { id: 'arcade-perk', label: 'Arcade & Perk' },
  { id: 'builder', label: 'Build a Day' },
  { id: 'faq', label: 'FAQ' },
];
