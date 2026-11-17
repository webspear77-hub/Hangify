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
      '/charms/Avengers/Iron-Man.svg',
      '/charms/Avengers/Spider-Man.svg',
      '/charms/Avengers/Captain-America.svg',
    ],
  },
  {
    id: 'dc',
    name: 'DC',
    categoryKey: 'DC',
    description: 'Legendary DC-inspired symbols reimagined as hanging charms.',
    icons: [
      '/charms/DC/Bat-Man.svg',
      '/charms/DC/Super-Man.svg',
      '/charms/DC/Wonder Woman.svg',
    ],
  },
  {
    id: 'spirituality',
    name: 'Spirituality',
    categoryKey: 'Spirituality',
    description: 'Sacred symbols and guardian figures from many faiths.',
    icons: [
      '/charms/Spirituality/Crescent and Star.svg',
      '/charms/Tamil Gods/OM.svg',
      '/charms/Spirituality/Cross.svg',
    ],
  },
  {
    id: 'bts',
    name: 'BTS',
    categoryKey: 'BTS',
    description: 'Stylized BTS-inspired collectible hanging charms.',
    icons: [
      '/charms/BTS/Jimin.svg',
      '/charms/BTS/V.svg',
      '/charms/BTS/Jungkook.svg',
    ],
  },
  {
    id: 'football',
    name: 'Football Legends',
    categoryKey: 'Football Legends',
    description: 'Icons of world football.',
    icons: [
      '/charms/Football/Neymar 10.svg',
      '/charms/Football/Ronaldo 7.svg',
      '/charms/Football/Messi 10.svg',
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
      '/charms/Pokemon/Charizard.svg',
      '/charms/Pokemon/Pikachu.svg',
      '/charms/Pokemon/Squirtle.svg',
    ],
  },
  {
    id: 'air-jordan',
    name: 'Air Jordan',
    categoryKey: 'Air Jordan',
    description: 'Iconic sneaker silhouettes and airborne legends.',
    icons: [
      '/charms/Air Jordan/Air Jordan 1 Chicago.svg',
      '/charms/Air Jordan/Air Jordan 1 Bred Patent.svg',
      '/charms/Air Jordan/Air Jordan 11 Concord.svg',
    ],
  },
  {
    id: 'one-piece',
    name: 'One Piece',
    categoryKey: 'One Piece',
    description: 'Straw Hat crew emblems and grand line treasures.',
    icons: [
      '/charms/One Piece/Roronoa Zoro.svg',
      '/charms/One Piece/Monkey D. Luffy.svg',
      '/charms/One Piece/Tony Tony Chopper.svg',
    ],
  },
  {
    id: 'naruto',
    name: 'Naruto',
    categoryKey: 'Naruto',
    description: 'Shinobi headbands and symbols of the Hidden Leaf.',
    icons: [
      '/charms/Naruto/Sasuke Uchiha.svg',
      '/charms/Naruto/Naruto Uzumaki.svg',
      '/charms/Naruto/Kakashi Hatake.svg',
    ],
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    categoryKey: 'Harry Potter',
    description: 'Hogwarts relics, golden snitches, and wizarding symbols.',
    icons: [
      '/charms/Harry Potter/Golden Snitch.svg',
      '/charms/Harry Potter/Harry Potter.svg',
      '/charms/Harry Potter/Deathly Hallows.svg',
    ],
  },
  {
    id: 'stranger-things',
    name: 'Stranger Things',
    categoryKey: 'Stranger Things',
    description: 'Hawkins mysteries and relics from the Upside Down.',
    icons: [
      '/charms/Stranger Things/Demogorgon.svg',
      '/charms/Stranger Things/eleven.svg',
      '/charms/Stranger Things/Dustin Henderson.svg',
    ],
  },
  {
    id: 'breaking-bad',
    name: 'Breaking Bad',
    categoryKey: 'Breaking Bad',
    description: 'Heisenberg badges and Los Pollos emblems.',
    icons: [
      '/charms/Breaking Bad/Jesse Pinkman.svg',
      '/charms/Breaking Bad/Heisenberg.svg',
      '/charms/Breaking Bad/Gus Fring.svg',
    ],
  },
  {
    id: 'friends',
    name: 'Friends',
    categoryKey: 'Friends',
    description: 'Central Perk memories and coffeehouse favorites.',
    icons: [
      '/charms/Friends/Joey Tribbiani.svg',
      '/charms/Friends/Chandler Bing.svg',
      '/charms/Friends/Rachel Green.svg',
    ],
  },
  {
    id: 'game-of-thrones',
    name: 'Game of Thrones',
    categoryKey: 'Game of Thrones',
    description: 'Great house sigils and symbols of Westeros.',
    icons: [
      '/charms/Game of Thrones/House Stark.svg',
      '/charms/Game of Thrones/Iron Throne.svg',
      '/charms/Game of Thrones/House Targaryen.svg',
    ],
  },
  {
    id: 'ben-10',
    name: 'Ben 10',
    categoryKey: 'Ben 10',
    description: 'Alien transformations and Omnitrix badges.',
    icons: [
      '/charms/Ben 10/Four Arms.svg',
      '/charms/Ben 10/Omnitrix.svg',
      '/charms/Ben 10/heatblast.svg',
    ],
  },
  {
    id: 'attack-on-titan',
    name: 'Attack on Titan',
    categoryKey: 'Attack on Titan',
    description: 'Wings of Freedom and Scout Regiment emblems.',
    icons: [
      '/charms/Attack on Titan/Survey Corps Emblem.svg',
      '/charms/Attack on Titan/Attack Titan.svg',
      '/charms/Attack on Titan/Colossal Titan.svg',
    ],
  },
  {
    id: 'music',
    name: 'Music Legends',
    categoryKey: 'Music Legends',
    description: 'Rock and pop history icons.',
    icons: [
      '/charms/Music/Michael Jackson.svg',
      '/charms/Music/Billie Eilish.svg',
      '/charms/Music/The Weeknd.svg',
    ],
  },
];
