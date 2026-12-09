import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {C, SANS, SERIF, FPS, Paper, SceneCtx, Center} from './theme';
import {SCENES} from './scenes';
import {withLadder} from './net';

type Line = {scene: string; sub: string; start: number; end: number};
const TL = timeline as Line[];
export const TOTAL_SEC = TL[TL.length - 1].end + 3.0;

// one Sequence per scene; scene bounds come from the voice timeline
const order = Array.from(new Set(TL.map((l) => l.scene)));
export const BOUNDS = order.map((s, i) => {
  const lines = TL.filter((l) => l.scene === s);
  return {scene: s, from: i === 0 ? 0 : lines[0].start - 0.35, to: 0, lines};
});
BOUNDS.forEach((b, i) => (b.to = i === BOUNDS.length - 1 ? TOTAL_SEC : BOUNDS[i + 1].from));

const XF = 12;
const SceneFade: React.FC<{dur: number; first: boolean; children: React.ReactNode}> = ({dur, first, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, XF, dur, dur + XF], [first ? 1 : 0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = interpolate(f, [0, XF], [first ? 1 : 1.015, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o, transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

// hz subtitle: Noto Sans SC Medium, white with a soft dark outline (8-way text shadow)
const STROKE = [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5], [-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].map(([x, y]) => `${x}px ${y}px 0 rgba(28,28,35,0.72)`).join(', ') + ', 0 2px 8px rgba(28,28,35,0.3)';
const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const l = TL.find((x) => t >= x.start - 0.05 && t <= x.end + 0.15);
  if (!l) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40}}>
      <div style={{fontFamily: SANS, fontSize: 46, fontWeight: 500, color: '#FFFFFF', lineHeight: 1.4, maxWidth: 1720, textAlign: 'center', textShadow: STROKE}}>{withLadder(l.sub, 52)}</div>
    </AbsoluteFill>
  );
};

/** shown for scenes that have no component yet, so the whole timeline renders from day one */
const Placeholder: React.FC<{name: string}> = ({name}) => (
  <Center>
    <div style={{fontFamily: SERIF, fontSize: 80, color: C.faint}}>{name}</div>
  </Center>
);

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Paper />
    {BOUNDS.map((b, i) => {
      const from = Math.round(b.from * FPS);
      const dur = Math.max(1, Math.round(b.to * FPS) - from);
      const lines = b.lines.map((l) => Math.round(l.start * FPS) - from);
      const S = SCENES[b.scene];
      return (
        <Sequence key={b.scene} from={from} durationInFrames={dur + XF}>
          <SceneCtx.Provider value={{lines, dur}}>
            <SceneFade dur={dur} first={i === 0}>
              <Paper />
              {S ? <S /> : <Placeholder name={b.scene} />}
            </SceneFade>
          </SceneCtx.Provider>
        </Sequence>
      );
    })}
    <Subtitles />
  </AbsoluteFill>
);
