import React, { useState } from 'react';
import { ArrowLeft, Maximize, Minimize, Volume2, VolumeX } from 'lucide-react';
import type { GameMeta } from '../types/game';
import { Landscape } from './Landscape';

interface TheaterProps {
  game: GameMeta;
  phase: string;
  subtitle: React.ReactNode;
  backLabel: string;
  onBack: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  children: React.ReactNode;
}

export function GameTheater({
  game, phase, subtitle, backLabel, onBack, soundEnabled, onToggleSound, children,
}: TheaterProps) {
  const [expanded, setExpanded] = useState(!!document.fullscreenElement);
  React.useEffect(() => {
    const update = () => setExpanded(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  return (
    <div className={`theater-page ${phase} game-${game.id}`}>
      <Landscape game={game.id} />
      <header className="play-header">
        <button className="back-link" aria-label={backLabel === 'Games' ? 'Back to Games' : backLabel} onClick={onBack}>
          <ArrowLeft /> <span>{backLabel}</span>
        </button>
        <div className="play-title">
          <strong>{game.title}</strong>
          <span>{subtitle}</span>
        </div>
        <div className="play-options">
          <button onClick={onToggleSound} aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}>
            {soundEnabled ? <Volume2 /> : <VolumeX />}
          </button>
          {document.fullscreenEnabled && (
            <button
              aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else void document.documentElement.requestFullscreen().catch(() => {});
              }}
            >
              {expanded ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </header>

      <main className="shell-wrap">
        {children}
      </main>
    </div>
  );
}
