import { Composition } from 'remotion';
import { MainComposition, type MainCompositionProps } from './MainComposition';
import { DEFAULT_FPS, TOTAL_DURATION_SEC } from './data/timeline';

const DURATION_IN_FRAMES = Math.ceil(TOTAL_DURATION_SEC * DEFAULT_FPS);

const DEFAULT_PROPS: MainCompositionProps = {
  xrayOverride: null,
  explodeAmount: 0,
  showCaptions: true,
  showFrameGuide: false,
  muted: false,
};

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="Main"
        component={MainComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={DURATION_IN_FRAMES}
        fps={DEFAULT_FPS}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      />
      <Composition
        id="Wide"
        component={MainComposition as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={DURATION_IN_FRAMES}
        fps={DEFAULT_FPS}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      />
    </>
  );
}
