import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {C, SANS, FPS, Paper, SceneCtx} from './theme';
import {Hook, Brain, Layers} from './scenesA';
import {Predict, Pokemon, Steer} from './scenesB';
import {Dream1, Wiki} from './scenesC';
import {Promote_, Goal, GapsScene, Open, Takeaway, Outro} from './scenesD';

type Line = {scene: string; sub: string; start: number; end: number};
const TL = timeline as Line[];
export const TOTAL_SEC = TL[TL.length - 1].end + 3.0;

const SCENES: Record<string, React.FC> = {
  hook: Hook, brain: Brain, layers: Layers, predict: Predict, pokemon: Pokemon, steer: Steer,
  dream1: Dream1, wiki: Wiki, promote: Promote_, goal: Goal, gaps: GapsScene, open: Open, takeaway: Takeaway, outro: Outro,
};
const SECTION: Record<string, string> = {
  hook: '', brain: '01 人是怎么记住事的', layers: '02 AI 的记忆分几层', predict: '03 该记什么', pokemon: '03 该记什么',
  steer: '04 要不要教它怎么记', dream1: '05 做梦①：纠错', wiki: '06 做梦②：建 wiki', promote: '07 做梦③：提到顶层',
  goal: '08 做梦④：围绕目标', gaps: '09 做梦⑤：补漏', open: '10 还没解决的问题', takeaway: '11 我的启发', outro: '',
};

const order = Array.from(new Set(TL.map((l) => l.scene)));
export const BOUNDS = order.map((s, i) => {
  const lines = TL.filter((l) => l.scene === s);
  const from = i === 0 ? 0 : lines[0].start - 0.35;
  return {scene: s, from, lines};
});
BOUNDS.forEach((b, i) => ((b as any).to = i === BOUNDS.length - 1 ? TOTAL_SEC : BOUNDS[i + 1].from));

const XF = 12;
const SceneFade: React.FC<{dur: number; first: boolean; children: React.ReactNode}> = ({dur, first, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, XF, dur, dur + XF], [first ? 1 : 0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = interpolate(f, [0, XF], [first ? 1 : 1.015, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o, transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const l = TL.find((x) => t >= x.start - 0.05 && t <= x.end + 0.15);
  if (!l) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 32}}>
      <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 500, color: '#fff', background: 'rgba(31,30,29,0.66)', padding: '7px 22px', borderRadius: 12, letterSpacing: 0.5, maxWidth: 1560, textAlign: 'center'}}>{l.sub}</div>
    </AbsoluteFill>
  );
};

const DARK = new Set(['hook:3', 'brain:8']);
const SectionTag: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const b = BOUNDS.find((x) => t >= x.from && t < (x as any).to);
  const name = b ? SECTION[b.scene] : '';
  if (!name) return null;
  return (
    <div style={{position: 'absolute', top: 34, left: 48, fontFamily: SANS, fontSize: 23, fontWeight: 700, color: C.ink, display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(251,248,241,0.85)', padding: '6px 14px 6px 12px', borderRadius: 999}}>
      <span style={{width: 12, height: 12, borderRadius: 12, background: C.clay}} />
      {name}
    </div>
  );
};
void DARK;

const Brand: React.FC = () => (
  <div style={{position: 'absolute', top: 36, right: 48, fontFamily: SANS, fontSize: 21, color: C.sub, fontWeight: 600, background: 'rgba(251,248,241,0.85)', padding: '6px 14px', borderRadius: 999}}>Anthropic 文章解读 · 智能体记忆</div>
);

export const Main: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Paper />
    {BOUNDS.map((b, i) => {
      const from = Math.round(b.from * FPS);
      const dur = Math.max(1, Math.round((b as any).to * FPS) - from);
      const lines = b.lines.map((l) => Math.round(l.start * FPS) - from);
      const S = SCENES[b.scene];
      return (
        <Sequence key={b.scene} from={from} durationInFrames={dur + XF}>
          <SceneCtx.Provider value={{lines, dur}}>
            <SceneFade dur={dur} first={i === 0}>
              <Paper night={0} />
              <S />
            </SceneFade>
          </SceneCtx.Provider>
        </Sequence>
      );
    })}
    <Subtitles />
  </AbsoluteFill>
);
