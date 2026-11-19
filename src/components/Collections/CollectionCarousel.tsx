import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, X, Download } from 'lucide-react';
import { CollectionCard, CollectionItem } from './CollectionCard';
import { RealisticHangingCharm } from '../Physics/RealisticHangingCharm';
import { sound } from '../../utils/sound';

interface CollectionCarouselProps {
  onOpenDemo?: () => void;
  onOpenCustomModal?: () => void;
}

export const CollectionCarousel: React.FC<CollectionCarouselProps> = ({
  onOpenDemo,
  onOpenCustomModal,
}) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCollection, setSelectedCollection] = useState<CollectionItem | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const categories = [
    'All',
    'Luck & spirit',
    'Pop culture',
    'Anime & cartoons',
    'Music',
    'Sports & style',
    'Classic',
  ];

  const collectionsData: CollectionItem[] = [
    // COLLECTION 01 - Protection
    {
      id: 'protection',
      number: 'COLLECTION 01',
      category: 'Luck & spirit',
      tag: 'GOOD ENERGY, ALWAYS.',
      title: 'Protection',
      subtitle: 'A little luck. A little protection. A feeling of home.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1E1914] via-[#16120E] to-[#110E0B]',
      charms: [
        { id: 'evil-eye', name: 'Nazar Evil Eye', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'hamsa-hand', name: 'Golden Hamsa Hand', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'lemon-chillies', name: 'Nimbu Mirchi', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 02 - Marvel
    {
      id: 'marvel',
      number: 'COLLECTION 02',
      category: 'Pop culture',
      tag: 'YOUR EVERYDAY SUPERPOWER.',
      title: 'Marvel',
      subtitle: 'For the hero behind the screen.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#221415] via-[#170E0F] to-[#110A0B]',
      charms: [
        { id: 'captain-shield', name: 'Captain America Shield', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'ironman-helmet', name: 'Iron Man Helmet', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'thor-hammer', name: 'Thor Mjölnir', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 03 - DC
    {
      id: 'dc',
      number: 'COLLECTION 03',
      category: 'Pop culture',
      tag: 'A LITTLE MORE LEGENDARY.',
      title: 'DC',
      subtitle: 'Iconic symbols. Extraordinary company.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#16171E] via-[#0E0F14] to-[#0A0B0E]',
      charms: [
        { id: 'batman-emblem', name: 'Bat-Man Emblem', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'superman-shield', name: 'Super-Man Shield', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'wonderwoman-tiara', name: 'Wonder Woman Tiara', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 04 - Spirituality
    {
      id: 'spirituality',
      number: 'COLLECTION 04',
      category: 'Luck & spirit',
      tag: 'ROOTED IN SOMETHING DEEPER.',
      title: 'Spirituality',
      subtitle: 'Vel, Vinayagar, Om, and sacred symbols for every faith.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#241B10] via-[#19130B] to-[#110D07]',
      charms: [
        { id: 'muruga-vel', name: 'Muruga Vel', ropeLength: 85, initialSwing: -6, scale: 0.82 },
        { id: 'vinayaga', name: 'Vinayaga Medallion', ropeLength: 108, initialSwing: 0, scale: 0.88 },
        { id: 'om', name: 'Sacred OM', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 05 - BTS
    {
      id: 'bts',
      number: 'COLLECTION 05',
      category: 'Music',
      tag: 'SEVEN LITTLE REASONS TO SMILE.',
      title: 'BTS',
      subtitle: 'A little purple in your everyday.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1E1228] via-[#150C1C] to-[#0E0813]',
      charms: [
        { id: 'bts-v', name: 'V', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'bts-jungkook', name: 'Jungkook', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'bts-jin', name: 'Jin', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 06 - Football Legends
    {
      id: 'football',
      number: 'COLLECTION 06',
      category: 'Sports & style',
      tag: 'FOR THE LOVE OF THE GAME.',
      title: 'Football Legends',
      subtitle: 'A little piece of match day, always within reach.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#0F1E14] via-[#0A150E] to-[#070E09]',
      charms: [
        { id: 'ronaldo-7', name: 'Ronaldo #7', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'messi-10', name: 'Messi #10', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'neymar-10', name: 'Neymar #10', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 07 - Music Legends
    {
      id: 'music',
      number: 'COLLECTION 07',
      category: 'Music',
      tag: 'TURN THE VOLUME UP.',
      title: 'Music Legends',
      subtitle: 'A little music for every moment on your desktop.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1C1226] via-[#130C1A] to-[#0D0812]',
      charms: [
        { id: 'billie-eilish', name: 'Billie Eilish', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'xxxtentacion', name: 'XXXTentacion', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'michael-jackson', name: 'Michael Jackson', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 08 - Friends
    {
      id: 'friends',
      number: 'COLLECTION 08',
      category: 'Pop culture',
      tag: "I'LL BE THERE FOR YOU.",
      title: 'Friends',
      subtitle: 'The one with your favourite everyday keepsakes.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#22140E] via-[#170E09] to-[#0F0906]',
      charms: [
        { id: 'rachel-green', name: 'Rachel Green', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'monica-geller', name: 'Monica Geller', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'ross-geller', name: 'Ross Geller', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 09 - Breaking Bad
    {
      id: 'breaking-bad',
      number: 'COLLECTION 09',
      category: 'Pop culture',
      tag: 'TREAD LIGHTLY.',
      title: 'Breaking Bad',
      subtitle: 'A little danger. A lot of story.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#121E14] via-[#0C150E] to-[#080E09]',
      charms: [
        { id: 'walter-white', name: 'Walter White', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'jesse-pinkman', name: 'Jesse Pinkman', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'saul-goodman', name: 'Saul Goodman', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 10 - Stranger Things
    {
      id: 'stranger-things',
      number: 'COLLECTION 10',
      category: 'Pop culture',
      tag: 'A LITTLE UPSIDE DOWN.',
      title: 'Stranger Things',
      subtitle: 'For late-night mysteries and the bravest of friends.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#241014] via-[#190B0E] to-[#100709]',
      charms: [
        { id: 'eleven', name: 'Eleven', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'mike-wheeler', name: 'Mike Wheeler', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'dustin-henderson', name: 'Dustin Henderson', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 11 - One Piece
    {
      id: 'one-piece',
      number: 'COLLECTION 11',
      category: 'Anime & cartoons',
      tag: 'SET SAIL.',
      title: 'One Piece',
      subtitle: 'Luffy and the Straw Hat crew, ready for the Grand Line.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#241210] via-[#190C0B] to-[#100807]',
      charms: [
        { id: 'luffy', name: 'Monkey D. Luffy', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'zoro', name: 'Roronoa Zoro', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'nami', name: 'Nami', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 12 - Harry Potter
    {
      id: 'harry-potter',
      number: 'COLLECTION 12',
      category: 'Pop culture',
      tag: 'MISCHIEF MANAGED.',
      title: 'Harry Potter',
      subtitle: 'The boy who lived, his friends, and magic on your desk.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1C1A10] via-[#14120B] to-[#0D0C07]',
      charms: [
        { id: 'harry-potter', name: 'Harry Potter', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'hermione-granger', name: 'Hermione Granger', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'ron-weasley', name: 'Ron Weasley', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 13 - Ben 10
    {
      id: 'ben-10',
      number: 'COLLECTION 13',
      category: 'Anime & cartoons',
      tag: "IT'S HERO TIME.",
      title: 'Ben 10',
      subtitle: 'Ben, the Omnitrix and the aliens inside it.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#0F1E12] via-[#0A150C] to-[#070E08]',
      charms: [
        { id: 'ben-tennyson', name: 'Ben Tennyson', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'four-arms', name: 'Four Arms', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'heatblast', name: 'Heatblast', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 14 - Attack on Titan (User Image 2)
    {
      id: 'attack-on-titan',
      number: 'COLLECTION 14',
      category: 'Anime & cartoons',
      tag: 'DEDICATE YOUR HEART.',
      title: 'Attack on Titan',
      subtitle: 'Eren, Mikasa, Levi and the Survey Corps.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1E1610] via-[#140E0A] to-[#0D0A07]',
      charms: [
        { id: 'eren-yeager', name: 'Eren Yeager', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'mikasa-ackerman', name: 'Mikasa Ackerman', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'levi-ackerman', name: 'Levi Ackerman', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 15 - Naruto (User Image 2)
    {
      id: 'naruto',
      number: 'COLLECTION 15',
      category: 'Anime & cartoons',
      tag: 'BELIEVE IT.',
      title: 'Naruto',
      subtitle: 'Naruto, Sasuke, Kakashi, and the ninja way.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1E150F] via-[#140E0A] to-[#0D0906]',
      charms: [
        { id: 'naruto-uzumaki', name: 'Naruto Uzumaki', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'sasuke-uchiha', name: 'Sasuke Uchiha', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'kakashi-hatake', name: 'Kakashi Hatake', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 16 - Game of Thrones (User Image 2)
    {
      id: 'game-of-thrones',
      number: 'COLLECTION 16',
      category: 'Pop culture',
      tag: 'WINTER IS COMING.',
      title: 'Game of Thrones',
      subtitle: 'Jon Snow, Daenerys Targaryen, and Tyrion Lannister.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#141820] via-[#0E1117] to-[#0A0C10]',
      charms: [
        { id: 'jon-snow', name: 'Jon Snow', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'daenerys-targaryen', name: 'Daenerys Targaryen', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'tyrion-lannister', name: 'Tyrion Lannister', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 19 - Classic (User Image 1)
    {
      id: 'classic',
      number: 'COLLECTION 19',
      category: 'Classic',
      tag: 'SIMPLE, ALWAYS.',
      title: 'Classic',
      subtitle: 'Timeless baubles, stars, and rose quartz.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1C1814] via-[#14110E] to-[#0E0C0A]',
      charms: [
        { id: 'classic-bead', name: 'Classic Bead', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'classic-star', name: 'Classic Star', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'classic-heart', name: 'Rose Quartz Heart', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 20 - Luck & Fortune (User Image 1)
    {
      id: 'luck-fortune',
      number: 'COLLECTION 20',
      category: 'Luck & spirit',
      tag: 'A LITTLE GOOD FORTUNE.',
      title: 'Luck & Fortune',
      subtitle: 'Daruma dolls, Maneki-neko, and Chinese knots.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#221412] via-[#170E0D] to-[#0F0A09]',
      charms: [
        { id: 'panchang-jie', name: 'Pánchángjié Knot', ropeLength: 102, initialSwing: -6, scale: 0.86 },
        { id: 'daruma', name: 'Daruma Doll', ropeLength: 114, initialSwing: 0, scale: 0.88 },
        { id: 'maneki-neko', name: 'Maneki-neko', ropeLength: 102, initialSwing: 6, scale: 0.88 },
      ],
    },
    // COLLECTION 21 - Ritual & Home (User Image 1)
    {
      id: 'ritual-home',
      number: 'COLLECTION 21',
      category: 'Luck & spirit',
      tag: 'FROM HOMES EVERYWHERE.',
      title: 'Ritual & Home',
      subtitle: 'Sacred temple bells, brass forms, and sanctuary.',
      availableOn: 'AVAILABLE ON BOTH',
      bgGradient: 'bg-gradient-to-b from-[#1E1710] via-[#15100B] to-[#0D0A07]',
      charms: [
        { id: 'ghanta', name: 'Ghanta Temple Bell', ropeLength: 102, initialSwing: -6, scale: 0.88 },
        { id: 'himmeli', name: 'Himmeli Mobile', ropeLength: 114, initialSwing: 6, scale: 0.88 },
      ],
    },
  ];

  const filteredCollections =
    activeCategory === 'All'
      ? collectionsData
      : collectionsData.filter(
          (c) =>
            c.category.toLowerCase().includes(activeCategory.toLowerCase()) ||
            activeCategory.toLowerCase().includes(c.category.toLowerCase())
        );

  const [isHovered, setIsHovered] = useState(false);
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  // Auto-scroll one-by-one like product showcase
  useEffect(() => {
    // If user is hovering over carousel, exploring modal, or manually dragging/touching, pause auto-slide
    if (isHovered || isUserInteracting || selectedCollection) return;

    const interval = setInterval(() => {
      if (!scrollContainerRef.current) return;
      const container = scrollContainerRef.current;
      const cards = container.children;
      if (!cards || cards.length === 0) return;

      const firstCard = cards[0] as HTMLElement;
      const cardWidth = firstCard ? firstCard.offsetWidth : 360;
      const step = cardWidth + 24; // 24px is gap-6

      const maxScroll = container.scrollWidth - container.clientWidth;
      if (container.scrollLeft >= maxScroll - 20) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
        setCurrentIndex(0);
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3800);

    return () => clearInterval(interval);
  }, [isHovered, isUserInteracting, selectedCollection, filteredCollections.length]);

  // Synchronize currentIndex with real scroll position
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const firstCard = container.children[0] as HTMLElement;
    if (!firstCard) return;
    const step = firstCard.offsetWidth + 24;
    const idx = Math.round(container.scrollLeft / step);
    setCurrentIndex(Math.min(filteredCollections.length - 1, Math.max(0, idx)));
  };

  const handlePrev = () => {
    sound.playClick();
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const firstCard = container.children[0] as HTMLElement;
      const step = (firstCard ? firstCard.offsetWidth : 360) + 24;
      if (container.scrollLeft <= 20) {
        container.scrollTo({ left: container.scrollWidth, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  };

  const handleNext = () => {
    sound.playClick();
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const firstCard = container.children[0] as HTMLElement;
      const step = (firstCard ? firstCard.offsetWidth : 360) + 24;
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (container.scrollLeft >= maxScroll - 20) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    }
  };

  return (
    <section id="collections" className="relative py-16 sm:py-24 lg:py-32 bg-[#F9FAF6] border-b border-neutral-200 overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-[2px] bg-[#90B800]" />
            <span className="text-xs sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#6B8A00]">
              FIND YOUR LITTLE OBSESSION.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end justify-between">
            <div className="lg:col-span-7">
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-900 leading-tight">
                A charm for <br />
                every personality<span className="text-[#90B800]">.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
              <p className="text-xs sm:text-base text-neutral-600 max-w-xs leading-relaxed">
                Some carry luck. Some carry stories. <br />
                Find the ones that feel like you.
              </p>

              <div className="flex items-center gap-4">
                <button
                  onClick={handlePrev}
                  aria-label="Previous Collection"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-neutral-300 hover:border-[#90B800] text-neutral-800 hover:text-[#90B800] shadow-sm flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  onClick={handleNext}
                  aria-label="Next Collection"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-neutral-300 hover:border-[#90B800] text-neutral-800 hover:text-[#90B800] shadow-sm flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <ArrowRight size={18} />
                </button>

                <div className="text-xs font-mono text-neutral-500 tracking-wider pl-2">
                  <span className="text-neutral-900 font-semibold">
                    {String(currentIndex + 1).padStart(2, '0')}
                  </span>{' '}
                  / {String(filteredCollections.length).padStart(2, '0')}
                </div>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 pt-2 scrollbar-none">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    sound.playClick();
                    setActiveCategory(cat);
                    setCurrentIndex(0);
                    if (scrollContainerRef.current) {
                      scrollContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#90B800] text-white shadow-[0_4px_15px_rgba(144,184,0,0.35)]'
                      : 'bg-white text-neutral-700 hover:text-neutral-900 border border-neutral-200 hover:border-[#90B800]/50 shadow-sm'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Horizontal Carousel Cards with Auto-Play & Complete 3-Card Fit */}
        <div className="relative group/carousel">
          {/* Floating Left Arrow (Desktop / Tablet) */}
          <button
            onClick={handlePrev}
            aria-label="Previous Collection"
            className="hidden sm:flex absolute -left-4 lg:-left-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-neutral-800 hover:text-black hover:border-[#90B800] border border-neutral-300 shadow-xl items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md opacity-0 group-hover/carousel:opacity-100"
          >
            <ArrowLeft size={18} />
          </button>

          {/* Floating Right Arrow (Desktop / Tablet) */}
          <button
            onClick={handleNext}
            aria-label="Next Collection"
            className="hidden sm:flex absolute -right-4 lg:-right-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-neutral-800 hover:text-black hover:border-[#90B800] border border-neutral-300 shadow-xl items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md opacity-0 group-hover/carousel:opacity-100"
          >
            <ArrowRight size={18} />
          </button>

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={() => setIsUserInteracting(true)}
            onTouchEnd={() => {
              setTimeout(() => setIsUserInteracting(false), 2000);
            }}
            className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto pt-6 sm:pt-8 pb-6 sm:pb-8 scrollbar-none snap-x snap-mandatory scroll-smooth px-1"
          >
            {filteredCollections.map((col) => (
              <div
                key={col.id}
                className="snap-start shrink-0 flex flex-col w-[84vw] max-w-[340px] sm:w-[340px] md:w-[360px] lg:w-[calc((100%-3rem)/3)]"
              >
                <CollectionCard
                  collection={col}
                  onExplore={(item) => setSelectedCollection(item)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Progress Dots & Auto-Play Indicator */}
        <div className="flex flex-col items-center justify-center gap-2.5 pt-2">
          <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-full py-1">
            {filteredCollections.map((col, idx) => (
              <button
                key={col.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  if (scrollContainerRef.current) {
                    const firstCard = scrollContainerRef.current.children[0] as HTMLElement;
                    const step = (firstCard ? firstCard.offsetWidth : 360) + 24;
                    scrollContainerRef.current.scrollTo({ left: idx * step, behavior: 'smooth' });
                    setCurrentIndex(idx);
                  }
                }}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  currentIndex === idx
                    ? 'w-8 bg-[#90B800] shadow-sm shadow-[#90B800]/40'
                    : 'w-2 bg-neutral-300 hover:bg-neutral-400'
                }`}
                aria-label={`Go to collection ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#90B800] animate-pulse" />
            <span>Auto-advancing collections • Hover or swipe to pause</span>
          </div>
        </div>

      </div>

      {/* Collection Explore Modal */}
      {selectedCollection && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
          <div className="bg-white border border-neutral-200 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => {
                sound.playClick();
                setSelectedCollection(null);
              }}
              className="absolute top-6 right-6 w-9 h-9 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 flex items-center justify-center border border-neutral-200 transition-colors"
            >
              <X size={18} />
            </button>

            <div>
              <span className="text-[11px] font-mono tracking-widest text-[#6B8A00] font-bold uppercase">
                {selectedCollection.number} • {selectedCollection.tag}
              </span>
              <h3 className="text-3xl font-extrabold text-neutral-900 mt-1">
                {selectedCollection.title} Collection
              </h3>
              <p className="text-sm text-neutral-600 mt-2">
                {selectedCollection.subtitle}
              </p>
            </div>

            {/* Individual Real Hanging Charms on Ropes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {selectedCollection.charms.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#F9FAF6] border border-neutral-200 p-4 flex flex-col items-center text-center space-y-3"
                >
                  <div className="h-44 w-full relative">
                    <RealisticHangingCharm
                      charmId={c.id}
                      ropeLength={80}
                      ropeStyle={c.ropeStyle || 'thread'}
                      ropeWidth={1.2}
                      scale={0.95}
                    />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-neutral-900">{c.name}</h5>
                    <span className="text-[10px] text-[#6B8A00] font-semibold capitalize">
                      {c.ropeStyle || 'Twisted Gold'} Rope
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-neutral-500">
                Included with Hangify Desktop App
              </span>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedCollection(null);
                    if (onOpenDemo) onOpenDemo();
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#90B800] hover:bg-[#7D9E00] text-white font-semibold text-xs flex items-center gap-2 shadow-md transition-all"
                >
                  <Download size={14} />
                  <span>Try on Screen</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
