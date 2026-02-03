// FlashcardDeck.tsx
import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  PanInfo,
  animate,
} from 'framer-motion';
import { Flashcard } from './Flashcard';
import { useFlashcardStore } from './store';
import { useFlashcards } from './useFlashcards';
import { ChevronUp, ChevronDown } from 'lucide-react';

const SWIPE_THRESHOLD = 50;
const VELOCITY_THRESHOLD = 500;

export const FlashcardDeck: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const { cards, currentIndex, getAudioElement } = useFlashcards();
  const { nextCard, prevCard, direction, isLoading } = useFlashcardStore();

  // Transform for visual feedback
  const opacity = useTransform(y, [-200, 0, 200], [0.5, 1, 0.5]);
  const scale = useTransform(y, [-200, 0, 200], [0.9, 1, 0.9]);
  const rotateX = useTransform(y, [-200, 0, 200], [10, 0, -10]);

  const handleDragEnd = (event: any, info: PanInfo) => {
    const { offset, velocity } = info;

    // Check if should swipe (distance OR velocity)
    const shouldSwipeUp =
      offset.y < -SWIPE_THRESHOLD || velocity.y < -VELOCITY_THRESHOLD;
    const shouldSwipeDown =
      offset.y > SWIPE_THRESHOLD || velocity.y > VELOCITY_THRESHOLD;

    if (shouldSwipeUp && currentIndex < cards.length - 1) {
      // Swipe Up = Next
      animate(y, -window.innerHeight, {
        duration: 0.25,
        ease: [0.25, 0.46, 0.45, 0.94],
        onComplete: () => {
          y.set(0);
          nextCard();
        },
      });
    } else if (shouldSwipeDown && currentIndex > 0) {
      // Swipe Down = Previous
      animate(y, window.innerHeight, {
        duration: 0.25,
        ease: [0.25, 0.46, 0.45, 0.94],
        onComplete: () => {
          y.set(0);
          prevCard();
        },
      });
    } else {
      // Snap back to center
      animate(y, 0, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-900 text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-900 text-white">
        <p>No cards available</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];
  const audioElement = getAudioElement(currentCard.id);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black">
      {/* Progress Indicator */}
      <div className="absolute top-0 left-0 right-0 z-50 flex gap-1 p-2">
        {cards.map((_, idx) => (
          <div
            key={idx}
            className={`h-1 flex-1 rounded-full transition-colors ${
              idx === currentIndex
                ? 'bg-white'
                : idx < currentIndex
                ? 'bg-white/50'
                : 'bg-white/20'
            }`}
          />
        ))}
      </div>

      {/* Card Container */}
      <motion.div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
        style={{ y, opacity, scale, rotateX }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
        whileTap={{ cursor: 'grabbing' }}
      >
        <Flashcard
          card={currentCard}
          isActive={true}
          audioElement={audioElement}
        />
      </motion.div>

      {/* Navigation Hints */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-40 pointer-events-none">
        {currentIndex > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 0.5, x: 0 }}
            className="text-white flex flex-col items-center"
          >
            <ChevronUp className="w-6 h-6" />
            <span className="text-xs">Prev</span>
          </motion.div>
        )}
        {currentIndex < cards.length - 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 0.5, x: 0 }}
            className="text-white flex flex-col items-center"
          >
            <ChevronDown className="w-6 h-6" />
            <span className="text-xs">Next</span>
          </motion.div>
        )}
      </div>

      {/* Card Counter */}
      <div className="absolute bottom-4 left-4 z-40 text-white/60 text-sm font-mono">
        {currentIndex + 1} / {cards.length}
      </div>
    </div>
  );
};
