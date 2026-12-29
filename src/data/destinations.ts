import { Destination } from '@/types/content';

export const destinationsSeed: Destination[] = [
  // ── Sri Lanka ──
  {
    id: 'dest-colombo',
    name: 'Colombo',
    region: 'Western Province',
    tag: 'Sri Lanka',
    tagline: 'Vibrant coastal capital where colonial history meets contemporary urban charm',
    description:
      'Colombo is Sri Lanka’s pulsating oceanfront metropolis, featuring a fascinating blend of grand colonial architecture, bustling open-air bazaars in Pettah, and cosmopolitan seaside dining along Galle Face Green.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/42/52/4f/10/33/v1_E10/E101BW34.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=f7af39d7f59c01d9d6c9ce4b99a73e0def3e82fa7accb2b6bbc6444023169306',
    bestSeason: 'November to April',
  },
  {
    id: 'dest-kandy',
    name: 'Kandy',
    region: 'Central Province',
    tag: 'Sri Lanka',
    tagline: 'The sacred hill country bastion surrounded by misty peaks and tea plantations',
    description:
      'Set around an idyllic peaceful lake, Kandy is the cultural heartland of Sri Lanka and home to the sacred Temple of the Sacred Tooth Relic, Royal Botanical Gardens, and traditional Kandyan dance performances.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/038824ed-b308-4b8a-9f3b-ce8f4e37e655/7e8461d8-0b6c-40ff-9f21-f11fc55b8b42.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=63ea889f182243f2e0f0bc537ae1d67e1f35549030f17ea60a46b8ebd67a8303',
    bestSeason: 'December to April',
  },
  {
    id: 'dest-sigiriya',
    name: 'Sigiriya',
    region: 'Cultural Triangle',
    tag: 'Sri Lanka',
    tagline: 'Ancient sky fortress rising dramatically above emerald jungle canopies',
    description:
      'Dominated by the awe-inspiring 5th-century Lion Rock citadel, Sigiriya is an archaeological marvel of water gardens, world-famous frescoes, and breathtaking panoramic vistas over Sri Lanka’s dry zone forests.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/aa/30/2f/fb/84/v1_E10/E103I8XJ.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=68d034d1c3e2024a81aafc869fee13751ed7c7cb41eb8baf799af54dbf4a4df5',
    bestSeason: 'January to April',
  },
  {
    id: 'dest-galle',
    name: 'Galle',
    region: 'Southern Province',
    tag: 'Sri Lanka',
    tagline: 'Enchanting Dutch-colonial fortified town on the sun-drenched southern coast',
    description:
      'Encircled by sturdy sea-facing ramparts, the UNESCO-listed Galle Fort is a living museum filled with artisan boutiques, restored 17th-century villas, gourmet seafood eateries, and evocative ocean sunsets.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/35/e3/00/b3/a5/v1_E10/E106JYA4.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=b57b49e01560f6632b8433c692884bbe0e093dff51bbaf6fbbd46034e16d6173',
    bestSeason: 'November to April',
  },
  {
    id: 'dest-ella',
    name: 'Ella',
    region: 'Badulla District',
    tag: 'Sri Lanka',
    tagline: 'Highland mountain haven of cascading waterfalls, scenic rails, and lush gaps',
    description:
      'Nestled high in the misty central highlands, Ella draws travelers with its iconic Nine Arches Bridge, invigorating hikes up Little Adam’s Peak, and rolling valleys carpeted in world-renowned Ceylon tea.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/7d/12/29/3c/18/v1_E10/E104EHVD.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=7a4baaf3754a4a1e284746c78efbe6645603af25f045d607e7e7ac0736d63af0',
    bestSeason: 'January to May',
  },
  {
    id: 'dest-yala',
    name: 'Yala',
    region: 'Southern & Uva Provinces',
    tag: 'Sri Lanka',
    tagline: 'Premier wilderness sanctuary famed for high leopard density and wild herds',
    description:
      'Sri Lanka’s most renowned national park spans diverse ecosystems ranging from thorn forests to coastal lagoons, harboring one of the highest densities of leopards in the world alongside Asian elephants and sloth bears.',
    image: 'https://elements-resized.envatousercontent.com/envato-dam-assets-production/EVA/TRX/14/f8/31/ee/1a/v1_E10/E105P1RG.jpg?w=800&cf_fit=scale-down&q=85&format=auto&s=edf7932ee797bec249f81aabd44192ec6669226aab778f86f8c7b77f4f66506d',
    bestSeason: 'February to June',
  },
  {
    id: 'dest-negombo',
    name: 'Negombo',
    region: 'Western Province',
    tag: 'Sri Lanka',
    tagline: 'Bustling coastal fishing town celebrated for golden sands and lagoon boat trails',
    description:
      'Situated conveniently near Bandaranaike International Airport, Negombo welcomes visitors with its sprawling golden beach, atmospheric Dutch canal waterways, and vibrant early morning fish markets.',
    image: '/WhatsApp%20Image%202026-09-24%20at%201.23.14%20AM.jpeg',
    bestSeason: 'December to April',
  },
  {
    id: 'dest-trincomalee',
    name: 'Trincomalee',
    region: 'Eastern Province',
    tag: 'Sri Lanka',
    tagline: 'Pristine deep-water bay with powdery beaches, blue whales, and ancient temples',
    description:
      'Set on one of the finest natural harbors in the world, Trincomalee enchants with tranquil beaches like Nilaveli, thrilling blue whale watching excursions, and the clifftop Koneswaram Hindu temple.',
    image: '/WhatsApp%20Image%202026-09-24%20at%201.23.15%20AM%20(1).jpeg',
    bestSeason: 'May to October',
  },

  // ── Thailand ──
  {
    id: 'dest-bangkok',
    name: 'Bangkok',
    region: 'Central Thailand',
    tag: 'Thailand',
    tagline: 'Golden river temples, vibrant night markets, and world-renowned Thai hospitality',
    description:
      'Thailand’s dazzling capital blends iconic riverside landmarks like Wat Arun and the Grand Palace with rooftop dining, bustling floating markets, and unforgettable street food experiences.',
    image: '/destinations/bangkok.jpg',
    bestSeason: 'November to February',
  },
  {
    id: 'dest-phuket',
    name: 'Phuket & Islands',
    region: 'Southern Thailand',
    tag: 'Thailand',
    tagline: 'Emerald limestone cliffs, turquoise lagoons, and sun-kissed Andaman escapes',
    description:
      'Gateway to the legendary Phi Phi Islands and Andaman Sea, southern Thailand delights travelers with crystal-clear bays, luxury beachfront resorts, island-hopping cruises, and vibrant coastal sunsets.',
    image: '/destinations/phuket.jpg',
    bestSeason: 'November to April',
  },

  // ── Nepal ──
  {
    id: 'dest-kathmandu',
    name: 'Kathmandu & Pokhara',
    region: 'Himalayan Valleys',
    tag: 'Nepal',
    tagline: 'Snow-capped Annapurna peaks, sacred valley stupas, and tranquil lakeside retreats',
    description:
      'Experience the spiritual heartbeat of Kathmandu’s UNESCO Durbar Squares before unwinding beside the mirror-calm waters of Phewa Lake in Pokhara under the towering Annapurna Himalayas.',
    image: '/destinations/nepal.jpg',
    bestSeason: 'October to April',
  },

  // ── India ──
  {
    id: 'dest-agra-jaipur',
    name: 'Agra & Jaipur',
    region: 'Golden Triangle',
    tag: 'India',
    tagline: 'Timeless Mughal masterpieces, royal pink palaces, and rich cultural heritage',
    description:
      'Journey through India’s celebrated Golden Triangle from the awe-inspiring white marble Taj Mahal in Agra to Jaipur’s hilltop forts, vibrant bazaars, and regal Rajasthani hospitality.',
    image: '/destinations/india.jpg',
    bestSeason: 'October to March',
  },
];
