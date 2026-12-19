import { useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Monitor,
  RotateCcw,
  Smartphone,
  Subtitles,
} from 'lucide-react';
import { MainComposition, type MainCompositionProps } from './MainComposition';
import { CHAPTER_BEATS, DEFAULT_FPS, TOTAL_DURATION_SEC } from './data/timeline';

type FormatPreset = 'Main' | 'Wide';

const DURATION_IN_FRAMES = Math.ceil(TOTAL_DURATION_SEC * DEFAULT_FPS);

export default function App() {
  const playerRef = useRef<PlayerRef | null>(null);

  const [format, setFormat] = useState<FormatPreset>('Main');
  const [xrayOverride, setXrayOverride] = useState<number | null>(null);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showFrameGuide, setShowFrameGuide] = useState(false);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);

  const compWidth = format === 'Main' ? 1080 : 1920;
  const compHeight = format === 'Main' ? 1920 : 1080;

  const inputProps = useMemo<MainCompositionProps>(
    () => ({
      xrayOverride,
      explodeAmount,
      showCaptions,
      showFrameGuide,
      muted: false,
    }),
    [xrayOverride, explodeAmount, showCaptions, showFrameGuide],
  );

  // Sync active chapter highlight from Remotion Player's own frameupdate event
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrameUpdate = (e: { detail: { frame: number } }) => {
      setCurrentFrame(e.detail.frame);
    };
    player.addEventListener('frameupdate', onFrameUpdate);
    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
    };
  }, [format]);

  const currentTimeSec = currentFrame / DEFAULT_FPS;
  const activeBeat = useMemo(() => {
    for (let i = CHAPTER_BEATS.length - 1; i >= 0; i--) {
      if (currentTimeSec >= CHAPTER_BEATS[i].startSec) return CHAPTER_BEATS[i];
    }
    return CHAPTER_BEATS[0];
  }, [currentTimeSec]);

  const seekToSec = (sec: number) => {
    const targetFrame = Math.max(0, Math.min(DURATION_IN_FRAMES - 1, Math.round(sec * DEFAULT_FPS)));
    playerRef.current?.seekTo(targetFrame);
    setCurrentFrame(targetFrame);
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#12161c] flex flex-col">
      {/* Stage: Live Remotion <Player> running the exact URC MainComposition */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-2 md:p-4">
        <div
          className="relative h-full max-w-full flex items-center justify-center shadow-2xl rounded-lg overflow-hidden border border-white/10 bg-[#5f9ad6]"
          style={{ aspectRatio: `${compWidth} / ${compHeight}` }}
        >
          <Player
            key={format}
            ref={playerRef}
            component={MainComposition}
            inputProps={inputProps}
            durationInFrames={DURATION_IN_FRAMES}
            fps={DEFAULT_FPS}
            compositionWidth={compWidth}
            compositionHeight={compHeight}
            style={{ width: '100%', height: '100%' }}
            controls
            showVolumeControls
            clickToPlay
            doubleClickToFullscreen
            spaceKeyToPlayOrPause
            acknowledgeRemotionLicense
          />
        </div>
      </div>

      {/* Collapsible Compact Inspector Dock below Player */}
      <div className="shrink-0 flex flex-col items-center px-3 pb-3 gap-1.5 bg-[#12161c]">
        <button
          onClick={() => setControlsCollapsed((c) => !c)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/10 text-[11px] font-medium text-slate-100 hover:bg-white/16 transition-colors"
          aria-expanded={!controlsCollapsed}
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show Inspector</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Inspector</span>
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="w-full max-w-[1040px] rounded-xl bg-[#1a2029] border border-white/12 px-3.5 py-2.5 flex flex-col gap-2 text-slate-100">
            {/* Row 1: Composition Format + Scene Toggles + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setFormat('Main')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    format === 'Main'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>9:16 Main</span>
                </button>
                <button
                  onClick={() => setFormat('Wide')}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    format === 'Wide'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>16:9 Wide</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 pr-2 border-r border-white/12">
                  <span className="text-[11px] font-medium text-slate-300">Explode</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explodeAmount}
                    onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                    aria-label="Exploded view separation"
                    className="studio-slider w-20"
                  />
                </div>
                <button
                  onClick={() => setXrayOverride((v) => (v === null ? 0.22 : null))}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap ${
                    xrayOverride !== null
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>X-Ray</span>
                </button>
                <button
                  onClick={() => setShowCaptions((c) => !c)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap ${
                    showCaptions
                      ? 'bg-white text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  <Subtitles className="w-3.5 h-3.5" />
                  <span>Captions</span>
                </button>
                <button
                  onClick={() => setShowFrameGuide((g) => !g)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    showFrameGuide
                      ? 'bg-white text-slate-950'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  Safe Zones
                </button>
                <button
                  onClick={() => {
                    seekToSec(0);
                    setXrayOverride(null);
                    setExplodeAmount(0);
                  }}
                  title="Reset to frame 0"
                  className="p-1.5 rounded-md bg-white/8 text-slate-200 hover:bg-white/14 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Row 2: 12-Chapter Beat Jump Strip */}
            <div className="flex items-center gap-1 overflow-x-auto pt-1.5 border-t border-white/10">
              {CHAPTER_BEATS.map((b) => {
                const isActive = activeBeat.id === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => seekToSec(b.startSec + 0.05)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {b.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
