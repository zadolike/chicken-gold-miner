import React, { useState } from 'react';
import { GameEngine } from './components/GameEngine';

export default function App() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <div className="w-full h-screen bg-amber-100 flex flex-col items-center justify-center p-4 font-mono">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-2xl border-b-8 border-amber-600 flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-yellow-400 rounded-full border-4 border-yellow-600 flex items-center justify-center mb-6 shadow-lg">
             <span className="text-5xl">🐔</span>
          </div>
          <h1 className="text-4xl font-black text-amber-600 mb-2 uppercase tracking-tighter leading-none">
            Chicken<br/><span className="text-stone-700">Gold Miner</span>
          </h1>
          <p className="text-stone-500 mb-8 font-bold">Tap to drop the hook. Catch gold to reach the target!</p>
          
          <button 
            onClick={() => setStarted(true)}
            className="w-full py-4 bg-amber-500 text-white text-2xl font-black rounded-xl shadow-[0_6px_0_rgb(180,83,9)] active:shadow-none active:translate-y-[6px] transition-all hover:bg-amber-400"
          >
            PLAY NOW
          </button>
        </div>
        <div className="mt-8 text-amber-800/50 text-sm font-bold">
          Mobile Optimized • React • Tailwind
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex items-center justify-center bg-black">
      <div className="w-full h-full max-w-md relative bg-stone-900 shadow-2xl overflow-hidden">
        <GameEngine />
      </div>
    </div>
  );
}