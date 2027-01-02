// Auto-generated full 161 charms catalog from Hangly
export interface LibraryCharmItem {
  id: string;
  name: string;
  category: string;
  icon: string;
  tags: string[];
  width?: number;
  height?: number;
  anchorXRatio?: number;
  anchorYRatio?: number;
  cordDrawn?: boolean;
}

export const CHARM_CATEGORIES = [
  'All',
  'Custom',
  'Favourites',
  'Recent',
  'Protection',
  'Luck & Fortune',
  'Ritual & Home',
  'Classic',
  'Marvel',
  'DC',
  'Spirituality',
  'BTS',
  'Football Legends',
  'Music Legends',
  'Friends',
  'Breaking Bad',
  'Stranger Things',
  'One Piece',
  'Harry Potter',
  'Ben 10',
  'Attack on Titan',
  'Naruto',
  'Game of Thrones',
  'Air Jordan',
  'Pokémon',
  'Zodiac',
  'Watch',
] as const;

export type CharmCategoryType = typeof CHARM_CATEGORIES[number];

export const CATEGORY_SECTION_TITLES: Record<string, string> = {
  "Custom": "Custom Charms",
  "Your Own Charms": "Custom Charms",
  "Pokémon": "Pokemon",
  "Air Jordan": "Air Jordan",
  "Game of Thrones": "Game of Thrones",
  "Naruto": "Naruto",
  "Attack on Titan": "Attack on Titan",
  "Ben 10": "Ben 10",
  "Harry Potter": "Harry Potter",
  "One Piece": "One Piece",
  "Breaking Bad": "Breaking Bad",
  "Stranger Things": "Stranger Things",
  "Friends": "Friends",
  "BTS": "BTS",
  "Football Legends": "Football",
  "Music Legends": "Music",
  "Marvel": "Avengers",
  "DC": "DC",
  "Spirituality": "Spirituality",
  "Protection": "Protection",
  "Luck & Fortune": "Luck & Fortune",
  "Ritual & Home": "Ritual & Home",
  "Classic": "Classic",
  "Zodiac": "Zodiac",
  "Watch": "Watch"
};

const CUSTOM_CHARMS_STORAGE_KEY = 'orbitkeeps_custom_charms';

export function isCustomCharmItem(c: LibraryCharmItem | { id: string; category?: string; tags?: string[] }): boolean {
  if (!c) return false;
  return (
    c.category === 'Your Own Charms' ||
    c.category === 'Custom' ||
    Boolean(c.tags && (c.tags.includes('custom') || c.tags.includes('your own'))) ||
    c.id.startsWith('custom-')
  );
}

export function getCustomCharms(): LibraryCharmItem[] {
  const inMemory = ALL_CHARMS_CATALOG.filter(isCustomCharmItem);
  if (inMemory.length > 0) return inMemory;
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(CUSTOM_CHARMS_STORAGE_KEY);
      if (saved) {
        const parsed: LibraryCharmItem[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((c) => {
            if (!ALL_CHARMS_CATALOG.some((existing) => existing.id === c.id)) {
              ALL_CHARMS_CATALOG.unshift(c);
            }
          });
          return parsed;
        }
      }
    } catch {}
  }
  return [];
}

export function registerCustomCharm(charm: LibraryCharmItem) {
  const existing = ALL_CHARMS_CATALOG.findIndex((c) => c.id === charm.id);
  if (existing >= 0) {
    ALL_CHARMS_CATALOG[existing] = charm;
  } else {
    ALL_CHARMS_CATALOG.unshift(charm);
  }

  // Persist to localStorage
  if (typeof window !== 'undefined') {
    try {
      const customItems = ALL_CHARMS_CATALOG.filter(isCustomCharmItem);
      localStorage.setItem(CUSTOM_CHARMS_STORAGE_KEY, JSON.stringify(customItems));
    } catch (e) {
      console.warn('Failed to save custom charms to localStorage:', e);
    }
  }
}

export function deleteCustomCharm(id: string) {
  const index = ALL_CHARMS_CATALOG.findIndex((c) => c.id === id);
  if (index >= 0) {
    ALL_CHARMS_CATALOG.splice(index, 1);
  }
  if (typeof window !== 'undefined') {
    try {
      const customItems = ALL_CHARMS_CATALOG.filter(isCustomCharmItem);
      localStorage.setItem(CUSTOM_CHARMS_STORAGE_KEY, JSON.stringify(customItems));
    } catch (e) {
      console.warn('Failed to update custom charms in localStorage:', e);
    }
  }
}

// Load any previously saved custom charms from localStorage into memory on startup
if (typeof window !== 'undefined') {
  try {
    const saved = localStorage.getItem(CUSTOM_CHARMS_STORAGE_KEY);
    if (saved) {
      const parsed: LibraryCharmItem[] = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        parsed.forEach((c) => {
          if (!ALL_CHARMS_CATALOG.some((existing) => existing.id === c.id)) {
            ALL_CHARMS_CATALOG.unshift(c);
          }
        });
      }
    }
  } catch (e) {
    console.warn('Failed to load custom charms from localStorage:', e);
  }
}

export const ALL_CHARMS_CATALOG: LibraryCharmItem[] = [
  {
    "id": "nazar",
    "name": "Nazar boncuğu",
    "category": "Protection",
    "icon": "/charms/Nazar Boncugu.svg",
    "tags": [
      "evil eye",
      "glass",
      "blue",
      "amulet",
      "Turkey",
      "Greece"
    ],
    "width": 81,
    "height": 113,
    "cordDrawn": false
  },
  {
    "id": "hamsa",
    "name": "Hamsa",
    "category": "Protection",
    "icon": "/charms/Hamsa.svg",
    "tags": [
      "hand",
      "eye",
      "amulet",
      "Fatima",
      "Miriam"
    ],
    "width": 88,
    "height": 123,
    "cordDrawn": false
  },
  {
    "id": "nimbuMirchi",
    "name": "Nimbu-mirchi",
    "category": "Protection",
    "icon": "/charms/Nimbu-mirchi.svg",
    "tags": [
      "lemon",
      "chilli",
      "evil eye",
      "doorway",
      "totka"
    ],
    "width": 85,
    "height": 119,
    "cordDrawn": false
  },
  {
    "id": "ghanta",
    "name": "Ghanta",
    "category": "Ritual & Home",
    "icon": "/charms/ghanta.svg",
    "tags": [
      "bell",
      "temple",
      "copper",
      "puja",
      "sound"
    ],
    "width": 84,
    "height": 118,
    "cordDrawn": false
  },
  {
    "id": "drishtiBommai",
    "name": "Drishti bommai",
    "category": "Protection",
    "icon": "/charms/Dhrishti bomma.svg",
    "tags": [
      "mask",
      "demon",
      "evil eye",
      "Tamil Nadu",
      "guardian"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "panchangJie",
    "name": "Pánchángjié",
    "category": "Luck & Fortune",
    "icon": "/charms/Panchang Jie.svg",
    "tags": [
      "knot",
      "red",
      "tassel",
      "New Year",
      "longevity",
      "Chinese knot"
    ],
    "width": 105,
    "height": 147,
    "cordDrawn": false
  },
  {
    "id": "daruma",
    "name": "Daruma",
    "category": "Luck & Fortune",
    "icon": "/charms/daruma.svg",
    "tags": [
      "doll",
      "wish",
      "perseverance",
      "red",
      "Bodhidharma"
    ],
    "width": 105,
    "height": 147,
    "cordDrawn": false
  },
  {
    "id": "manekiNeko",
    "name": "Maneki-neko",
    "category": "Luck & Fortune",
    "icon": "/charms/maneki-neko.svg",
    "tags": [
      "cat",
      "beckoning",
      "calico",
      "shop",
      "fortune"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "horseshoe",
    "name": "Horseshoe",
    "category": "Luck & Fortune",
    "icon": "/charms/Horseshoe.svg",
    "tags": [
      "iron",
      "door",
      "luck",
      "seven nails",
      "blacksmith"
    ],
    "width": 85,
    "height": 119,
    "cordDrawn": false
  },
  {
    "id": "scarab",
    "name": "Scarab",
    "category": "Protection",
    "icon": "/charms/Scarab.svg",
    "tags": [
      "beetle",
      "Egypt",
      "turquoise",
      "rebirth",
      "amulet",
      "sun"
    ],
    "width": 82,
    "height": 115,
    "cordDrawn": false
  },
  {
    "id": "himmeli",
    "name": "Himmeli",
    "category": "Ritual & Home",
    "icon": "/charms/himmeli.svg",
    "tags": [
      "straw",
      "geometric",
      "mobile",
      "midwinter",
      "harvest",
      "gold"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "dreamCatcher",
    "name": "Dream Catcher",
    "category": "Protection",
    "icon": "/charms/Dream Catcher.svg",
    "tags": [
      "dream catcher",
      "Ojibwe",
      "feathers",
      "web",
      "sleep",
      "protection"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "spiderMan",
    "name": "Spider-Man",
    "category": "Marvel",
    "icon": "/charms/Spider-Man.svg",
    "tags": [
      "Spider-Man",
      "web",
      "upside down",
      "Marvel"
    ],
    "width": 85,
    "height": 119,
    "cordDrawn": false
  },
  {
    "id": "captainAmericaShield",
    "name": "Captain America Shield",
    "category": "Marvel",
    "icon": "/charms/Captain-America.svg",
    "tags": [
      "Captain America",
      "shield",
      "star",
      "Marvel"
    ],
    "width": 85,
    "height": 119,
    "cordDrawn": false
  },
  {
    "id": "ironManHelmet",
    "name": "Iron Man Helmet",
    "category": "Marvel",
    "icon": "/charms/Iron-Man.svg",
    "tags": [
      "Iron Man",
      "helmet",
      "gold",
      "Marvel"
    ],
    "width": 84,
    "height": 118,
    "cordDrawn": false
  },
  {
    "id": "thorHammer",
    "name": "Thor Hammer",
    "category": "Marvel",
    "icon": "/charms/thor-hammer.svg",
    "tags": [
      "Thor",
      "Mjölnir",
      "hammer",
      "Marvel"
    ],
    "width": 86,
    "height": 120,
    "cordDrawn": false
  },
  {
    "id": "hulkFist",
    "name": "Hulk Fist",
    "category": "Marvel",
    "icon": "/charms/Hulk.svg",
    "tags": [
      "Hulk",
      "fist",
      "green",
      "Marvel"
    ],
    "width": 87,
    "height": 122,
    "cordDrawn": false
  },
  {
    "id": "spiderManSwinging",
    "name": "Spider-Man Swinging",
    "category": "Marvel",
    "icon": "/charms/Spider-Man Swinging.svg",
    "tags": [
      "Spider-Man",
      "web",
      "swing",
      "Marvel"
    ],
    "width": 86,
    "height": 120,
    "cordDrawn": true
  },
  {
    "id": "batmanSymbol",
    "name": "Batman Symbol",
    "category": "DC",
    "icon": "/charms/Bat-Man.svg",
    "tags": [
      "Batman",
      "bat",
      "wings",
      "DC"
    ],
    "width": 88,
    "height": 123,
    "cordDrawn": false
  },
  {
    "id": "supermanShield",
    "name": "Superman Shield",
    "category": "DC",
    "icon": "/charms/Super-Man.svg",
    "tags": [
      "Superman",
      "shield",
      "crest",
      "DC"
    ],
    "width": 89,
    "height": 125,
    "cordDrawn": false
  },
  {
    "id": "wonderWomanEmblem",
    "name": "Wonder Woman Emblem",
    "category": "DC",
    "icon": "/charms/Wonder Woman.svg",
    "tags": [
      "Wonder Woman",
      "emblem",
      "gold",
      "DC"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "shazamLightning",
    "name": "Shazam Lightning",
    "category": "DC",
    "icon": "/charms/Flash.svg",
    "tags": [
      "Shazam",
      "lightning",
      "bolt",
      "DC"
    ],
    "width": 83,
    "height": 116,
    "cordDrawn": false
  },
  {
    "id": "greenLanternRing",
    "name": "Green Lantern Ring",
    "category": "DC",
    "icon": "/charms/Green Lantern.svg",
    "tags": [
      "Green Lantern",
      "ring",
      "green",
      "DC"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "vel",
    "name": "Vel",
    "category": "Spirituality",
    "icon": "/charms/Muruga Vel.svg",
    "tags": [
      "Murugan",
      "vel",
      "spear",
      "Thaipusam",
      "Tamil Nadu"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "vinayagarCoin",
    "name": "Vinayagar Coin",
    "category": "Spirituality",
    "icon": "/charms/vinayaga.svg",
    "tags": [
      "Vinayagar",
      "Ganesha",
      "coin",
      "elephant",
      "beginnings"
    ],
    "width": 82,
    "height": 115,
    "cordDrawn": false
  },
  {
    "id": "omSymbol",
    "name": "OM Symbol",
    "category": "Spirituality",
    "icon": "/charms/om.svg",
    "tags": [
      "Om",
      "syllable",
      "gold",
      "doorway",
      "Tamil Nadu"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "karuppuStatue",
    "name": "Karuppu Statue",
    "category": "Spirituality",
    "icon": "/charms/karuppu.svg",
    "tags": [
      "Karuppasamy",
      "guardian",
      "village deity",
      "aruval",
      "boundary"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "templeBell",
    "name": "Temple Bell",
    "category": "Spirituality",
    "icon": "/charms/Mani.svg",
    "tags": [
      "mani",
      "bell",
      "brass",
      "temple",
      "Tamil Nadu"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "btsMemberOne",
    "name": "RM",
    "category": "BTS",
    "icon": "/charms/RM.svg",
    "tags": [
      "RM",
      "Namjoon",
      "leader",
      "BTS"
    ],
    "width": 89,
    "height": 125,
    "cordDrawn": false
  },
  {
    "id": "btsMemberTwo",
    "name": "Jin",
    "category": "BTS",
    "icon": "/charms/Jin.svg",
    "tags": [
      "Jin",
      "Seokjin",
      "vocalist",
      "BTS"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "btsMemberThree",
    "name": "SUGA",
    "category": "BTS",
    "icon": "/charms/SUGA.svg",
    "tags": [
      "SUGA",
      "Yoongi",
      "Agust D",
      "BTS"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "btsMemberFour",
    "name": "j-hope",
    "category": "BTS",
    "icon": "/charms/j-hope.svg",
    "tags": [
      "j-hope",
      "Hoseok",
      "dance",
      "BTS"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "btsMemberFive",
    "name": "Jimin",
    "category": "BTS",
    "icon": "/charms/Jimin.svg",
    "tags": [
      "Jimin",
      "dance",
      "vocalist",
      "BTS"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "btsMemberSix",
    "name": "V",
    "category": "BTS",
    "icon": "/charms/V.svg",
    "tags": [
      "V",
      "Taehyung",
      "baritone",
      "BTS"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "btsMemberSeven",
    "name": "Jungkook",
    "category": "BTS",
    "icon": "/charms/Jungkook.svg",
    "tags": [
      "Jungkook",
      "maknae",
      "youngest",
      "BTS"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "ronaldoJersey",
    "name": "Ronaldo 7",
    "category": "Football Legends",
    "icon": "/charms/Ronaldo 7.svg",
    "tags": [
      "Ronaldo",
      "Portugal",
      "seven",
      "jersey"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "messiJersey",
    "name": "Messi 10",
    "category": "Football Legends",
    "icon": "/charms/Messi 10.svg",
    "tags": [
      "Messi",
      "Argentina",
      "ten",
      "jersey"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "neymarJersey",
    "name": "Neymar 10",
    "category": "Football Legends",
    "icon": "/charms/Neymar 10.svg",
    "tags": [
      "Neymar",
      "Brazil",
      "ten",
      "jersey"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "realMadridCrest",
    "name": "Real Madrid",
    "category": "Football Legends",
    "icon": "/charms/Real Madrid.svg",
    "tags": [
      "Real Madrid",
      "crest",
      "crown",
      "Spain"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "fcBarcelonaCrest",
    "name": "FC Barcelona",
    "category": "Football Legends",
    "icon": "/charms/FC Barcelona.svg",
    "tags": [
      "Barcelona",
      "crest",
      "blaugrana",
      "Catalonia"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "billieEilish",
    "name": "Billie Eilish",
    "category": "Music Legends",
    "icon": "/charms/Billie Eilish.svg",
    "tags": [
      "Billie Eilish",
      "singer",
      "green",
      "music"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "xxxtentacion",
    "name": "XXXTentacion",
    "category": "Music Legends",
    "icon": "/charms/xxxtentacion.svg",
    "tags": [
      "XXXTentacion",
      "rapper",
      "dreads",
      "music"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "michaelJackson",
    "name": "Michael Jackson",
    "category": "Music Legends",
    "icon": "/charms/Michael Jackson.svg",
    "tags": [
      "Michael Jackson",
      "pop",
      "fedora",
      "glove"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "taylorSwift",
    "name": "Taylor Swift",
    "category": "Music Legends",
    "icon": "/charms/Taylor Swift.svg",
    "tags": [
      "Taylor Swift",
      "guitar",
      "songwriter",
      "music"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "juiceWrld",
    "name": "Juice WRLD",
    "category": "Music Legends",
    "icon": "/charms/Juice WRLD.svg",
    "tags": [
      "Juice WRLD",
      "999",
      "rapper",
      "music"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "theWeeknd",
    "name": "The Weeknd",
    "category": "Music Legends",
    "icon": "/charms/The Weeknd.svg",
    "tags": [
      "The Weeknd",
      "singer",
      "red jacket",
      "music"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "rachelGreen",
    "name": "Rachel Green",
    "category": "Friends",
    "icon": "/charms/Rachel Green.svg",
    "tags": [
      "Rachel",
      "Friends",
      "coffee",
      "New York"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "monicaGeller",
    "name": "Monica Geller",
    "category": "Friends",
    "icon": "/charms/Monica Geller.svg",
    "tags": [
      "Monica",
      "Friends",
      "chef",
      "New York"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "rossGeller",
    "name": "Ross Geller",
    "category": "Friends",
    "icon": "/charms/Ross Geller.svg",
    "tags": [
      "Ross",
      "Friends",
      "dinosaur",
      "New York"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "joeyTribbiani",
    "name": "Joey Tribbiani",
    "category": "Friends",
    "icon": "/charms/Joey Tribbiani.svg",
    "tags": [
      "Joey",
      "Friends",
      "actor",
      "New York"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "chandlerBing",
    "name": "Chandler Bing",
    "category": "Friends",
    "icon": "/charms/Chandler Bing.svg",
    "tags": [
      "Chandler",
      "Friends",
      "sarcasm",
      "New York"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "phoebeBuffay",
    "name": "Phoebe Buffay",
    "category": "Friends",
    "icon": "/charms/Phoebe Buffay.svg",
    "tags": [
      "Phoebe",
      "Friends",
      "guitar",
      "New York"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "walterWhite",
    "name": "Walter White",
    "category": "Breaking Bad",
    "icon": "/charms/Walter White.svg",
    "tags": [
      "Walter White",
      "chemistry",
      "hazmat",
      "Breaking Bad"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "jessePinkman",
    "name": "Jesse Pinkman",
    "category": "Breaking Bad",
    "icon": "/charms/Jesse Pinkman.svg",
    "tags": [
      "Jesse",
      "Breaking Bad",
      "beanie",
      "Albuquerque"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "saulGoodman",
    "name": "Saul Goodman",
    "category": "Breaking Bad",
    "icon": "/charms/Saul Goodman.svg",
    "tags": [
      "Saul",
      "lawyer",
      "Breaking Bad",
      "Albuquerque"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "gusFring",
    "name": "Gus Fring",
    "category": "Breaking Bad",
    "icon": "/charms/Gus Fring.svg",
    "tags": [
      "Gus Fring",
      "Los Pollos",
      "Breaking Bad",
      "suit"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "mikeEhrmantraut",
    "name": "Mike Ehrmantraut",
    "category": "Breaking Bad",
    "icon": "/charms/Mike Ehrmantraut.svg",
    "tags": [
      "Mike",
      "fixer",
      "Breaking Bad",
      "Albuquerque"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "heisenberg",
    "name": "Heisenberg",
    "category": "Breaking Bad",
    "icon": "/charms/Heisenberg.svg",
    "tags": [
      "Heisenberg",
      "hat",
      "Breaking Bad",
      "alias"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "rv",
    "name": "RV",
    "category": "Breaking Bad",
    "icon": "/charms/RV.svg",
    "tags": [
      "RV",
      "Fleetwood",
      "desert",
      "lab",
      "Breaking Bad"
    ],
    "width": 99,
    "height": 139,
    "cordDrawn": false
  },
  {
    "id": "eleven",
    "name": "Eleven",
    "category": "Stranger Things",
    "icon": "/charms/eleven.svg",
    "tags": [
      "Eleven",
      "Hawkins",
      "powers",
      "Stranger Things"
    ],
    "width": 98,
    "height": 137,
    "cordDrawn": false
  },
  {
    "id": "mikeWheeler",
    "name": "Mike Wheeler",
    "category": "Stranger Things",
    "icon": "/charms/Mike Wheeler.svg",
    "tags": [
      "Mike",
      "Hawkins",
      "walkie-talkie",
      "Stranger Things"
    ],
    "width": 98,
    "height": 137,
    "cordDrawn": false
  },
  {
    "id": "dustinHenderson",
    "name": "Dustin Henderson",
    "category": "Stranger Things",
    "icon": "/charms/Dustin Henderson.svg",
    "tags": [
      "Dustin",
      "Hawkins",
      "radio",
      "Stranger Things"
    ],
    "width": 98,
    "height": 137,
    "cordDrawn": false
  },
  {
    "id": "lucasSinclair",
    "name": "Lucas Sinclair",
    "category": "Stranger Things",
    "icon": "/charms/Lucas Sinclair.svg",
    "tags": [
      "Lucas",
      "Hawkins",
      "slingshot",
      "Stranger Things"
    ],
    "width": 98,
    "height": 137,
    "cordDrawn": false
  },
  {
    "id": "willByers",
    "name": "Will Byers",
    "category": "Stranger Things",
    "icon": "/charms/Will Byers.svg",
    "tags": [
      "Will",
      "Hawkins",
      "lights",
      "Stranger Things"
    ],
    "width": 98,
    "height": 137,
    "cordDrawn": false
  },
  {
    "id": "demogorgon",
    "name": "Demogorgon",
    "category": "Stranger Things",
    "icon": "/charms/Demogorgon.svg",
    "tags": [
      "Demogorgon",
      "Upside Down",
      "monster",
      "Stranger Things"
    ],
    "width": 99,
    "height": 139,
    "cordDrawn": false
  },
  {
    "id": "spiderManGwen",
    "name": "Spider-Man and Gwen",
    "category": "Marvel",
    "icon": "/charms/Spider-Man and Gwen.svg",
    "tags": [
      "Spider-Man",
      "Gwen Stacy",
      "rope",
      "Marvel"
    ],
    "width": 100,
    "height": 140,
    "cordDrawn": false
  },
  {
    "id": "eyeOfAgamotto",
    "name": "Eye of Agamotto",
    "category": "Marvel",
    "icon": "/charms/Eye of Agamotto.svg",
    "tags": [
      "Doctor Strange",
      "amulet",
      "Time Stone",
      "Marvel"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "stormbreaker",
    "name": "Stormbreaker",
    "category": "Marvel",
    "icon": "/charms/Stormbreaker.svg",
    "tags": [
      "Thor",
      "axe",
      "runes",
      "Marvel"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "doctorDoom",
    "name": "Doctor Doom",
    "category": "Marvel",
    "icon": "/charms/Doctor Doom.svg",
    "tags": [
      "Doctor Doom",
      "Latveria",
      "armour",
      "Marvel"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "deadpoolWolverine",
    "name": "Deadpool and Wolverine",
    "category": "Marvel",
    "icon": "/charms/Deadpool and Wolverine.svg",
    "tags": [
      "Deadpool",
      "Wolverine",
      "best friends",
      "Marvel"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "maxMayfield",
    "name": "Max Mayfield",
    "category": "Stranger Things",
    "icon": "/charms/Max Mayfield.svg",
    "tags": [
      "Max",
      "headphones",
      "Vecna",
      "Stranger Things"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "steveHarrington",
    "name": "Steve Harrington",
    "category": "Stranger Things",
    "icon": "/charms/Steve Harrington.svg",
    "tags": [
      "Steve",
      "nail bat",
      "babysitter",
      "Stranger Things"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "ronaldoPortugal",
    "name": "Ronaldo Portugal",
    "category": "Football Legends",
    "icon": "/charms/Ronaldo Portugal.svg",
    "tags": [
      "Ronaldo",
      "Portugal",
      "CR7",
      "football"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "ronaldoBicycleKick",
    "name": "Ronaldo Bicycle Kick",
    "category": "Football Legends",
    "icon": "/charms/Ronaldo Bicycle Kick.svg",
    "tags": [
      "Ronaldo",
      "bicycle kick",
      "Real Madrid",
      "football"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "ballonDor",
    "name": "Ballon d'Or",
    "category": "Football Legends",
    "icon": "/charms/Ballon d'Or.svg",
    "tags": [
      "Ballon d'Or",
      "trophy",
      "gold",
      "football"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "championsLeagueTrophy",
    "name": "Champions League Trophy",
    "category": "Football Legends",
    "icon": "/charms/Champions League Trophy.svg",
    "tags": [
      "Champions League",
      "trophy",
      "Big Ears",
      "football"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "messi",
    "name": "Messi",
    "category": "Football Legends",
    "icon": "/charms/Messi.svg",
    "tags": [
      "Messi",
      "Barcelona",
      "ten",
      "celebration"
    ],
    "width": 97,
    "height": 136,
    "cordDrawn": false
  },
  {
    "id": "rudraksha",
    "name": "Rudraksha",
    "category": "Spirituality",
    "icon": "/charms/Rudraksha.svg",
    "tags": [
      "Rudraksha",
      "Shiva",
      "mala",
      "Hinduism"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "shivaLingam",
    "name": "Shiva Lingam",
    "category": "Spirituality",
    "icon": "/charms/Shiva Lingam.svg",
    "tags": [
      "Shiva",
      "lingam",
      "cobra",
      "Hinduism"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "buddha",
    "name": "Buddha",
    "category": "Spirituality",
    "icon": "/charms/Buddha.svg",
    "tags": [
      "Buddha",
      "lotus",
      "meditation",
      "Buddhism"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "hanuman",
    "name": "Hanuman",
    "category": "Spirituality",
    "icon": "/charms/Hanuman.svg",
    "tags": [
      "Hanuman",
      "mace",
      "devotion",
      "Hinduism"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "kaaba",
    "name": "Kaaba",
    "category": "Spirituality",
    "icon": "/charms/Kaaba.svg",
    "tags": [
      "Kaaba",
      "Mecca",
      "Hajj",
      "Islam"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "greenDome",
    "name": "Green Dome",
    "category": "Spirituality",
    "icon": "/charms/Green Dome.svg",
    "tags": [
      "Green Dome",
      "Medina",
      "mosque",
      "Islam"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "crescentAndStar",
    "name": "Crescent and Star",
    "category": "Spirituality",
    "icon": "/charms/Crescent and Star.svg",
    "tags": [
      "crescent",
      "star",
      "Ramadan",
      "Islam"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "allahPendant",
    "name": "Allah Pendant",
    "category": "Spirituality",
    "icon": "/charms/Allah Pendant.svg",
    "tags": [
      "Allah",
      "calligraphy",
      "pendant",
      "Islam"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "cross",
    "name": "Cross",
    "category": "Spirituality",
    "icon": "/charms/Cross.svg",
    "tags": [
      "cross",
      "crystal",
      "faith",
      "Christianity"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "dove",
    "name": "Dove of Peace",
    "category": "Spirituality",
    "icon": "/charms/Dove of Peace.svg",
    "tags": [
      "dove",
      "peace",
      "olive branch",
      "Christianity"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "prayingAngel",
    "name": "Praying Angel",
    "category": "Spirituality",
    "icon": "/charms/Praying Angel.svg",
    "tags": [
      "angel",
      "prayer",
      "halo",
      "Christianity"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "sacredHeart",
    "name": "Sacred Heart",
    "category": "Spirituality",
    "icon": "/charms/Sacred Heart.svg",
    "tags": [
      "Sacred Heart",
      "thorns",
      "devotion",
      "Christianity"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "luffy",
    "name": "Monkey D. Luffy",
    "category": "One Piece",
    "icon": "/charms/Monkey D. Luffy.svg",
    "tags": [
      "Luffy",
      "Straw Hat",
      "captain",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "zoro",
    "name": "Roronoa Zoro",
    "category": "One Piece",
    "icon": "/charms/Roronoa Zoro.svg",
    "tags": [
      "Zoro",
      "swordsman",
      "three swords",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "nami",
    "name": "Nami",
    "category": "One Piece",
    "icon": "/charms/nami.svg",
    "tags": [
      "Nami",
      "navigator",
      "Clima-Tact",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "usopp",
    "name": "Usopp",
    "category": "One Piece",
    "icon": "/charms/Usopp.svg",
    "tags": [
      "Usopp",
      "sniper",
      "slingshot",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "sanji",
    "name": "Sanji",
    "category": "One Piece",
    "icon": "/charms/Sanji.svg",
    "tags": [
      "Sanji",
      "cook",
      "Diable Jambe",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "chopper",
    "name": "Tony Tony Chopper",
    "category": "One Piece",
    "icon": "/charms/Tony Tony Chopper.svg",
    "tags": [
      "Chopper",
      "doctor",
      "reindeer",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "robin",
    "name": "Nico Robin",
    "category": "One Piece",
    "icon": "/charms/Nico Robin.svg",
    "tags": [
      "Robin",
      "archaeologist",
      "Hana Hana",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "ace",
    "name": "Portgas D. Ace",
    "category": "One Piece",
    "icon": "/charms/Portgas D. Ace.svg",
    "tags": [
      "Ace",
      "Fire Fist",
      "Whitebeard Pirates",
      "One Piece"
    ],
    "width": 90,
    "height": 126,
    "cordDrawn": false
  },
  {
    "id": "erenYeager",
    "name": "Eren Yeager",
    "category": "Attack on Titan",
    "icon": "/charms/Eren Yeager.svg",
    "tags": [
      "Eren",
      "Survey Corps",
      "ODM gear",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "mikasaAckerman",
    "name": "Mikasa Ackerman",
    "category": "Attack on Titan",
    "icon": "/charms/Mikasa Ackerman.svg",
    "tags": [
      "Mikasa",
      "Survey Corps",
      "scarf",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "leviAckerman",
    "name": "Levi Ackerman",
    "category": "Attack on Titan",
    "icon": "/charms/Levi Ackerman.svg",
    "tags": [
      "Levi",
      "captain",
      "Survey Corps",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "arminArlert",
    "name": "Armin Arlert",
    "category": "Attack on Titan",
    "icon": "/charms/Armin Arlert.svg",
    "tags": [
      "Armin",
      "strategist",
      "Survey Corps",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "colossalTitan",
    "name": "Colossal Titan",
    "category": "Attack on Titan",
    "icon": "/charms/Colossal Titan.svg",
    "tags": [
      "Colossal Titan",
      "steam",
      "Titan",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "attackTitan",
    "name": "Attack Titan",
    "category": "Attack on Titan",
    "icon": "/charms/Attack Titan.svg",
    "tags": [
      "Attack Titan",
      "Eren",
      "Titan",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "surveyCorpsEmblem",
    "name": "Survey Corps Emblem",
    "category": "Attack on Titan",
    "icon": "/charms/Survey Corps Emblem.svg",
    "tags": [
      "Survey Corps",
      "Wings of Freedom",
      "emblem",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "cadetCorpsEmblem",
    "name": "Cadet Corps Emblem",
    "category": "Attack on Titan",
    "icon": "/charms/Cadet Corps Emblem.svg",
    "tags": [
      "Cadet Corps",
      "Training Corps",
      "emblem",
      "Attack on Titan"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "narutoUzumaki",
    "name": "Naruto Uzumaki",
    "category": "Naruto",
    "icon": "/charms/Naruto Uzumaki.svg",
    "tags": [
      "Naruto",
      "Hidden Leaf",
      "kunai",
      "Naruto"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "sasukeUchiha",
    "name": "Sasuke Uchiha",
    "category": "Naruto",
    "icon": "/charms/Sasuke Uchiha.svg",
    "tags": [
      "Sasuke",
      "Uchiha",
      "sword",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "kakashiHatake",
    "name": "Kakashi Hatake",
    "category": "Naruto",
    "icon": "/charms/Kakashi Hatake.svg",
    "tags": [
      "Kakashi",
      "sensei",
      "Copy Ninja",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "itachiUchiha",
    "name": "Itachi Uchiha",
    "category": "Naruto",
    "icon": "/charms/Itachi Uchiha.svg",
    "tags": [
      "Itachi",
      "Uchiha",
      "Akatsuki",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "minatoNamikaze",
    "name": "Minato Namikaze",
    "category": "Naruto",
    "icon": "/charms/Minato Namikaze.svg",
    "tags": [
      "Minato",
      "Fourth Hokage",
      "Yellow Flash",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "kurama",
    "name": "Kurama",
    "category": "Naruto",
    "icon": "/charms/Kurama.svg",
    "tags": [
      "Kurama",
      "Nine-Tails",
      "fox",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "akatsukiCloud",
    "name": "Akatsuki Cloud",
    "category": "Naruto",
    "icon": "/charms/Akatsuki Cloud.svg",
    "tags": [
      "Akatsuki",
      "cloud",
      "symbol",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "sharingan",
    "name": "Mangekyō Sharingan",
    "category": "Naruto",
    "icon": "/charms/Mangekyo Sharingan.svg",
    "tags": [
      "Sharingan",
      "Mangekyō",
      "Uchiha",
      "Naruto"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "harryPotter",
    "name": "Harry Potter",
    "category": "Harry Potter",
    "icon": "/charms/Harry Potter.svg",
    "tags": [
      "Harry Potter",
      "Gryffindor",
      "wand",
      "Hogwarts"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "hermioneGranger",
    "name": "Hermione Granger",
    "category": "Harry Potter",
    "icon": "/charms/Hermione Granger.svg",
    "tags": [
      "Hermione",
      "Gryffindor",
      "books",
      "Hogwarts"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "ronWeasley",
    "name": "Ron Weasley",
    "category": "Harry Potter",
    "icon": "/charms/Ron Weasley.svg",
    "tags": [
      "Ron",
      "Weasley",
      "Gryffindor",
      "Hogwarts"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "albusDumbledore",
    "name": "Albus Dumbledore",
    "category": "Harry Potter",
    "icon": "/charms/Albus Dumbledore.svg",
    "tags": [
      "Dumbledore",
      "headmaster",
      "wizard",
      "Hogwarts"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "lordVoldemort",
    "name": "Lord Voldemort",
    "category": "Harry Potter",
    "icon": "/charms/Lord Voldemort.svg",
    "tags": [
      "Voldemort",
      "dark lord",
      "Slytherin",
      "Harry Potter"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "hedwig",
    "name": "Hedwig",
    "category": "Harry Potter",
    "icon": "/charms/Hedwig.svg",
    "tags": [
      "Hedwig",
      "owl",
      "post",
      "Harry Potter"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "goldenSnitch",
    "name": "Golden Snitch",
    "category": "Harry Potter",
    "icon": "/charms/Golden Snitch.svg",
    "tags": [
      "Snitch",
      "Quidditch",
      "gold",
      "Harry Potter"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "deathlyHallows",
    "name": "Deathly Hallows",
    "category": "Harry Potter",
    "icon": "/charms/Deathly Hallows.svg",
    "tags": [
      "Deathly Hallows",
      "symbol",
      "silver",
      "Harry Potter"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "jonSnow",
    "name": "Jon Snow",
    "category": "Game of Thrones",
    "icon": "/charms/Jon Snow.svg",
    "tags": [
      "Jon Snow",
      "Longclaw",
      "the North",
      "Game of Thrones"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "daenerysTargaryen",
    "name": "Daenerys Targaryen",
    "category": "Game of Thrones",
    "icon": "/charms/Daenerys Targaryen.svg",
    "tags": [
      "Daenerys",
      "dragon",
      "Targaryen",
      "Game of Thrones"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "tyrionLannister",
    "name": "Tyrion Lannister",
    "category": "Game of Thrones",
    "icon": "/charms/Tyrion Lannister.svg",
    "tags": [
      "Tyrion",
      "Lannister",
      "Hand of the Queen",
      "Game of Thrones"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "nightKing",
    "name": "Night King",
    "category": "Game of Thrones",
    "icon": "/charms/Night King.svg",
    "tags": [
      "Night King",
      "White Walkers",
      "ice",
      "Game of Thrones"
    ],
    "width": 93,
    "height": 130,
    "cordDrawn": false
  },
  {
    "id": "houseStark",
    "name": "House Stark",
    "category": "Game of Thrones",
    "icon": "/charms/House Stark.svg",
    "tags": [
      "Stark",
      "direwolf",
      "sigil",
      "Game of Thrones"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "houseTargaryen",
    "name": "House Targaryen",
    "category": "Game of Thrones",
    "icon": "/charms/House Targaryen.svg",
    "tags": [
      "Targaryen",
      "dragon",
      "sigil",
      "Game of Thrones"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "houseLannister",
    "name": "House Lannister",
    "category": "Game of Thrones",
    "icon": "/charms/House Lannister.svg",
    "tags": [
      "Lannister",
      "lion",
      "sigil",
      "Game of Thrones"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "ironThrone",
    "name": "Iron Throne",
    "category": "Game of Thrones",
    "icon": "/charms/Iron Throne.svg",
    "tags": [
      "Iron Throne",
      "swords",
      "King's Landing",
      "Game of Thrones"
    ],
    "width": 94,
    "height": 132,
    "cordDrawn": false
  },
  {
    "id": "benTennyson",
    "name": "Ben Tennyson",
    "category": "Ben 10",
    "icon": "/charms/Ben Tennyson.svg",
    "tags": [
      "Ben",
      "Omnitrix",
      "hero",
      "Ben 10"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "fourArms",
    "name": "Four Arms",
    "category": "Ben 10",
    "icon": "/charms/Four Arms.svg",
    "tags": [
      "Four Arms",
      "Tetramand",
      "alien",
      "Ben 10"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "heatblast",
    "name": "Heatblast",
    "category": "Ben 10",
    "icon": "/charms/heatblast.svg",
    "tags": [
      "Heatblast",
      "Pyronite",
      "fire",
      "Ben 10"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "xlr8",
    "name": "XLR8",
    "category": "Ben 10",
    "icon": "/charms/XLR8.svg",
    "tags": [
      "XLR8",
      "Kineceleran",
      "speed",
      "Ben 10"
    ],
    "width": 91,
    "height": 127,
    "cordDrawn": false
  },
  {
    "id": "diamondhead",
    "name": "Diamondhead",
    "category": "Ben 10",
    "icon": "/charms/Diamondhead.svg",
    "tags": [
      "Diamondhead",
      "Petrosapien",
      "crystal",
      "Ben 10"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "cannonbolt",
    "name": "Cannonbolt",
    "category": "Ben 10",
    "icon": "/charms/Cannonbolt.svg",
    "tags": [
      "Cannonbolt",
      "Arburian",
      "armour",
      "Ben 10"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "upgrade",
    "name": "Upgrade",
    "category": "Ben 10",
    "icon": "/charms/Upgrade.svg",
    "tags": [
      "Upgrade",
      "Mechamorph",
      "technology",
      "Ben 10"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "wildmutt",
    "name": "Wildmutt",
    "category": "Ben 10",
    "icon": "/charms/Wildmutt.svg",
    "tags": [
      "Wildmutt",
      "Vulpimancer",
      "beast",
      "Ben 10"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "omnitrix",
    "name": "Omnitrix",
    "category": "Ben 10",
    "icon": "/charms/Omnitrix.svg",
    "tags": [
      "Omnitrix",
      "watch",
      "hourglass",
      "Ben 10"
    ],
    "width": 92,
    "height": 129,
    "cordDrawn": false
  },
  {
    "id": "pikachu",
    "name": "Pikachu",
    "category": "Pokémon",
    "icon": "/charms/Pikachu.svg",
    "tags": [
      "Pikachu",
      "Electric",
      "Kanto",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "charmander",
    "name": "Charmander",
    "category": "Pokémon",
    "icon": "/charms/Charmander.svg",
    "tags": [
      "Charmander",
      "Fire",
      "starter",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "squirtle",
    "name": "Squirtle",
    "category": "Pokémon",
    "icon": "/charms/Squirtle.svg",
    "tags": [
      "Squirtle",
      "Water",
      "starter",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "bulbasaur",
    "name": "Bulbasaur",
    "category": "Pokémon",
    "icon": "/charms/Bulbasaur.svg",
    "tags": [
      "Bulbasaur",
      "Grass",
      "starter",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "charizard",
    "name": "Charizard",
    "category": "Pokémon",
    "icon": "/charms/Charizard.svg",
    "tags": [
      "Charizard",
      "Fire",
      "dragon",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "dragonair",
    "name": "Dragonair",
    "category": "Pokémon",
    "icon": "/charms/Dragonair.svg",
    "tags": [
      "Dragonair",
      "Dragon",
      "water",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "mewtwo",
    "name": "Mewtwo",
    "category": "Pokémon",
    "icon": "/charms/Mewtwo.svg",
    "tags": [
      "Mewtwo",
      "Psychic",
      "legendary",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "umbreon",
    "name": "Umbreon",
    "category": "Pokémon",
    "icon": "/charms/Umbreon.svg",
    "tags": [
      "Umbreon",
      "Dark",
      "Eevee",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "ashAndPikachu",
    "name": "Ash and Pikachu",
    "category": "Pokémon",
    "icon": "/charms/Ash and Pikachu.svg",
    "tags": [
      "Ash",
      "Pikachu",
      "trainer",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "pokeBall",
    "name": "Poké Ball",
    "category": "Pokémon",
    "icon": "/charms/Poke Ball.svg",
    "tags": [
      "Poké Ball",
      "trainer",
      "catch",
      "Pokémon"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "airJordan1Chicago",
    "name": "Air Jordan 1 Chicago",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 1 Chicago.svg",
    "tags": [
      "Jordan 1",
      "Chicago",
      "sneaker",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan1Bred",
    "name": "Air Jordan 1 Bred Patent",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 1 Bred Patent.svg",
    "tags": [
      "Jordan 1",
      "Bred",
      "patent",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan4FireRed",
    "name": "Air Jordan 4 Fire Red",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 4 Fire Red.svg",
    "tags": [
      "Jordan 4",
      "Fire Red",
      "sneaker",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan11Concord",
    "name": "Air Jordan 11 Concord",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 11 Concord.svg",
    "tags": [
      "Jordan 11",
      "Concord",
      "patent",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan3",
    "name": "Air Jordan 3",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 3.svg",
    "tags": [
      "Jordan 3",
      "elephant print",
      "sneaker",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan6Carmine",
    "name": "Air Jordan 6 Carmine",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 6 Carmine.svg",
    "tags": [
      "Jordan 6",
      "Carmine",
      "sneaker",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "airJordan5",
    "name": "Air Jordan 5",
    "category": "Air Jordan",
    "icon": "/charms/Air Jordan 5.svg",
    "tags": [
      "Jordan 5",
      "shark teeth",
      "sneaker",
      "Air Jordan"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "offWhiteJordan1",
    "name": "Off-White Air Jordan 1",
    "category": "Air Jordan",
    "icon": "/charms/Off-White Air Jordan 1.svg",
    "tags": [
      "Jordan 1",
      "Off-White",
      "zip tie",
      "Air Jordan"
    ],
    "width": 96,
    "height": 134,
    "cordDrawn": false
  },
  {
    "id": "circle",
    "name": "Bead",
    "category": "Classic",
    "icon": "/charms/Bead.svg",
    "tags": [
      "bead",
      "simple",
      "default",
      "violet"
    ],
    "width": 78,
    "height": 109,
    "cordDrawn": false
  },
  {
    "id": "camera",
    "name": "Camera",
    "category": "Classic",
    "icon": "/charms/Camera.svg",
    "tags": [
      "camera",
      "photo",
      "graphite",
      "heavy"
    ],
    "width": 95,
    "height": 133,
    "cordDrawn": false
  },
  {
    "id": "star",
    "name": "Star",
    "category": "Classic",
    "icon": "/charms/Star.svg",
    "tags": [
      "star",
      "gold",
      "light",
      "wish"
    ],
    "width": 88,
    "height": 123,
    "cordDrawn": false
  },
  {
    "id": "heart",
    "name": "Heart",
    "category": "Classic",
    "icon": "/charms/Heart.svg",
    "tags": [
      "heart",
      "red",
      "love"
    ],
    "width": 83,
    "height": 116,
    "cordDrawn": false
  },
  {
    "id": "diamond",
    "name": "Diamond",
    "category": "Classic",
    "icon": "/charms/Diamond.svg",
    "tags": [
      "gem",
      "ice",
      "faceted",
      "blue"
    ],
    "width": 80,
    "height": 112,
    "cordDrawn": false
  },
  {
    "id": "aries",
    "name": "Aries",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Aries.svg",
    "tags": [
      "aries",
      "ram",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 899,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "taurus",
    "name": "Taurus",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Taurus.svg",
    "tags": [
      "taurus",
      "bull",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 638,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "gemini",
    "name": "Gemini",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Gemini.svg",
    "tags": [
      "gemini",
      "twins",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 832,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "cancer",
    "name": "Cancer",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Cancer.svg",
    "tags": [
      "cancer",
      "crab",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 610,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "leo",
    "name": "Leo",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Leo.svg",
    "tags": [
      "leo",
      "lion",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 683,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "virgo",
    "name": "Virgo",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Virgo.svg",
    "tags": [
      "virgo",
      "maiden",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 531,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "libra",
    "name": "Libra",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Libra.svg",
    "tags": [
      "libra",
      "scales",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 520,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "scorpio",
    "name": "Scorpio",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Scorpio.svg",
    "tags": [
      "scorpio",
      "scorpion",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 683,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "sagittarius",
    "name": "Sagittarius",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Sagittarius.svg",
    "tags": [
      "sagittarius",
      "archer",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 683,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "capricorn",
    "name": "Capricorn",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Capricorn.svg",
    "tags": [
      "capricorn",
      "sea goat",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 615,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "aquarius",
    "name": "Aquarius",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Aquarius.svg",
    "tags": [
      "aquarius",
      "water bearer",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 624,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "pisces",
    "name": "Pisces",
    "category": "Zodiac",
    "icon": "/charms/Zodiac Pisces.svg",
    "tags": [
      "pisces",
      "fish",
      "gold pendant",
      "horoscope",
      "zodiac"
    ],
    "width": 714,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "watch-gold",
    "name": "Gold Clock",
    "category": "Watch",
    "icon": "/charms/Watch Gold Clock.svg",
    "tags": [
      "watch",
      "clock",
      "analog",
      "real time",
      "gold",
      "roman numerals"
    ],
    "width": 915,
    "height": 900,
    "cordDrawn": false
  },
  {
    "id": "watch-purple",
    "name": "Purple Clock",
    "category": "Watch",
    "icon": "/charms/Watch Purple Clock.svg",
    "tags": [
      "watch",
      "clock",
      "analog",
      "real time",
      "purple",
      "gears"
    ],
    "width": 910,
    "height": 900,
    "cordDrawn": false
  }
];
