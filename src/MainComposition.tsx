import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { Audio } from '@remotion/media';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { createProceduralTextures } from './scene/textures';
import { buildStudioEnvironment } from './scene/studioEnvironment';
import { buildFuelNozzleAssembly } from './scene/fuelNozzleModel';
import {
  AUDIO_STATIC_FILE,
  TRANSCRIPT_STATIC_FILE,
  buildCaptionCues,
  computeCameraPose,
  evaluateNozzleState,
  projectWorldToScreen,
  type CaptionCue,
  type DeterministicCameraPose,
  type NozzleSimulationState,
  type TranscriptWord,
} from './data/timeline';

export interface MainCompositionProps {
  xrayOverride?: number | null;
  explodeAmount?: number;
  showCaptions?: boolean;
  showFrameGuide?: boolean;
  muted?: boolean;
}

const FONT_STYLESHEET_ID = 'urc-google-fonts';
const FONT_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

function detectSoftwareRendererFromGl(gl: THREE.WebGLRenderer): boolean {
  try {
    const ctx = gl.getContext();
    const ext = ctx.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : ctx.RENDERER;
    const gpu = String(ctx.getParameter(param) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render|SwANGLE/i.test(gpu);
  } catch {
    return true;
  }
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

interface FuelNozzleSceneProps {
  simState: NozzleSimulationState;
  cameraPose: DeterministicCameraPose;
  xrayOverride: number | null;
  explodeAmount: number;
}

/**
 * Deterministic Three.js scene mounted inside Remotion <ThreeCanvas>.
 * - Assets, PMREM reflections, fog, and lighting initialize synchronously in useMemo() for Frame 0.
 * - All camera & rig transforms run inside useLayoutEffect() BEFORE WebGL draws.
 * - Zero useFrame(), zero requestAnimationFrame(), zero per-frame React setState().
 */
function FuelNozzleScene({
  simState,
  cameraPose,
  xrayOverride,
  explodeAmount,
}: FuelNozzleSceneProps) {
  const { scene, gl, camera } = useThree();

  const resources = useMemo(() => {
    const isSoftwareGl = detectSoftwareRendererFromGl(gl);
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.06;
    gl.shadowMap.enabled = !isSoftwareGl;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    const maxAniso = gl.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const studio = buildStudioEnvironment(scene, gl, textures, isSoftwareGl);
    const nozzle = buildFuelNozzleAssembly(textures);
    scene.add(nozzle.root);

    return { textures, studio, nozzle };
  }, [scene, gl]);

  // Synchronous pre-paint transform updates so WebGL matches `frame` on every draw
  useLayoutEffect(() => {
    resources.nozzle.update(simState, xrayOverride, explodeAmount);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - cameraPose.fov) > 0.001) {
        camera.fov = cameraPose.fov;
        camera.updateProjectionMatrix();
      }
      camera.near = 0.1;
      camera.far = 100;
    }
    camera.position.set(cameraPose.position[0], cameraPose.position[1], cameraPose.position[2]);
    camera.lookAt(cameraPose.target[0], cameraPose.target[1], cameraPose.target[2]);
    camera.updateMatrixWorld(true);
  }, [resources, simState, cameraPose, xrayOverride, explodeAmount, camera]);

  // Unmount disposal cleanup
  useEffect(() => {
    return () => {
      scene.remove(resources.nozzle.root);
      resources.nozzle.dispose();
      resources.studio.dispose();
      resources.textures.dispose();
    };
  }, [scene, resources]);

  return null;
}

export function MainComposition({
  xrayOverride = null,
  explodeAmount = 0,
  showCaptions = true,
  showFrameGuide = false,
  muted = false,
}: MainCompositionProps) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const [cues, setCues] = useState<CaptionCue[]>([]);

  // Wait for Google Fonts in headless-shell with safe timeout fallback
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handle = delayRender('load-web-fonts');
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        continueRender(handle);
      }
    };
    const timer = window.setTimeout(finish, 3000);

    if (!document.getElementById(FONT_STYLESHEET_ID)) {
      const link = document.createElement('link');
      link.id = FONT_STYLESHEET_ID;
      link.rel = 'stylesheet';
      link.href = FONT_STYLESHEET_URL;
      document.head.appendChild(link);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(finish).catch(finish);
    } else {
      finish();
    }

    return () => {
      window.clearTimeout(timer);
      finish();
    };
  }, []);

  // Load synchronized word-level transcript JSON from public/ via staticFile()
  useEffect(() => {
    const handle = delayRender('load-transcript-json');
    let active = true;
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        continueRender(handle);
      }
    };
    const timer = window.setTimeout(finish, 3000);

    fetch(staticFile(TRANSCRIPT_STATIC_FILE))
      .then((res) => res.json())
      .then((data: { words?: TranscriptWord[] }) => {
        if (active && Array.isArray(data.words)) {
          setCues(buildCaptionCues(data.words));
        }
        finish();
      })
      .catch(() => {
        finish();
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
      finish();
    };
  }, []);

  // Frame-deterministic timing strictly derived from frame / fps
  const timeSec = frame / fps;
  const aspect = width / Math.max(1, height);
  const isPortrait = aspect < 1;

  // Responsive scale factor so Draft Preview (0.5x) & Half-Res (0.5x) match 1.0x identically
  const uiScale = isPortrait
    ? Math.min(width / 1080, height / 1920)
    : Math.min(width / 1920, height / 1080);

  const simState = useMemo(() => evaluateNozzleState(timeSec), [timeSec]);
  const cameraPose = useMemo(() => computeCameraPose(simState, aspect), [simState, aspect]);

  // Single-pass synchronous 3D→2D leader line projection (zero per-frame setState)
  const anchorScreen = useMemo(
    () => projectWorldToScreen(simState.beat.anchorWorld, cameraPose, width, height),
    [simState.beat.anchorWorld, cameraPose, width, height],
  );

  // Active part-name stamp timing + Remotion spring pop-in
  const showStamp =
    simState.timeSec >= simState.beat.stampSec && simState.timeSec <= simState.beat.stampEndSec;
  const stampFrame = Math.max(0, Math.round((timeSec - simState.beat.stampSec) * fps));
  const stampSpring = showStamp
    ? spring({ frame: stampFrame, fps, config: { damping: 14, stiffness: 220, mass: 0.7 } })
    : 0;
  const stampOpacity = showStamp
    ? interpolate(
        timeSec,
        [
          simState.beat.stampSec,
          simState.beat.stampSec + 0.14,
          Math.max(simState.beat.stampSec + 0.15, simState.beat.stampEndSec - 0.18),
          simState.beat.stampEndSec,
        ],
        [0, 1, 1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
      )
    : 0;

  // Active subtitle cue matching current playback time
  const activeCue = useMemo(() => {
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      if (timeSec >= c.startSec - 0.1 && timeSec <= c.endSec + 0.15) {
        return c;
      }
    }
    return null;
  }, [cues, timeSec]);

  const stampBottomY = isPortrait ? 256 * uiScale : 124 * uiScale;
  const resetOpacity = simState.resetFlash > 0.04 ? simState.resetFlash * 0.45 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#5f9ad6', overflow: 'hidden' }}>
      {/* Voiceover WAV track served via staticFile() using ESM-only @remotion/media Audio */}
      <Audio src={staticFile(AUDIO_STATIC_FILE)} muted={muted} />

      {/* Deterministic Three.js scene wrapped in @remotion/three <ThreeCanvas> */}
      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{
          fov: cameraPose.fov,
          near: 0.1,
          far: 100,
          position: cameraPose.position,
        }}
      >
        <FuelNozzleScene
          simState={simState}
          cameraPose={cameraPose}
          xrayOverride={xrayOverride}
          explodeAmount={explodeAmount}
        />
      </ThreeCanvas>

      {/* Brief rewind/reset flash overlay between failures and fixes */}
      {resetOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(236, 254, 255, 0.55)',
            opacity: resetOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Optional 9:16 Safe-Zone Guide (for preview/debugging) */}
      {showFrameGuide && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'relative',
              height: '94%',
              aspectRatio: '9 / 16',
              border: '2px solid rgba(15, 23, 42, 0.55)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: '21%',
                borderBottom: '1px dashed rgba(15, 23, 42, 0.45)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: '26%',
                borderTop: '1px dashed rgba(15, 23, 42, 0.45)',
              }}
            />
          </div>
        </div>
      )}

      {/* Synchronous zero-lag SVG leader line from Top Stamp to 3D Anchor */}
      {showStamp && anchorScreen.visible && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: stampOpacity,
          }}
        >
          <line
            x1={width * 0.5}
            y1={stampBottomY}
            x2={anchorScreen.x}
            y2={anchorScreen.y}
            stroke="rgba(15, 23, 42, 0.78)"
            strokeWidth={Math.max(1.5, 2.6 * uiScale)}
            strokeDasharray={`${Math.max(3, 6 * uiScale)} ${Math.max(3, 6 * uiScale)}`}
          />
          <circle
            cx={anchorScreen.x}
            cy={anchorScreen.y}
            r={Math.max(4, 8 * uiScale)}
            fill="#f28b30"
            stroke="#0f172a"
            strokeWidth={Math.max(1.5, 3 * uiScale)}
          />
        </svg>
      )}

      {/* Top HUD Overlay: Brand Wordmark + Active Part-Name Stamp (Top 20% Headroom) */}
      <div
        style={{
          position: 'absolute',
          top: (isPortrait ? 48 : 30) * uiScale,
          left: (isPortrait ? 44 : 44) * uiScale,
          right: (isPortrait ? 44 : 44) * uiScale,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          alignItems: isPortrait ? 'center' : 'flex-start',
          justifyContent: 'space-between',
          gap: 14 * uiScale,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: isPortrait ? 'center' : 'flex-start',
            padding: `${10 * uiScale}px ${18 * uiScale}px`,
            borderRadius: 8 * uiScale,
            backgroundColor: 'rgba(18, 22, 28, 0.84)',
            border: `${Math.max(1, uiScale)}px solid rgba(255, 255, 255, 0.16)`,
            color: '#ffffff',
          }}
        >
          <span
            style={{
              fontFamily: '"Barlow Condensed", sans-serif',
              fontSize: (isPortrait ? 38 : 34) * uiScale,
              fontWeight: 700,
              letterSpacing: '0.02em',
              lineHeight: 1,
              textTransform: 'uppercase',
            }}
          >
            Fuel Nozzle Dissected
          </span>
          <span
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: (isPortrait ? 20 : 16) * uiScale,
              color: '#e2e8f0',
              marginTop: 5 * uiScale,
              display: 'flex',
              alignItems: 'center',
              gap: 8 * uiScale,
            }}
          >
            <span>{simState.beat.label}</span>
            <span>·</span>
            <span
              style={{
                fontFamily: '"IBM Plex Mono", monospace',
                color: '#fcd34d',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatClock(timeSec)}
            </span>
          </span>
        </div>

        {/* Center / Below-Header Part-Name Stamp or Problem/Fix Status Strip */}
        <div
          style={{
            position: isPortrait ? 'relative' : 'absolute',
            left: isPortrait ? undefined : '50%',
            transform: isPortrait
              ? showStamp
                ? `scale(${0.92 + stampSpring * 0.08})`
                : undefined
              : `translateX(-50%)${showStamp ? ` scale(${0.92 + stampSpring * 0.08})` : ''}`,
            opacity: showStamp ? stampOpacity : 1,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {showStamp ? (
            <div
              style={{
                backgroundColor: '#12161c',
                color: '#ffffff',
                padding: `${12 * uiScale}px ${28 * uiScale}px`,
                borderRadius: 10 * uiScale,
                border: `${Math.max(1, 1.5 * uiScale)}px solid rgba(255, 255, 255, 0.2)`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
              }}
            >
              <span
                style={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontSize: (isPortrait ? 18 : 14) * uiScale,
                  letterSpacing: '0.1em',
                  color: '#fbbf24',
                }}
              >
                {String(simState.beat.index).padStart(2, '0')} · PART INSTALLED
              </span>
              <span
                style={{
                  fontFamily: '"Barlow Condensed", sans-serif',
                  fontSize: (isPortrait ? 52 : 42) * uiScale,
                  fontWeight: 700,
                  lineHeight: 1.05,
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {simState.beat.label}
              </span>
            </div>
          ) : (
            <div
              style={{
                padding: `${8 * uiScale}px ${20 * uiScale}px`,
                borderRadius: 8 * uiScale,
                backgroundColor: 'rgba(237, 241, 245, 0.92)',
                border: `${Math.max(1, uiScale)}px solid rgba(15, 23, 42, 0.14)`,
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: (isPortrait ? 24 : 18) * uiScale,
                fontWeight: 500,
                color: '#1e293b',
                whiteSpace: 'nowrap',
              }}
            >
              {simState.phase === 'problem' ? (
                <>
                  <span style={{ color: '#b91c1c', fontWeight: 700 }}>Problem</span>
                  <span style={{ margin: `0 ${10 * uiScale}px`, color: '#94a3b8' }}>/</span>
                  {simState.beat.problemText}
                </>
              ) : (
                <>
                  <span style={{ color: '#047857', fontWeight: 700 }}>Fix</span>
                  <span style={{ margin: `0 ${10 * uiScale}px`, color: '#94a3b8' }}>/</span>
                  {simState.beat.fixText}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Safe-Zone Captions (word-level highlight synced to audio) */}
      {showCaptions && activeCue && (
        <div
          style={{
            position: 'absolute',
            left: (isPortrait ? 56 : 160) * uiScale,
            right: (isPortrait ? 56 : 160) * uiScale,
            bottom: (isPortrait ? 180 : 62) * uiScale,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              maxWidth: isPortrait ? 920 * uiScale : 1080 * uiScale,
              padding: `${16 * uiScale}px ${28 * uiScale}px`,
              borderRadius: 12 * uiScale,
              backgroundColor: 'rgba(18, 22, 28, 0.9)',
              border: `${Math.max(1, uiScale)}px solid rgba(255, 255, 255, 0.14)`,
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
            }}
          >
            <p
              style={{
                margin: 0,
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: (isPortrait ? 38 : 30) * uiScale,
                fontWeight: 600,
                lineHeight: 1.25,
                letterSpacing: '-0.01em',
              }}
            >
              {activeCue.words.map((w, idx) => {
                const isActive = timeSec >= w.start - 0.04 && timeSec <= w.end + 0.08;
                return (
                  <span
                    key={`${w.start}-${idx}`}
                    style={{
                      color: isActive ? '#fcd34d' : 'rgba(255, 255, 255, 0.92)',
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    {w.punctuated_word}{' '}
                  </span>
                );
              })}
            </p>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
}
