// Category Feed Cards Data for Library visual category chooser
export interface CategoryFeedCardItem {
  id: string;
  name: string;
  categoryKey: string;
  description: string;
  icons: string[];
}

export const CATEGORY_FEED_CARDS: CategoryFeedCardItem[] = [
  {
    id: 'custom',
    name: 'Custom',
    categoryKey: 'Custom',
    description: 'Charms you made yourself.',
    icons: [], // Dynamically pulls user custom charm
  },
  {
    id: 'marvel',
    name: 'Marvel',
    categoryKey: 'Marvel',
    description: 'Iconic Marvel-inspired charms designed as hanging ornaments.',
    icons: [
      '/charms/Iron-Man.svg',
      '/charms/Spider-Man.svg',
      '/charms/Captain-America.svg',
    ],
  },
  {
    id: 'dc',
    name: 'DC',
    categoryKey: 'DC',
    description: 'Legendary DC-inspired symbols reimagined as hanging charms.',
    icons: [
      '/charms/Bat-Man.svg',
      '/charms/Super-Man.svg',
      '/charms/Wonder Woman.svg',
    ],
  },
  {
    id: 'spirituality',
    name: 'Spirituality',
    categoryKey: 'Spirituality',
    description: 'Sacred symbols and guardian figures from many faiths.',
    icons: [
      '/charms/Crescent and Star.svg',
      '/charms/om.svg',
      '/charms/Cross.svg',
    ],
  },
  {
    id: 'bts',
    name: 'BTS',
    categoryKey: 'BTS',
    description: 'Stylized BTS-inspired collectible hanging charms.',
    icons: [
      '/charms/Jimin.svg',
      '/charms/V.svg',
      '/charms/Jungkook.svg',
    ],
  },
  {
    id: 'football',
    name: 'Football Legends',
    categoryKey: 'Football Legends',
    description: 'Icons of world football.',
    icons: [
      '/charms/Neymar 10.svg',
      '/charms/Ronaldo 7.svg',
      '/charms/Messi 10.svg',
    ],
  },
  {
    id: 'protection',
    name: 'Protection',
    categoryKey: 'Protection',
    description: 'Ancient talismans and evil-eye wardens.',
    icons: [
      '/charms/Nimbu-mirchi.svg',
      '/charms/Nazar Boncugu.svg',
      '/charms/Hamsa.svg',
    ],
  },
  {
    id: 'luck',
    name: 'Luck & Fortune',
    categoryKey: 'Luck & Fortune',
    description: 'Auspicious charms from traditions around the world.',
    icons: [
      '/charms/daruma.svg',
      '/charms/maneki-neko.svg',
      '/charms/panchang-jie.svg',
    ],
  },
  {
    id: 'ritual',
    name: 'Ritual & Home',
    categoryKey: 'Ritual & Home',
    description: 'Sacred bells and calming ornaments for mindful spaces.',
    icons: [
      '/charms/ghanta.svg',
      '/charms/Dream Catcher.svg',
      '/charms/himmeli.svg',
    ],
  },
  {
    id: 'classic',
    name: 'Classic',
    categoryKey: 'Classic',
    description: 'Timeless, elegant hanging pendants and cords.',
    icons: [
      '/charms/classic-heart.svg',
      '/charms/classic-star.svg',
      '/charms/Bead.svg',
    ],
  },
  {
    id: 'pokemon',
    name: 'Pokémon',
    categoryKey: 'Pokémon',
    description: 'Beloved pocket monster companions for your desktop.',
    icons: [
      '/charms/Charizard.svg',
      '/charms/Pikachu.svg',
      '/charms/Squirtle.svg',
    ],
  },
  {
    id: 'air-jordan',
    name: 'Air Jordan',
    categoryKey: 'Air Jordan',
    description: 'Iconic sneaker silhouettes and airborne legends.',
    icons: [
      '/charms/Air Jordan 1 Chicago.svg',
      '/charms/Air Jordan 1 Bred Patent.svg',
      '/charms/Air Jordan 11 Concord.svg',
    ],
  },
  {
    id: 'one-piece',
    name: 'One Piece',
    categoryKey: 'One Piece',
    description: 'Straw Hat crew emblems and grand line treasures.',
    icons: [
      '/charms/Roronoa Zoro.svg',
      '/charms/Monkey D. Luffy.svg',
      '/charms/Tony Tony Chopper.svg',
    ],
  },
  {
    id: 'naruto',
    name: 'Naruto',
    categoryKey: 'Naruto',
    description: 'Shinobi headbands and symbols of the Hidden Leaf.',
    icons: [
      '/charms/Sasuke Uchiha.svg',
      '/charms/Naruto Uzumaki.svg',
      '/charms/Kakashi Hatake.svg',
    ],
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    categoryKey: 'Harry Potter',
    description: 'Hogwarts relics, golden snitches, and wizarding symbols.',
    icons: [
      '/charms/Golden Snitch.svg',
      '/charms/Harry Potter.svg',
      '/charms/Deathly Hallows.svg',
    ],
  },
  {
    id: 'stranger-things',
    name: 'Stranger Things',
    categoryKey: 'Stranger Things',
    description: 'Hawkins mysteries and relics from the Upside Down.',
    icons: [
      '/charms/Demogorgon.svg',
      '/charms/eleven.svg',
      '/charms/Dustin Henderson.svg',
    ],
  },
  {
    id: 'breaking-bad',
    name: 'Breaking Bad',
    categoryKey: 'Breaking Bad',
    description: 'Heisenberg badges and Los Pollos emblems.',
    icons: [
      '/charms/Jesse Pinkman.svg',
      '/charms/Heisenberg.svg',
      '/charms/Gus Fring.svg',
    ],
  },
  {
    id: 'friends',
    name: 'Friends',
    categoryKey: 'Friends',
    description: 'Central Perk memories and coffeehouse favorites.',
    icons: [
      '/charms/Joey Tribbiani.svg',
      '/charms/Chandler Bing.svg',
      '/charms/Rachel Green.svg',
    ],
  },
  {
    id: 'game-of-thrones',
    name: 'Game of Thrones',
    categoryKey: 'Game of Thrones',
    description: 'Great house sigils and symbols of Westeros.',
    icons: [
      '/charms/House Stark.svg',
      '/charms/Iron Throne.svg',
      '/charms/House Targaryen.svg',
    ],
  },
  {
    id: 'ben-10',
    name: 'Ben 10',
    categoryKey: 'Ben 10',
    description: 'Alien transformations and Omnitrix badges.',
    icons: [
      '/charms/Four Arms.svg',
      '/charms/Omnitrix.svg',
      '/charms/heatblast.svg',
    ],
  },
  {
    id: 'attack-on-titan',
    name: 'Attack on Titan',
    categoryKey: 'Attack on Titan',
    description: 'Wings of Freedom and Scout Regiment emblems.',
    icons: [
      '/charms/Survey Corps Emblem.svg',
      '/charms/Attack Titan.svg',
      '/charms/Colossal Titan.svg',
    ],
  },
  {
    id: 'music',
    name: 'Music Legends',
    categoryKey: 'Music Legends',
    description: 'Rock and pop history icons.',
    icons: [
      '/charms/Michael Jackson.svg',
      '/charms/Billie Eilish.svg',
      '/charms/The Weeknd.svg',
    ],
  },
  {
    id: 'zodiac',
    name: 'Zodiac',
    categoryKey: 'Zodiac',
    description: 'The twelve zodiac signs as gold pendant charms.',
    icons: [
      '/charms/Zodiac Aries.svg',
      '/charms/Zodiac Leo.svg',
      '/charms/Zodiac Pisces.svg',
    ],
  },
  {
    id: 'watch',
    name: 'Watch',
    categoryKey: 'Watch',
    description: 'Analog clock pendants that show the real time, hands and all.',
    icons: [
      '/charms/Watch Gold Clock.svg',
      '/charms/Watch Purple Clock.svg',
    ],
  },
];
