import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  ItemType, 
  GameObject, 
  HookStatus, 
  GameState, 
  Position 
} from '../types';
import { 
  HOOK_ORIGIN_Y, 
  ROTATION_SPEED, 
  MAX_ANGLE, 
  EXTEND_SPEED, 
  BASE_RETRACT_SPEED, 
  ITEM_CONFIGS,
  LEVEL_DURATION
} from '../constants';
import { MinerChicken } from './MinerChicken';

// --- ASSET RENDERERS ---

const ItemVisual: React.FC<{ type: ItemType, radius: number, className?: string }> = ({ type, radius, className }) => {
  const size = radius * 2;
  
  const renderContent = () => {
    switch(type) {
      case ItemType.GOLD_SMALL:
      case ItemType.GOLD_MEDIUM:
      case ItemType.GOLD_LARGE:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg overflow-visible">
            <defs>
              <radialGradient id="goldGrad" cx="40%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="40%" stopColor="#facc15" />
                <stop offset="100%" stopColor="#b45309" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <path 
              d="M 10 30 Q 50 5 90 30 Q 95 60 80 85 Q 50 95 20 85 Q 5 60 10 30 Z" 
              fill="url(#goldGrad)" 
              stroke="#78350f" 
              strokeWidth="3" 
              filter="url(#glow)"
            />
            {/* Shine */}
            <path d="M 25 30 Q 40 20 60 25" fill="none" stroke="white" strokeWidth="4" opacity="0.7" strokeLinecap="round" />
            <circle cx="75" cy="35" r="4" fill="white" opacity="0.9" />
          </svg>
        );
      
      case ItemType.ROCK_SMALL:
      case ItemType.ROCK_LARGE:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl overflow-visible">
             <defs>
              <radialGradient id="rockGrad" cx="40%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#9ca3af" />
                <stop offset="100%" stopColor="#374151" />
              </radialGradient>
            </defs>
            <path 
              d="M 10 40 L 30 15 L 70 20 L 90 40 L 80 80 L 50 90 L 15 80 Z" 
              fill="url(#rockGrad)" 
              stroke="#111827" 
              strokeWidth="3" 
            />
            {/* Cracks/Texture */}
            <path d="M 30 40 L 50 55 L 40 70" fill="none" stroke="#1f2937" strokeWidth="2" opacity="0.5" />
            <path d="M 70 40 L 60 55" fill="none" stroke="#1f2937" strokeWidth="2" opacity="0.5" />
          </svg>
        );
      
      case ItemType.DIAMOND:
        return (
           <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(96,165,250,0.6)] overflow-visible">
             <path d="M 20 40 L 50 10 L 80 40 L 50 95 Z" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2" />
             <path d="M 20 40 L 80 40" stroke="#bfdbfe" strokeWidth="1" />
             <path d="M 50 10 L 50 95" stroke="#bfdbfe" strokeWidth="1" />
             <path d="M 20 40 L 50 95" stroke="#bfdbfe" strokeWidth="1" />
             <path d="M 80 40 L 50 95" stroke="#bfdbfe" strokeWidth="1" />
             <circle cx="50" cy="35" r="15" fill="white" opacity="0.4" />
           </svg>
        );
      
      case ItemType.MYSTERY_BAG:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md overflow-visible">
            <defs>
              <radialGradient id="bagGrad" cx="30%" cy="30%" r="80%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="100%" stopColor="#991b1b" />
              </radialGradient>
            </defs>
            <path d="M 50 15 Q 75 15 75 35 L 85 80 Q 85 95 50 95 Q 15 95 15 80 L 25 35 Q 25 15 50 15 Z" fill="url(#bagGrad)" stroke="#7f1d1d" strokeWidth="2" />
            {/* Rope tie */}
            <rect x="30" y="30" width="40" height="8" rx="3" fill="#fcd34d" />
            {/* Question Mark */}
            <text x="50" y="75" textAnchor="middle" fill="#fcd34d" fontSize="45" fontWeight="bold" fontFamily="sans-serif">?</text>
          </svg>
        );
        
      default:
        return <div className="w-full h-full bg-gray-500 rounded-full" />;
    }
  };

  return (
    <div className={className} style={{ width: size, height: size }}>
      {renderContent()}
    </div>
  );
};


// --- LOGIC ---

const generateLevel = (level: number, width: number, height: number): GameObject[] => {
  const items: GameObject[] = [];
  const count = 6 + level * 2;
  
  // Safety fallback if height/width are 0 (during init)
  const safeWidth = width || window.innerWidth || 300;
  const safeHeight = height || window.innerHeight || 600;
  
  const doesOverlap = (pos: Position, r: number) => {
    return items.some(i => {
      const dist = Math.hypot(i.position.x - pos.x, i.position.y - pos.y);
      return dist < i.radius + r + 10; 
    });
  };

  for (let i = 0; i < count; i++) {
    let attempts = 0;
    let type = ItemType.ROCK_SMALL;
    const rand = Math.random();
    
    if (rand > 0.92) type = ItemType.DIAMOND;
    else if (rand > 0.75) type = ItemType.GOLD_LARGE;
    else if (rand > 0.55) type = ItemType.GOLD_MEDIUM;
    else if (rand > 0.35) type = ItemType.GOLD_SMALL;
    else if (rand > 0.2) type = ItemType.ROCK_LARGE;
    else if (rand > 0.15) type = ItemType.MYSTERY_BAG;
    
    const config = ITEM_CONFIGS[type];
    
    let pos: Position = { x: 0, y: 0 };
    const margin = 40;
    const minY = HOOK_ORIGIN_Y + 80; // Start well below the hook
    const maxY = safeHeight - 80; // Don't go off bottom
    
    while(attempts < 50) {
      pos = {
        x: Math.random() * (safeWidth - margin * 2) + margin, 
        y: Math.random() * (Math.max(100, maxY - minY)) + minY
      };
      if (!doesOverlap(pos, config.radius)) break;
      attempts++;
    }

    let finalValue = config.value;
    let finalWeight = config.weight;
    if (type === ItemType.MYSTERY_BAG) {
       const bagRoll = Math.random();
       if(bagRoll > 0.8) { finalValue = 800; finalWeight = 1; }
       else if (bagRoll > 0.5) { finalValue = 200; finalWeight = 3; }
       else { finalValue = 10; finalWeight = 10; }
    }

    items.push({
      id: `item-${level}-${i}`,
      type,
      position: pos,
      radius: config.radius,
      value: finalValue,
      weight: finalWeight,
      visible: true,
      rotation: Math.random() * 360
    });
  }
  return items;
};

export const GameEngine: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>();
  
  const hookAngle = useRef(0);
  const hookDirection = useRef(1); 
  const hookLength = useRef(30);
  const hookStatus = useRef(HookStatus.IDLE);
  const caughtItem = useRef<GameObject | null>(null);
  
  const [objects, setObjects] = useState<GameObject[]>([]);
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    targetScore: 650,
    level: 1,
    timeLeft: LEVEL_DURATION,
    isPlaying: false,
    isGameOver: false,
    isLevelClear: false
  });
  
  const [tick, setTick] = useState(0);

  const startLevel = useCallback((levelNum: number, currentScore: number) => {
    const w = containerRef.current?.clientWidth || window.innerWidth;
    const h = containerRef.current?.clientHeight || window.innerHeight;
    
    setObjects(generateLevel(levelNum, w, h));
    setGameState(prev => ({
      ...prev,
      level: levelNum,
      score: currentScore,
      targetScore: Math.floor(650 * Math.pow(1.3, levelNum - 1)),
      timeLeft: LEVEL_DURATION,
      isPlaying: true,
      isGameOver: false,
      isLevelClear: false
    }));
    
    hookAngle.current = 0;
    hookLength.current = 30;
    hookStatus.current = HookStatus.IDLE;
    caughtItem.current = null;
  }, []);

  // Initial start with a slight delay to ensure layout is ready
  useEffect(() => {
    const t = setTimeout(() => {
        startLevel(1, 0);
    }, 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!gameState.isPlaying) return;
    const timer = setInterval(() => {
      setGameState(prev => {
        if (prev.timeLeft <= 1) {
          if (prev.score >= prev.targetScore) {
             return { ...prev, timeLeft: 0, isPlaying: false, isLevelClear: true };
          } else {
             return { ...prev, timeLeft: 0, isPlaying: false, isGameOver: true };
          }
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState.isPlaying, gameState.score, gameState.targetScore]);

  const handleTap = () => {
    if (gameState.isPlaying && hookStatus.current === HookStatus.IDLE) {
      hookStatus.current = HookStatus.EXTENDING;
    }
  };

  const update = useCallback(() => {
    if (!gameState.isPlaying) return;

    if (hookStatus.current === HookStatus.IDLE) {
      hookAngle.current += ROTATION_SPEED * hookDirection.current;
      if (hookAngle.current >= MAX_ANGLE || hookAngle.current <= -MAX_ANGLE) {
        hookDirection.current *= -1;
      }
    } 
    else if (hookStatus.current === HookStatus.EXTENDING) {
      hookLength.current += EXTEND_SPEED;

      const rad = (hookAngle.current * Math.PI) / 180;
      // Use fallback heights if containerRef is somehow not ready, though unusual here
      const containerW = containerRef.current?.clientWidth || window.innerWidth;
      const containerH = containerRef.current?.clientHeight || window.innerHeight;
      const originX = containerW / 2;

      const tipX = originX + Math.sin(rad) * hookLength.current;
      const tipY = HOOK_ORIGIN_Y + Math.cos(rad) * hookLength.current;

      // Check boundaries
      if (
        tipX < 0 || 
        tipX > containerW || 
        tipY > containerH
      ) {
        hookStatus.current = HookStatus.RETRACTING;
      }

      // Collision detection
      const hitItemIndex = objects.findIndex(obj => {
        if (!obj.visible) return false;
        // Check collision against the center point of the item
        const dist = Math.hypot(obj.position.x - tipX, obj.position.y - tipY);
        return dist < obj.radius + 5; 
      });

      if (hitItemIndex !== -1) {
        const item = objects[hitItemIndex];
        caughtItem.current = item;
        hookStatus.current = HookStatus.RETRACTING;
        setObjects(prev => prev.map((o, i) => i === hitItemIndex ? { ...o, visible: false } : o));
      }
    } 
    else if (hookStatus.current === HookStatus.RETRACTING) {
      let speed = BASE_RETRACT_SPEED;
      if (caughtItem.current) {
        // Slower pull for heavy items
        speed = Math.max(2, BASE_RETRACT_SPEED / (caughtItem.current.weight * 0.4));
      }
      
      hookLength.current -= speed;

      if (hookLength.current <= 30) {
        hookLength.current = 30;
        hookStatus.current = HookStatus.IDLE;
        
        if (caughtItem.current) {
           setGameState(prev => ({ ...prev, score: prev.score + (caughtItem.current?.value || 0) }));
           caughtItem.current = null;
        }
      }
    }

    setTick(prev => prev + 1);
    requestRef.current = requestAnimationFrame(update);
  }, [gameState.isPlaying, objects]);

  useEffect(() => {
    if (gameState.isPlaying) {
        requestRef.current = requestAnimationFrame(update);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [update, gameState.isPlaying]);

  const rad = (hookAngle.current * Math.PI) / 180;
  const hookX = Math.sin(rad) * hookLength.current;
  const hookY = Math.cos(rad) * hookLength.current;

  const nextLevel = () => startLevel(gameState.level + 1, gameState.score);
  const restartGame = () => startLevel(1, 0);

  return (
    <div className="relative w-full h-full bg-[#3d2b1f] overflow-hidden font-mono select-none">
      {/* Static Background Texture */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
        style={{backgroundImage: "radial-gradient(circle, #5d4037 1px, transparent 1px)", backgroundSize: "20px 20px"}}>
      </div>
      
      {/* Ground/Sky visual at the top */}
      <div className="absolute top-0 left-0 w-full h-[120px] bg-gradient-to-b from-sky-300 to-sky-100 z-0 border-b-[12px] border-green-600 box-border shadow-lg">
         {/* Clouds */}
         <div className="absolute top-4 left-10 w-20 h-8 bg-white rounded-full opacity-80 blur-[1px]"></div>
         <div className="absolute top-8 right-20 w-24 h-10 bg-white rounded-full opacity-80 blur-[1px]"></div>
      </div>

      {/* Main Gameplay Area */}
      <div 
        ref={containerRef}
        className="absolute top-0 left-0 w-full h-full z-10 cursor-crosshair touch-none"
        onClick={handleTap}
      >
        {/* Rope Line */}
        <svg className="absolute top-[120px] left-1/2 overflow-visible pointer-events-none z-20" style={{ transform: 'translateX(-50%)' }}>
          <line 
            x1="0" 
            y1="0" 
            x2={hookX} 
            y2={hookY} 
            stroke="#374151" 
            strokeWidth="3" 
          />
          {/* Hook Claw */}
          <g transform={`translate(${hookX}, ${hookY}) rotate(${-hookAngle.current})`}>
             <path d="M -10 -5 L 0 10 L 10 -5" fill="none" stroke="#4b5563" strokeWidth="4" strokeLinejoin="round" />
             <circle cx="0" cy="0" r="3" fill="#9ca3af" />
          </g>
        </svg>
        
        {/* Caught Item Moving with Hook */}
        {caughtItem.current && (
           <div 
             className="absolute z-30 transform -translate-x-1/2 -translate-y-1/2"
             style={{
               left: `calc(50% + ${hookX}px)`,
               top: `${HOOK_ORIGIN_Y + hookY}px`
             }}
           >
             <div style={{ transform: `rotate(${caughtItem.current.rotation}deg)` }}>
                <ItemVisual type={caughtItem.current.type} radius={caughtItem.current.radius} />
             </div>
           </div>
        )}

        {/* Objects on ground */}
        {objects.map(obj => (
          <div
            key={obj.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200"
            style={{
              left: obj.position.x,
              top: obj.position.y,
              opacity: obj.visible ? 1 : 0,
              // Ensure items are not clickable directly, the whole area handles clicks
              pointerEvents: 'none'
            }}
          >
             <div style={{ transform: `rotate(${obj.rotation}deg)` }}>
                <ItemVisual type={obj.type} radius={obj.radius} />
             </div>
          </div>
        ))}
      </div>

      {/* Miner Character Layer - OUTSIDE game container to ensure Z-Index dominance */}
      {/* Adjusted top to 35px so the wheel center (approx 65% of height) aligns better with HOOK_ORIGIN_Y (120px) */}
      <div className="absolute top-[35px] left-1/2 transform -translate-x-1/2 z-20">
        <MinerChicken status={hookStatus.current} />
      </div>

      {/* HUD Layer - Organized to clear center stage */}
      <div className="absolute top-0 left-0 w-full z-30 p-2 flex justify-between items-start pointer-events-none select-none">
        
        {/* LEFT SIDE: Level & Target */}
        <div className="flex flex-col gap-2">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg border-2 border-slate-300 p-2 shadow-lg min-w-[70px]">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Level</div>
             <div className="text-xl font-black text-slate-800 leading-none">{gameState.level}</div>
          </div>
          
          <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-white/10 p-2 shadow-lg">
             <div className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider">Target</div>
             <div className="text-lg font-bold text-yellow-100 leading-none">{gameState.targetScore}</div>
          </div>
        </div>

        {/* CENTER IS EMPTY FOR CHICKEN */}

        {/* RIGHT SIDE: Time & Score */}
        <div className="flex flex-col gap-2 items-end">
          <div className={`bg-white/90 backdrop-blur-sm rounded-lg border-2 p-2 shadow-lg min-w-[70px] text-center ${gameState.timeLeft < 10 ? 'border-red-500 animate-pulse' : 'border-slate-300'}`}>
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Time</div>
             <div className={`text-xl font-black leading-none ${gameState.timeLeft < 10 ? 'text-red-600' : 'text-slate-800'}`}>{gameState.timeLeft}</div>
          </div>

          <div className="bg-black/40 backdrop-blur-sm rounded-lg border border-white/10 p-2 shadow-lg text-right">
             <div className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Score</div>
             <div className="text-lg font-bold text-green-100 leading-none">{gameState.score}</div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {gameState.isLevelClear && (
        <div className="absolute inset-0 bg-black/70 z-50 flex flex-col items-center justify-center animate-fade-in backdrop-blur-md">
          <div className="bg-white p-8 rounded-3xl border-b-8 border-yellow-500 shadow-2xl text-center max-w-xs w-full mx-4 transform transition-all">
             <div className="text-5xl mb-2">🎉</div>
             <h2 className="text-3xl font-black text-yellow-600 mb-2 drop-shadow-sm uppercase">Level Clear!</h2>
             <p className="text-gray-500 mb-6 font-bold text-lg">Score: {gameState.score}</p>
             <button 
               onClick={nextLevel}
               className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-black rounded-2xl text-xl shadow-[0_6px_0_rgb(21,128,61)] active:translate-y-2 active:shadow-none transition-all"
             >
               NEXT LEVEL
             </button>
          </div>
        </div>
      )}

      {gameState.isGameOver && (
        <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center animate-fade-in backdrop-blur-md">
          <div className="bg-slate-100 p-8 rounded-3xl border-b-8 border-slate-400 shadow-2xl text-center max-w-xs w-full mx-4">
             <h2 className="text-4xl font-black text-slate-700 mb-2 uppercase">Game Over</h2>
             <p className="text-slate-500 mb-6 font-medium">You needed {gameState.targetScore} points</p>
             <div className="text-6xl mb-8 animate-bounce">🐔</div>
             <button 
               onClick={restartGame}
               className="w-full py-4 bg-yellow-500 hover:bg-yellow-600 text-white font-black rounded-2xl text-xl shadow-[0_6px_0_rgb(161,98,7)] active:translate-y-2 active:shadow-none transition-all"
             >
               TRY AGAIN
             </button>
          </div>
        </div>
      )}
    </div>
  );
};