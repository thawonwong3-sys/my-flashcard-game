import React, { useState, useEffect } from 'react';
import './App.css';

interface Flashcard {
  id: string;
  lessonId: string;
  cardOrder: number;
  cardType: string;
  title: string;
  textContent: string;
  voiceOver: string;
  imageUrl: string;
  quizJson: string;
  points: number;
}

const CONFIG = {
  apiKey: 'AIzaSyBbgr34NZd3ZAsOyA9p6pTSl0PNErDOaXc',
  sheetId: '1dWNW9aP-IAbe2JT8AlHa1f1qyfyy1DH1lN4GKZglInQ',
  range: 'Sheet1!A2:I',
};

function App() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchStartTime, setTouchStartTime] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [liked, setLiked] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadData = async () => {
      try {
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.sheetId}/values/${CONFIG.range}?key=${CONFIG.apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.values) {
          const parsed: Flashcard[] = data.values.map(
            (row: any, idx: number) => ({
              id: `card-${idx}`,
              lessonId: row[0] || '',
              cardOrder: parseInt(row[1]) || 0,
              cardType: row[2] || 'content',
              title: row[3] || '',
              textContent: row[4] || '',
              voiceOver: row[5] || '',
              imageUrl: row[6] || '',
              quizJson: row[7] || '',
              points: parseInt(row[8]) || 0,
            })
          );
          setCards(parsed);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientY);
    setTouchStartTime(Date.now());
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStart - touchEnd;
    const duration = Date.now() - touchStartTime;

    if (duration > 500 && Math.abs(diff) < 50) {
      setShowDetails(true);
      return;
    }

    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (diff < 0 && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 50) {
      if (e.deltaY > 0 && currentIndex < cards.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (e.deltaY < 0 && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    }
  };

  const toggleLike = () => {
    const currentCard = cards[currentIndex];
    setLiked((prev) => {
      const newLiked = new Set(prev);
      if (newLiked.has(currentCard.id)) {
        newLiked.delete(currentCard.id);
      } else {
        newLiked.add(currentCard.id);
      }
      return newLiked;
    });
  };

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          backgroundColor: '#f9fafb',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            border: '2px solid #e5e7eb',
            borderTopColor: '#374151',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          backgroundColor: '#f9fafb',
          color: '#6b7280',
        }}
      >
        No cards found
      </div>
    );
  }

  const card = cards[currentIndex];
  const isLiked = liked.has(card.id);

  return (
    <div
      style={{
        position: 'relative',
        height: '100vh',
        width: '100%',
        backgroundColor: '#f9fafb',
        overflow: 'hidden',
        touchAction: 'none',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          gap: '4px',
          padding: '8px',
          paddingTop: '48px',
          zIndex: 50,
        }}
      >
        {cards.map((_, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              height: '4px',
              backgroundColor: '#e5e7eb',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                backgroundColor:
                  idx === currentIndex
                    ? '#111827'
                    : idx < currentIndex
                    ? '#9ca3af'
                    : 'transparent',
                transition: 'all 0.3s',
              }}
            />
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        {/* Lesson Badge */}
        <div
          style={{
            position: 'absolute',
            top: '24px',
            right: '16px',
            padding: '6px 12px',
            backgroundColor: 'rgba(255,255,255,0.9)',
            color: '#374151',
            fontSize: '12px',
            fontWeight: 500,
            borderRadius: '9999px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
          }}
        >
          {card.lessonId} • Card {card.cardOrder}
        </div>

        {/* Image Container - ตรงกลางพอดี */}
        {card.imageUrl && (
          <div
            style={{
              marginBottom: '32px',
              width: '100%',
              maxWidth: '400px',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxHeight: '35vh',
                aspectRatio: '4/3',
                borderRadius: '24px',
                overflow: 'hidden',
                backgroundColor: '#e5e7eb',
                boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.15)',
              }}
            >
              <img
                src={card.imageUrl}
                alt={card.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '24px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>
        )}

        {/* Text Content - สีเข้ม อ่านง่าย */}
        <div
          style={{
            textAlign: 'center',
            maxWidth: '500px',
            width: '100%',
          }}
        >
          <h1
            style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '16px',
              lineHeight: '1.3',
            }}
          >
            {card.title}
          </h1>

          <p
            style={{
              fontSize: '20px',
              color: '#374151',
              lineHeight: '1.6',
              fontWeight: 500,
            }}
          >
            {card.textContent}
          </p>
        </div>

        {/* Audio Player */}
        {card.voiceOver && (
          <div
            style={{
              marginTop: '32px',
              width: '100%',
              maxWidth: '400px',
            }}
          >
            <audio
              key={card.id}
              controls
              style={{ width: '100%', height: '48px' }}
            >
              <source src={card.voiceOver} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {/* Card Type Badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '96px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 16px',
            backgroundColor: card.cardType === 'quiz' ? '#dbeafe' : '#ffffff',
            color: card.cardType === 'quiz' ? '#1e40af' : '#374151',
            borderRadius: '9999px',
            fontSize: '14px',
            fontWeight: 500,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
          }}
        >
          {card.cardType === 'quiz' ? '📝 Quiz' : '📖 Content'}
          {card.points > 0 && ` • ${card.points} pts`}
        </div>
      </div>

      {/* Navigation Hints */}
      <div
        style={{
          position: 'absolute',
          right: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          color: '#9ca3af',
        }}
      >
        {currentIndex > 0 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: '12px', marginBottom: '4px' }}>Prev</span>
            <div
              style={{
                width: '24px',
                height: '24px',
                borderTop: '2px solid #9ca3af',
                borderLeft: '2px solid #9ca3af',
                transform: 'rotate(45deg) translateY(4px)',
              }}
            />
          </div>
        )}
        {currentIndex < cards.length - 1 && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: '24px',
                height: '24px',
                borderBottom: '2px solid #9ca3af',
                borderRight: '2px solid #9ca3af',
                transform: 'rotate(45deg) translateY(-4px)',
              }}
            />
            <span style={{ fontSize: '12px', marginTop: '4px' }}>Next</span>
          </div>
        )}
      </div>

      {/* Like Button */}
      <button
        onClick={toggleLike}
        style={{
          position: 'absolute',
          bottom: '24px',
          right: '24px',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'transform 0.1s',
        }}
      >
        <svg
          style={{
            width: '24px',
            height: '24px',
            fill: isLiked ? '#ef4444' : 'none',
            stroke: isLiked ? '#ef4444' : '#9ca3af',
            strokeWidth: 2,
          }}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>

      {/* Counter */}
      <div
        style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          padding: '6px 12px',
          backgroundColor: 'rgba(255,255,255,0.9)',
          borderRadius: '9999px',
          border: '1px solid #e5e7eb',
          fontSize: '14px',
          color: '#6b7280',
          fontFamily: 'monospace',
        }}
      >
        {currentIndex + 1} / {cards.length}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 100,
          }}
          onClick={() => setShowDetails(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '400px',
              width: '100%',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#111827',
                }}
              >
                Details
              </h3>
              <button
                onClick={() => setShowDetails(false)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  fontSize: '18px',
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                <span style={{ color: '#6b7280', fontSize: '14px' }}>
                  Lesson
                </span>
                <span style={{ color: '#111827', fontWeight: 500 }}>
                  {card.lessonId}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingBottom: '8px',
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                <span style={{ color: '#6b7280', fontSize: '14px' }}>Type</span>
                <span style={{ color: '#111827', textTransform: 'capitalize' }}>
                  {card.cardType}
                </span>
              </div>
              {card.points > 0 && (
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span style={{ color: '#6b7280', fontSize: '14px' }}>
                    Points
                  </span>
                  <span style={{ color: '#2563eb', fontWeight: 600 }}>
                    {card.points}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
