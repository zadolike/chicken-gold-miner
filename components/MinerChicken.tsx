import React from 'react';
import { HookStatus } from '../types';

interface MinerChickenProps {
  status: HookStatus;
}

export const MinerChicken: React.FC<MinerChickenProps> = ({ status }) => {
  const isStraining = status === HookStatus.RETRACTING;

  return (
    <div className="relative w-32 h-32 pointer-events-none">
      <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible drop-shadow-2xl">
        {/* Winch Machine Structure */}
        <defs>
          <linearGradient id="metalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b7280" />
            <stop offset="100%" stopColor="#374151" />
          </linearGradient>
          <linearGradient id="chickenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Cart/Machine Base */}
        <path d="M 40 140 L 160 140 L 150 180 L 50 180 Z" fill="url(#metalGrad)" stroke="#1f2937" strokeWidth="3" />
        <circle cx="60" cy="180" r="15" fill="#111827" stroke="#4b5563" strokeWidth="3" />
        <circle cx="140" cy="180" r="15" fill="#111827" stroke="#4b5563" strokeWidth="3" />
        
        {/* The Winch Wheel */}
        <g transform="translate(100, 130)">
          <circle r="25" fill="#d1d5db" stroke="#4b5563" strokeWidth="2" className={isStraining ? "animate-spin" : ""} style={{animationDuration: '1s'}} />
          <rect x="-5" y="-25" width="10" height="50" fill="#9ca3af" className={isStraining ? "animate-spin" : ""} style={{animationDuration: '1s'}} />
          <rect x="-25" y="-5" width="50" height="10" fill="#9ca3af" className={isStraining ? "animate-spin" : ""} style={{animationDuration: '1s'}} />
        </g>

        {/* Chicken Body Group */}
        <g transform={`translate(100, 110) ${isStraining ? 'rotate(-5)' : ''}`}>
          {/* Body */}
          <ellipse cx="0" cy="0" rx="35" ry="30" fill="url(#chickenGrad)" stroke="#b45309" strokeWidth="2" />
          
          {/* Wings (Animated when pulling) */}
          <g className={isStraining ? "animate-pulse" : ""}>
             <path d="M -25 5 Q -40 15 -25 25" fill="#ffb020" stroke="#b45309" strokeWidth="2" />
             <path d="M 25 5 Q 40 15 25 25" fill="#ffb020" stroke="#b45309" strokeWidth="2" />
          </g>

          {/* Face */}
          <circle cx="-12" cy="-10" r="5" fill="white" />
          <circle cx="-12" cy="-10" r="2" fill="black" />
          <circle cx="12" cy="-10" r="5" fill="white" />
          <circle cx="12" cy="-10" r="2" fill="black" />
          
          {/* Beak */}
          <path d="M -5 0 L 5 0 L 0 10 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="1" />
          
          {/* Wattle */}
          <path d="M -3 10 Q 0 15 3 10" fill="#dc2626" />

          {/* Hard Hat */}
          <g transform="translate(0, -25)">
            <path d="M -30 0 Q 0 -25 30 0" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            <rect x="-35" y="0" width="70" height="5" rx="2" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
            {/* Light on Hat */}
            <circle cx="0" cy="-10" r="6" fill="#fef08a" stroke="#eab308" />
            <circle cx="0" cy="-10" r="3" fill="#fff" className="animate-ping" opacity="0.5" />
          </g>

          {/* Sweat drops when straining */}
          {isStraining && (
            <g>
               <path d="M -40 -10 Q -45 -5 -40 0" fill="#3b82f6" className="animate-bounce" style={{animationDelay: '0.1s'}} />
               <path d="M 40 -10 Q 45 -5 40 0" fill="#3b82f6" className="animate-bounce" style={{animationDelay: '0.2s'}} />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};