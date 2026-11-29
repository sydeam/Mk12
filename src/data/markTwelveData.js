/**
 * MARK TWELVE — Centralized Content & Modular Media Configuration
 *
 * To add real portfolio photos or videos to the "MARK MADE" FloatingGallery:
 *  - Image item: { id: '...', type: 'image', src: '/media/your-image.jpg', title: '...', tag: '...' }
 *  - Video item: { id: '...', type: 'video', videoSrc: '/media/your-reel.mp4', poster: '/media/poster.jpg', title: '...', tag: '...' }
 */

export const PORTFOLIO_MEDIA = [
  {
    id: 'reel-01',
    type: 'placeholder',
    label: '01',
    title: 'Mansion House Campaign',
    tag: 'Performance Reel · Video Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
  {
    id: 'reel-02',
    type: 'placeholder',
    label: '02',
    title: 'Naked Fruits — Motion',
    tag: 'Commercial Film · Video Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
  {
    id: 'reel-03',
    type: 'placeholder',
    label: '03',
    title: 'Hyderabad School of Hair & Beauty',
    tag: 'Brand Documentary · Photo/Video Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
  {
    id: 'reel-04',
    type: 'placeholder',
    label: '04',
    title: 'Executive Authority Portraits',
    tag: 'Photography Mark · Image Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
  {
    id: 'reel-05',
    type: 'placeholder',
    label: '05',
    title: 'Editorial Identity & Packaging',
    tag: 'Branding Mark · Image Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
  {
    id: 'reel-06',
    type: 'placeholder',
    label: '06',
    title: 'Social Asset Engine',
    tag: 'Vertical Reel · Video Slot',
    src: '',
    videoSrc: '',
    link: '',
  },
];

export const CLIENT_SCROLLER_ITEMS = [
  'Mansion House',
  'Naked Fruits',
  'Hyderabad School of Hair & Beauty',
  'Mark Twelve Originals',
  'Brand Documentaries',
  'Performance Marketing',
];

export const SERVICES_LIST = [
  {
    id: 'video',
    tag: '01 / Video Mark',
    title: 'Video Production',
    subtitle: 'We capture raw, high-definition, real-time stories.',
    description:
      'From raw founder documentaries to concept-driven commercial ad films and scroll-stopping social asset engines built on sharp hooks.',
    deliverables: ['Brand Documentaries', 'Commercial Ad Films', 'Social Asset Engines'],
    featured: true,
  },
  {
    id: 'digital',
    tag: '02 / Digital Mark',
    title: 'Digital Marketing',
    subtitle: 'Distribution is everything; vanity metrics are noise.',
    description:
      'Data-backed Google & Meta performance campaigns, organic content systems, and conversion optimization engineered to bring buyers through your doors.',
    deliverables: ['Performance Marketing', 'Organic Growth & Content', 'Conversion Optimization'],
    featured: false,
  },
  {
    id: 'branding',
    tag: '03 / Branding Mark',
    title: 'Branding & Positioning',
    subtitle: 'A lasting mark is built on genuine authority.',
    description:
      'Corporate narrative architecture, minimalist logos, color systems, packaging frameworks, and billboard campaigns that make you the obvious premium choice.',
    deliverables: ['Corporate Positioning', 'Logo & Visual Identity', 'Billboard & Copywriting'],
    featured: false,
  },
  {
    id: 'photography',
    tag: '04 / Photography Mark',
    title: 'Commercial Photography',
    subtitle: 'Sharp visual assets that command instant respect.',
    description:
      'High-contrast executive portraits, magazine-quality commercial product photography, and editorial campaign shoots ready for digital and print.',
    deliverables: ['Executive Portraits', 'Product Photography', 'Campaign Lookbooks'],
    featured: false,
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'The Deep Dive',
    body: 'We sit down to understand your vision, map your marketing goals, and build the exact strategy to get you there.',
  },
  {
    num: '02',
    title: 'Blueprint & Timeline',
    body: 'We outline a clear, actionable roadmap so you know exactly how and when your brand will scale.',
  },
  {
    num: '03',
    title: 'The In-House Integration',
    body: 'This will never feel like outsourcing. We plug directly into your vision to operate as your dedicated, in-house team.',
  },
  {
    num: '04',
    title: 'Ferocious Feedback & Freedom',
    body: 'We thrive on your brutal, honest feedback. All we ask in return is the creative freedom to push boundaries and hit your goals.',
  },
];

export const SELECTED_CASES = [
  {
    client: 'Mansion House',
    scope: 'Performance Marketing',
    category: 'Food & Beverages',
    summary:
      'Full-funnel paid distribution and high-converting creative testing engineered to accelerate customer acquisition.',
  },
  {
    client: 'Naked Fruits',
    scope: 'Video Production',
    category: 'Food & Beverages',
    summary:
      'High-velocity product motion reels and launch films crafted for quick-commerce visibility and instant shelf-stop appeal.',
  },
  {
    client: 'Hyderabad School of Hair & Beauty',
    scope: 'Video Production, Performance Marketing',
    category: 'Education & Training',
    summary:
      'Cinematic campus storytelling paired with hyper-targeted lead campaigns to drive consistent admissions.',
  },
];
