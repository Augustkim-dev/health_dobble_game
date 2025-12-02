'use client';

import React, { useState, useEffect, useCallback } from 'react';

// 보건교육 관련 심볼 (13개 - n=3 도블 구조)
const SYMBOLS = [
  { id: 0, emoji: '❤️', name: '심장' },
  { id: 1, emoji: '💊', name: '약' },
  { id: 2, emoji: '💉', name: '주사기' },
  { id: 3, emoji: '🧼', name: '손씻기' },
  { id: 4, emoji: '😷', name: '마스크' },
  { id: 5, emoji: '🍎', name: '사과' },
  { id: 6, emoji: '💧', name: '물' },
  { id: 7, emoji: '👟', name: '운동화' },
  { id: 8, emoji: '😴', name: '수면' },
  { id: 9, emoji: '🚭', name: '금연' },
  { id: 10, emoji: '🦷', name: '치아' },
  { id: 11, emoji: '🧠', name: '뇌' },
  { id: 12, emoji: '🏥', name: '병원' },
];

// n=3 유한 사영 평면 기반 도블 카드 생성
const generateDobbleCards = () => {
  const n = 3;
  const cards = [];
  
  // 카드 0: [0, 1, 2, 3]
  cards.push([0, 1, 2, 3]);
  
  // 카드 1-3: [0, 4+i*3, 5+i*3, 6+i*3]
  for (let i = 0; i < n; i++) {
    cards.push([0, 4 + i * n, 5 + i * n, 6 + i * n]);
  }
  
  // 나머지 9장의 카드
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      cards.push([
        1 + i,
        4 + j,
        7 + ((i + j) % n),
        10 + ((i + 2 * j) % n)
      ]);
    }
  }
  
  return cards;
};

// 두 카드의 공통 심볼 찾기
const findCommonSymbol = (card1, card2) => {
  for (const symbolId of card1) {
    if (card2.includes(symbolId)) {
      return symbolId;
    }
  }
  return null;
};

// 심볼 배치 생성 (겹치지 않게, 원 안에)
const generateSymbolPositions = (symbolIds, seed) => {
  const positions = [];
  const minSize = 36;
  const maxSize = 52;
  const padding = 15;
  const containerRadius = 120;
  
  // 시드 기반 간단한 랜덤
  let randomSeed = seed;
  const seededRandom = () => {
    randomSeed = (randomSeed * 9301 + 49297) % 233280;
    return randomSeed / 233280;
  };
  
  for (let i = 0; i < symbolIds.length; i++) {
    let attempts = 0;
    let placed = false;
    
    while (!placed && attempts < 100) {
      const size = minSize + seededRandom() * (maxSize - minSize);
      const angle = seededRandom() * 2 * Math.PI;
      const maxRadius = containerRadius - size / 2 - padding;
      const radius = seededRandom() * maxRadius * 0.85;
      
      const x = containerRadius + radius * Math.cos(angle);
      const y = containerRadius + radius * Math.sin(angle);
      
      // 다른 심볼과 겹치는지 확인
      let overlapping = false;
      for (const pos of positions) {
        const dx = x - pos.x;
        const dy = y - pos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = (size + pos.size) / 2 + 5;
        
        if (distance < minDistance) {
          overlapping = true;
          break;
        }
      }
      
      if (!overlapping) {
        positions.push({
          symbolId: symbolIds[i],
          x,
          y,
          size,
          rotation: seededRandom() * 30 - 15
        });
        placed = true;
      }
      
      attempts++;
    }
    
    // 배치 실패 시 강제 배치
    if (!placed) {
      const angle = (i / symbolIds.length) * 2 * Math.PI;
      const radius = containerRadius * 0.5;
      positions.push({
        symbolId: symbolIds[i],
        x: containerRadius + radius * Math.cos(angle),
        y: containerRadius + radius * Math.sin(angle),
        size: 40,
        rotation: 0
      });
    }
  }
  
  return positions;
};

// 폭죽 파티클 컴포넌트
const Confetti = ({ active }) => {
  const [particles, setParticles] = useState([]);
  
  useEffect(() => {
    if (active) {
      const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#ff0088'];
      const newParticles = [];
      
      for (let i = 0; i < 150; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: -10 - Math.random() * 20,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 6 + Math.random() * 8,
          speedX: (Math.random() - 0.5) * 3,
          speedY: 2 + Math.random() * 3,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 10
        });
      }
      
      setParticles(newParticles);
    }
  }, [active]);
  
  useEffect(() => {
    if (particles.length === 0) return;
    
    const interval = setInterval(() => {
      setParticles(prev => 
        prev
          .map(p => ({
            ...p,
            x: p.x + p.speedX,
            y: p.y + p.speedY,
            rotation: p.rotation + p.rotationSpeed,
            speedY: p.speedY + 0.1
          }))
          .filter(p => p.y < 120)
      );
    }, 50);
    
    return () => clearInterval(interval);
  }, [particles.length]);
  
  if (!active && particles.length === 0) return null;
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            transform: `rotate(${p.rotation}deg)`,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%'
          }}
        />
      ))}
    </div>
  );
};

// 카드 컴포넌트
const Card = ({ symbolIds, seed, onSymbolClick, disabled }) => {
  const positions = generateSymbolPositions(symbolIds, seed);
  
  return (
    <div className="relative w-60 h-60 rounded-full bg-white border-4 border-blue-400 shadow-xl flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        {positions.map((pos, index) => {
          const symbol = SYMBOLS[pos.symbolId];
          return (
            <button
              key={index}
              onClick={() => !disabled && onSymbolClick(pos.symbolId)}
              disabled={disabled}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-125 transition-transform duration-150 focus:outline-none disabled:cursor-default"
              style={{
                left: pos.x,
                top: pos.y,
                fontSize: pos.size,
                transform: `translate(-50%, -50%) rotate(${pos.rotation}deg)`,
              }}
              title={symbol.name}
            >
              {symbol.emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 메인 게임 컴포넌트
export default function HealthDobble() {
  const [cards] = useState(() => generateDobbleCards());
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [currentPair, setCurrentPair] = useState({ card1: 0, card2: 1 });
  const [usedPairs, setUsedPairs] = useState([]);
  const [message, setMessage] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [seeds, setSeeds] = useState({ seed1: Date.now(), seed2: Date.now() + 1000 });
  const [isCorrect, setIsCorrect] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const totalRounds = 15;
  
  // 클라이언트 마운트 확인
  useEffect(() => {
    setMounted(true);
    setSeeds({ seed1: Date.now(), seed2: Date.now() + 1000 });
  }, []);
  
  // 타이머
  useEffect(() => {
    if (gameOver || !mounted) return;
    
    const timer = setInterval(() => {
      setTime(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameOver, mounted]);
  
  // 새로운 카드 쌍 선택
  const selectNewPair = useCallback(() => {
    const allPairs = [];
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        const pairKey = `${i}-${j}`;
        if (!usedPairs.includes(pairKey)) {
          allPairs.push({ card1: i, card2: j, key: pairKey });
        }
      }
    }
    
    if (allPairs.length === 0) {
      setGameOver(true);
      setShowConfetti(true);
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * allPairs.length);
    return allPairs[randomIndex];
  }, [cards.length, usedPairs]);
  
  // 심볼 클릭 처리
  const handleSymbolClick = (symbolId) => {
    if (gameOver || isCorrect) return;
    
    const commonSymbol = findCommonSymbol(
      cards[currentPair.card1],
      cards[currentPair.card2]
    );
    
    if (symbolId === commonSymbol) {
      const symbol = SYMBOLS[symbolId];
      setMessage(`🎉 정답! "${symbol.name}" ${symbol.emoji} 입니다!`);
      setScore(prev => prev + 1);
      setIsCorrect(true);
      
      setTimeout(() => {
        if (round >= totalRounds) {
          setGameOver(true);
          setShowConfetti(true);
        } else {
          const newPair = selectNewPair();
          if (newPair) {
            setUsedPairs(prev => [...prev, newPair.key]);
            setCurrentPair({ card1: newPair.card1, card2: newPair.card2 });
            setSeeds({ seed1: Date.now(), seed2: Date.now() + Math.random() * 10000 });
            setRound(prev => prev + 1);
            setMessage('');
            setIsCorrect(false);
          }
        }
      }, 1500);
    } else {
      const symbol = SYMBOLS[symbolId];
      setMessage(`❌ "${symbol.name}"은(는) 오답입니다. 다시 찾아보세요!`);
    }
  };
  
  // 게임 재시작
  const restartGame = () => {
    setRound(1);
    setScore(0);
    setTime(0);
    setGameOver(false);
    setUsedPairs([]);
    setMessage('');
    setShowConfetti(false);
    setIsCorrect(false);
    
    const initialPair = { card1: 0, card2: 1, key: '0-1' };
    setCurrentPair({ card1: initialPair.card1, card2: initialPair.card2 });
    setUsedPairs([initialPair.key]);
    setSeeds({ seed1: Date.now(), seed2: Date.now() + 1000 });
  };
  
  // 초기 설정
  useEffect(() => {
    setUsedPairs(['0-1']);
  }, []);
  
  // 시간 포맷
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // 서버/클라이언트 불일치 방지
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-100 via-blue-100 to-purple-100 flex items-center justify-center">
        <div className="text-2xl text-gray-600">로딩 중...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 via-blue-100 to-purple-100 py-6 px-4">
      <Confetti active={showConfetti} />
      
      <div className="max-w-2xl mx-auto">
        {/* 제목 */}
        <h1 className="text-3xl font-bold text-center text-green-600 mb-2">
          🏥 보건교육 도블 🏥
        </h1>
        
        {/* 라운드 & 시간 */}
        <div className="flex flex-wrap justify-center gap-4 mb-4 text-lg">
          <div className="bg-white px-4 py-2 rounded-full shadow-md">
            <span className="font-semibold text-blue-600">라운드:</span> {round} / {totalRounds}
          </div>
          <div className="bg-white px-4 py-2 rounded-full shadow-md">
            <span className="font-semibold text-purple-600">시간:</span> {formatTime(time)}
          </div>
          <div className="bg-white px-4 py-2 rounded-full shadow-md">
            <span className="font-semibold text-green-600">점수:</span> {score}
          </div>
        </div>
        
        {!gameOver ? (
          <>
            {/* 게임 설명 */}
            <p className="text-center text-gray-600 mb-4">
              두 카드에서 같은 심볼을 찾아 클릭하세요! 🔍
            </p>
            
            {/* 카드 영역 */}
            <div className="flex flex-wrap justify-center gap-6 mb-4">
              <Card
                symbolIds={cards[currentPair.card1]}
                seed={seeds.seed1}
                onSymbolClick={handleSymbolClick}
                disabled={isCorrect}
              />
              <Card
                symbolIds={cards[currentPair.card2]}
                seed={seeds.seed2}
                onSymbolClick={handleSymbolClick}
                disabled={isCorrect}
              />
            </div>
            
            {/* 메시지 */}
            {message && (
              <div className={`text-center text-xl font-bold mb-4 p-3 rounded-lg ${
                message.includes('정답') 
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-red-100 text-red-600'
              }`}>
                {message}
              </div>
            )}
            
            {/* 재시작 버튼 */}
            <div className="text-center">
              <button
                onClick={restartGame}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-all hover:scale-105"
              >
                🔄 게임 다시 시작하기
              </button>
            </div>
          </>
        ) : (
          /* 게임 종료 화면 */
          <div className="text-center bg-white rounded-2xl shadow-2xl p-8 mx-4">
            <h2 className="text-4xl font-bold text-purple-600 mb-4">
              🎊 게임 종료! 🎊
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="text-6xl">🏆</div>
              <p className="text-2xl font-bold text-gray-700">
                최종 점수
              </p>
              <p className="text-5xl font-bold text-green-500">
                {score} / {totalRounds}
              </p>
              <p className="text-xl text-gray-600">
                소요 시간: {formatTime(time)}
              </p>
              <p className="text-lg text-gray-500">
                {score === totalRounds 
                  ? '🌟 완벽해요! 보건 지식 마스터! 🌟' 
                  : score >= 10 
                    ? '👏 훌륭해요! 조금만 더 연습하면 완벽!' 
                    : '💪 좋아요! 다시 도전해 보세요!'}
              </p>
            </div>
            
            <button
              onClick={restartGame}
              className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white font-bold py-4 px-8 rounded-full text-xl shadow-lg transition-all hover:scale-105"
            >
              🎮 다시 도전
            </button>
          </div>
        )}
        
        {/* 심볼 범례 */}
        <div className="mt-6 bg-white rounded-xl p-4 shadow-md">
          <h3 className="text-center font-bold text-gray-700 mb-2">💡 심볼 안내</h3>
          <div className="flex flex-wrap justify-center gap-2 text-sm">
            {SYMBOLS.map(symbol => (
              <span key={symbol.id} className="bg-gray-100 px-2 py-1 rounded">
                {symbol.emoji} {symbol.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
