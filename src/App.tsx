import { useState, useEffect } from 'react'; // หรือ 'preact/hooks' ถ้าใช้ Preact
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

export function App() {  // เปลี่ยนเป็น named export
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
          const parsed: Flashcard[] = data.values.map((row: any, idx: number) => ({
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
          }));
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

  // แก้ type เป็น any เพื่อหลีกเลี่ยง Type Error
  const handleTouchStart = (e: any) => {
    setTouchStart(e.touches[0].clientY);
    setTouchStartTime(Date.now());
  };

  const handleTouchEnd = (e: any) => {
    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStart - touchEnd;
    const duration = Date.now() - touchStartTime;
    
    if (duration > 500 && Math.abs(diff) < 50) {
      setShowDetails(true);
      return;
    }
    
    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else if (diff < 0 && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      }
    }
  };

  const handleWheel = (e: any) => {
    if (Math.abs(e.deltaY) > 50) {
      if (e.deltaY > 0 && currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else if (e.deltaY < 0 && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      }
    }
  };

  const toggleLike = () => {
    const currentCard = cards[currentIndex];
    if (!currentCard) return;
    setLiked(prev => {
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
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="loading-container">
        No cards found
      </div>
    );
  }

  const card = cards[currentIndex];
  const isLiked = liked.has(card.id);

  return (
    <div 
      className="app-container"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Progress Bar */}
      <div className="progress-bar-container">
        {cards.map((_, idx) => (
          <div key={idx} className="progress-segment">
            <div 
              className={`progress-fill ${idx === currentIndex ? 'active' : idx < currentIndex ? 'completed' : ''}`}
            />
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="content-wrapper">
        
        {/* Lesson Badge */}
        <div className="lesson-badge">
          {card.lessonId} • Card {card.cardOrder}
        </div>

        {/* Image Container */}
        {card.imageUrl && (
          <div className="image-wrapper">
            <div className="image-container">
              <img 
                src={card.imageUrl} 
                alt={card.title}
                className="card-image"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="image-border" />
            </div>
          </div>
        )}

        {/* Text Content */}
        <div className="text-content">
          <h1 className="card-title">{card.title}</h1>
          <p className="card-text">{card.textContent}</p>
        </div>

        {/* Audio Player */}
        {card.voiceOver && (
          <div className="audio-container">
            <audio 
              key={card.id}
              controls 
              className="audio-player"
            >
              <source src={card.voiceOver} type="audio/mpeg" />
            </audio>
          </div>
        )}

        {/* Card Type Badge */}
        <div className={`type-badge ${card.cardType}`}>
          {card.cardType === 'quiz' ? '📝 Quiz' : '📖 Content'}
          {card.points > 0 && ` • ${card.points} pts`}
        </div>
      </div>

      {/* Navigation Hints */}
      <div className="nav-hints">
        {currentIndex > 0 && (
          <div className="nav-hint up">
            <span>Prev</span>
          </div>
        )}
        {currentIndex < cards.length - 1 && (
          <div className="nav-hint down">
            <span>Next</span>
          </div>
        )}
      </div>

      {/* Like Button */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          toggleLike();
        }}
        className={`like-button ${isLiked ? 'liked' : ''}`}
      >
        <svg viewBox="0 0 24 24" fill={isLiked ? '#ef4444' : 'none'} stroke={isLiked ? '#ef4444' : '#9ca3af'} strokeWidth="2">
          <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>

      {/* Counter */}
      <div className="counter">
        {currentIndex + 1} / {cards.length}
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div className="modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Details</h3>
              <button onClick={() => setShowDetails(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span>Lesson</span>
                <span>{card.lessonId}</span>
              </div>
              <div className="detail-row">
                <span>Type</span>
                <span>{card.cardType}</span>
              </div>
              {card.points > 0 && (
                <div className="detail-row">
                  <span>Points</span>
                  <span>{card.points}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}