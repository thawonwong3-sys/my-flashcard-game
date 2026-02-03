// Flashcard.tsx
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Volume2, VolumeX, Info } from 'lucide-react';
import { Flashcard as FlashcardType } from './types';
import { useFlashcardStore } from './store';

interface FlashcardProps {
  card: FlashcardType;
  isActive: boolean;
  audioElement: HTMLAudioElement | null;
}

export const Flashcard: React.FC<FlashcardProps> = ({
  card,
  isActive,
  audioElement,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [heartAnimation, setHeartAnimation] = useState(false);

  const { likedCards, toggleLike, audioPlaying, setAudioState } =
    useFlashcardStore();
  const isLiked = likedCards.has(card.id);

  // Handle Tap - Play/Pause Audio
  const handleTap = useCallback(() => {
    if (!audioElement) return;

    if (audioPlaying) {
      audioElement.pause();
      setAudioState(false);
    } else {
      audioElement.currentTime = 0;
      audioElement.play().catch((e) => console.error('Audio play failed:', e));
      setAudioState(true, audioElement);
    }
  }, [audioElement, audioPlaying, setAudioState]);

  // Handle Double Tap - Like
  const handleDoubleTap = useCallback(() => {
    toggleLike(card.id);
    setHeartAnimation(true);
    setTimeout(() => setHeartAnimation(false), 1000);
  }, [card.id, toggleLike]);

  // Handle Long Press - Show Details
  const handleLongPress = useCallback(() => {
    setShowDetails(true);
  }, []);

  // Auto-play when card becomes active
  React.useEffect(() => {
    if (isActive && audioElement) {
      audioElement.currentTime = 0;
      audioElement.play().catch((e) => console.log('Autoplay prevented:', e));
      setAudioState(true, audioElement);

      return () => {
        audioElement.pause();
        setAudioState(false);
      };
    }
  }, [isActive, audioElement]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
      </div>

      {/* Content Container */}
      <motion.div
        className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-center"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Category Badge */}
        <motion.span
          className="absolute top-6 right-6 px-3 py-1 text-xs font-medium text-white bg-white/20 backdrop-blur-md rounded-full"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {card.category}
        </motion.span>

        {/* Main Content */}
        <motion.h1
          className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {isFlipped ? card.backContent : card.frontContent}
        </motion.h1>

        {/* Pronunciation */}
        {card.pronunciation && (
          <motion.p
            className="text-purple-200 text-lg mb-2 font-mono"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            /{card.pronunciation}/
          </motion.p>
        )}

        {/* Difficulty Indicator */}
        <div className="flex gap-1 mt-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${
                i <
                (card.difficulty === 'hard'
                  ? 3
                  : card.difficulty === 'medium'
                  ? 2
                  : 1)
                  ? 'bg-yellow-400'
                  : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        {/* Audio Indicator */}
        <motion.div
          className="absolute bottom-6 left-6 flex items-center gap-2 text-white/60"
          animate={{ opacity: audioPlaying ? 1 : 0.6 }}
        >
          {audioPlaying ? (
            <>
              <Volume2 className="w-5 h-5 animate-pulse" />
              <span className="text-xs">Playing...</span>
            </>
          ) : (
            <>
              <VolumeX className="w-5 h-5" />
              <span className="text-xs">Tap to play</span>
            </>
          )}
        </motion.div>
      </motion.div>

      {/* Heart Animation (Double Tap) */}
      <AnimatePresence>
        {heartAnimation && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 2, opacity: 0, y: -100 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <Heart className="w-24 h-24 text-red-500 fill-red-500" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Details Modal (Long Press) */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDetails(false)}
          >
            <motion.div
              className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-white/10"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-bold text-lg">Details</h3>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-white/60 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-left">
                <div>
                  <span className="text-purple-300 text-sm">Example:</span>
                  <p className="text-white mt-1">
                    {card.example || 'No example available'}
                  </p>
                </div>
                <div>
                  <span className="text-purple-300 text-sm">Category:</span>
                  <p className="text-white mt-1 capitalize">{card.category}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Like Button (Persistent) */}
      <motion.button
        className="absolute bottom-6 right-6 p-3 rounded-full bg-white/10 backdrop-blur-md"
        whileTap={{ scale: 0.9 }}
        onClick={() => toggleLike(card.id)}
      >
        <Heart
          className={`w-6 h-6 transition-colors ${
            isLiked ? 'text-red-500 fill-red-500' : 'text-white'
          }`}
        />
      </motion.button>

      {/* Info Hint */}
      <div className="absolute top-6 left-6 text-white/40 text-xs flex items-center gap-1">
        <Info className="w-3 h-3" />
        <span>Long press for details</span>
      </div>
    </div>
  );
};
