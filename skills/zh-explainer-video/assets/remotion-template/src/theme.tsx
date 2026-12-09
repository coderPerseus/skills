import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Gif} from '@remotion/gif';
import {Bot} from './parts';
import {loadFont as loadSansSC} from '@remotion/google-fonts/NotoSansSC';
import {loadFont as loadSerifSC} from '@remotion/google-fonts/NotoSerifSC';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSerif4} from '@remotion/google-fonts/SourceSerif4';
import {loadFont as loadMono} from '@remotion/google-fonts/SourceCodePro';

const sansSC = loadSansSC('normal', {weights: ['400', '500', '700', '900']});
const serifSC = loadSerifSC('normal', {weights: ['500', '700', '900']});
const inter = loadInter('normal', {weights: ['400', '600', '800']});
const serif4 = loadSerif4('normal', {weights: ['500', '700']});
const mono = loadMono('normal', {weights: ['400', '600']});

export const SANS = `${inter.fontFamily}, ${sansSC.fontFamily}, sans-serif`;
export const SERIF = `${serif4.fontFamily}, ${serifSC.fontFamily}, serif`;
export const MONO = `${mono.fontFamily}, ${sansSC.fontFamily}, monospace`;

export const C = {
  bg: '#F3EEE3',
  paper: '#FBF8F1',
  ink: '#1F1E1D',
  sub: '#6B6760',
  faint: '#A39E94',
  line: '#E2DACB',
  clay: '#D97757',
  clayDeep: '#B85C3E',
  claySoft: '#F6E2D8',
  olive: '#6F8752',
  oliveSoft: '#E5EBDA',
  sky: '#5B8FC7',
  skySoft: '#E0EAF5',
  red: '#C2412D',
  redSoft: '#F7DCD6',
  night: '#24232B',
};

export const FPS = 30;

// ---------- scene context: line start times (in frames, relative to scene start) ----------
export const SceneCtx = createContext<{lines: number[]; dur: number}>({lines: [0], dur: 1});
export const useScene = () => useContext(SceneCtx);

/** frames elapsed since voice line i of the current scene started (negative before). */
export const useSince = (i: number, offset = 0) => {
  const f = useCurrentFrame();
  const {lines} = useScene();
  const base = lines[Math.min(i, lines.length - 1)] ?? 0;
  return f - base - offset;
};

/** 0→1 spring that starts when voice line i starts (+delay frames). */
export const useAt = (i: number, delay = 0, dur = 16) => {
  const s = useSince(i, delay);
  const {fps} = useVideoConfig();
  return spring({frame: s, fps, config: {damping: 200, mass: 0.6}, durationInFrames: dur});
};

/** plain 0→1 spring from local frame 0 (+delay). */
export const useEnter = (delay = 0, dur = 16) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 200, mass: 0.6}, durationInFrames: dur});
};

export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

// ---------- cuts inside a scene, keyed by voice line index ----------
const XF = 10;
const CutFade: React.FC<{dur: number; first: boolean; children: React.ReactNode}> = ({dur, first, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, XF, dur, dur + XF], [first ? 1 : 0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const Cuts: React.FC<{plan: ([number, React.ReactNode] | [number, React.ReactNode, number])[]}> = ({plan}) => {
  const {lines, dur} = useScene();
  return (
    <>
      {plan.map(([li, el], k) => {
        const off = (plan[k] as any)[2] ?? 0;
        const from = k === 0 ? 0 : Math.max(0, lines[li] - 5 + off);
        const nx = plan[k + 1] as any;
        const to = k === plan.length - 1 ? dur : Math.max(0, lines[nx?.[0]] - 5 + (nx?.[2] ?? 0));
        // inner scene ctx: shift line times so useAt() inside a cut stays aligned
        return (
          <Sequence key={k} from={from} durationInFrames={Math.max(1, to - from) + XF}>
            <SceneCtx.Provider value={{lines: lines.map((x) => x - from), dur: to - from}}>
              <CutFade dur={to - from} first={k === 0}>{el}</CutFade>
            </SceneCtx.Provider>
          </Sequence>
        );
      })}
    </>
  );
};

// ---------- source labels ----------
export type Kind = 'article' | 'figure' | 'analogy' | 'demo' | 'ai' | 'mine';
const KIND: Record<Kind, {bg: string; fg: string; dot: string; name: string}> = {
  article: {bg: C.ink, fg: '#fff', dot: C.clay, name: '原文'},
  figure: {bg: C.ink, fg: '#fff', dot: C.clay, name: '原文图表'},
  analogy: {bg: C.oliveSoft, fg: '#4c6136', dot: C.olive, name: '比喻'},
  demo: {bg: C.skySoft, fg: '#2f6aa8', dot: C.sky, name: '示意动画'},
  ai: {bg: C.claySoft, fg: C.clayDeep, dot: C.clay, name: 'AI 插画'},
  mine: {bg: C.claySoft, fg: C.clayDeep, dot: C.clay, name: '我的理解'},
};

export const Chip: React.FC<{kind: Kind; text?: string; style?: React.CSSProperties}> = ({kind, text, style}) => {
  const k = KIND[kind];
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '7px 16px',
        borderRadius: 999,
        background: k.bg,
        color: k.fg,
        fontFamily: SANS,
        fontSize: 21,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span style={{width: 9, height: 9, borderRadius: 9, background: k.dot}} />
      <span>{k.name}</span>
      {text ? <span style={{opacity: 0.8, fontWeight: 500}}>· {text}</span> : null}
    </div>
  );
};

/** source pills were removed for a cleaner frame; kept as a no-op so call sites stay simple */
export const Tag: React.FC<{kind: Kind; text?: string; x?: number; y?: number}> = () => null;

/** one quiet line of source text, top-right, only for data charts */
export const Foot: React.FC<{children: React.ReactNode; dark?: boolean}> = ({children, dark}) => (
  <div style={{position: 'absolute', right: 56, top: 44, fontFamily: SANS, fontSize: 20, color: dark ? 'rgba(255,255,255,0.45)' : 'rgba(31,30,29,0.38)'}}>{children}</div>
);

/** big question beat: the narrator asks, viewer gets a moment to think */
export const Question: React.FC<{q: React.ReactNode; sub?: React.ReactNode; at?: number; dark?: boolean; options?: [string, string]; subAt?: number}> = ({q, sub, at = 0, dark, options, subAt}) => {
  const f = useCurrentFrame();
  const e = useAt(at, 0, 18);
  const e2 = useAt(subAt ?? at, subAt !== undefined ? 0 : 14, 18);
  const sinceQ = useSince(at);
  const bob = Math.sin(f / 10) * 8;
  const pop = spring({frame: sinceQ, fps: 30, config: {damping: 9, mass: 0.6}, durationInFrames: 24});
  const ink = dark ? '#fff' : C.ink;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {dark ? <AbsoluteFill style={{background: C.night}} /> : null}
      <div style={{position: 'absolute', right: 150, top: 120, fontFamily: SERIF, fontSize: 520, fontWeight: 900, color: C.clay, opacity: 0.13 * e, transform: `translateY(${bob}px) rotate(${(1 - pop) * -30 + 8}deg) scale(${0.6 + 0.4 * pop})`, lineHeight: 1}}>?</div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, maxWidth: 1500, textAlign: 'center'}}>
        <div style={{position: 'relative', transform: `scale(${0.7 + 0.3 * pop})`, opacity: Math.min(1, pop * 1.5)}}>
          <Bot size={150} look={Math.sin(f / 25)} />
          <div style={{position: 'absolute', right: -46, top: -14, width: 70, height: 70, borderRadius: 70, background: C.clay, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontSize: 48, fontWeight: 900, transform: `rotate(${(1 - pop) * 40 + Math.sin(f / 8) * 8}deg)`, boxShadow: '0 12px 30px rgba(217,119,87,0.4)'}}>?</div>
        </div>
        <div style={{fontFamily: SERIF, fontSize: 96, fontWeight: 700, color: ink, lineHeight: 1.25, opacity: e, transform: `translateY(${(1 - e) * 40}px)`}}>{q}</div>
        {sub ? <div style={{fontFamily: SANS, fontSize: 40, color: dark ? '#CFC7BA' : C.sub, opacity: e2, transform: `translateY(${(1 - e2) * 20}px)`}}>{sub}</div> : null}
        {options ? (
          <div style={{display: 'flex', gap: 60, marginTop: 20}}>
            {options.map((o, i) => {
              const k = useAt(at, 12 + i * 8, 16);
              return (
                <div key={o} style={{width: 460, padding: '34px 0', borderRadius: 28, background: dark ? '#33323A' : C.paper, outline: `3px solid ${i === 0 ? C.sky : C.clay}`, fontFamily: SANS, fontSize: 52, fontWeight: 900, color: ink, opacity: k, transform: `translateY(${(1 - k) * 30}px) rotate(${(i ? 1 : -1) * Math.sin(f / 14) * 1.2}deg)`, boxShadow: '0 20px 50px rgba(60,40,20,0.14)'}}>
                  <span style={{color: i === 0 ? C.sky : C.clay, marginRight: 16}}>{i === 0 ? 'A' : 'B'}</span>
                  {o}
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{display: 'flex', gap: 14, marginTop: 6, opacity: e}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{width: 14, height: 14, borderRadius: 14, background: C.clay, opacity: 0.3 + 0.7 * Math.max(0, Math.sin((f - k * 6) / 6))}} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- backgrounds ----------
export const Paper: React.FC<{night?: number}> = ({night = 0}) => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 260) * 14;
  const y = 42 + Math.cos(f / 320) * 10;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{background: `radial-gradient(1000px 700px at ${x}% ${y}%, rgba(217,119,87,0.10), transparent 70%)`}} />
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(31,30,29,0.07) 1.2px, transparent 1.2px)',
          backgroundSize: '34px 34px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0.12))',
        }}
      />
      {night > 0 ? <AbsoluteFill style={{background: C.night, opacity: night}} /> : null}
    </AbsoluteFill>
  );
};

// ---------- images ----------
export const Pic: React.FC<{
  src: string;
  w: number;
  h: number;
  radius?: number;
  zoom?: [number, number];
  origin?: string;
  gif?: boolean;
  fit?: 'cover' | 'contain';
  shadow?: boolean;
  pos?: string;
  style?: React.CSSProperties;
}> = ({src, w, h, radius = 26, zoom = [1, 1.06], origin = '50% 50%', gif, fit = 'cover', shadow = true, pos = '50% 50%', style}) => {
  const f = useCurrentFrame();
  const {lines, dur} = useScene();
  const k = interpolate(f, [0, Math.max(60, dur)], zoom, {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  void lines;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        overflow: 'hidden',
        position: 'relative',
        background: C.paper,
        boxShadow: shadow ? '0 30px 80px rgba(60,40,20,0.16), 0 6px 18px rgba(60,40,20,0.08)' : undefined,
        ...style,
      }}
    >
      <div style={{position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: origin}}>
        {gif ? (
          <Gif src={staticFile(src)} width={w} height={h} fit={fit === 'cover' ? 'cover' : 'contain'} />
        ) : (
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: fit, objectPosition: pos}} />
        )}
      </div>
    </div>
  );
};

// ---------- text ----------
export const Heading: React.FC<{kicker?: string; title: React.ReactNode; sub?: React.ReactNode; size?: number; color?: string; align?: 'center' | 'left'; delay?: number}> = ({
  kicker,
  title,
  sub,
  size = 104,
  color = C.ink,
  align = 'center',
  delay = 0,
}) => {
  const e = useEnter(delay, 20);
  const e2 = useEnter(delay + 8, 20);
  return (
    <div style={{textAlign: align, fontFamily: SERIF}}>
      {kicker ? (
        <div style={{fontFamily: SANS, fontSize: 28, color: C.clay, fontWeight: 700, letterSpacing: 6, opacity: e, marginBottom: 20}}>{kicker}</div>
      ) : null}
      <div style={{fontSize: size, fontWeight: 700, color, lineHeight: 1.18, letterSpacing: -1, opacity: e, transform: `translateY(${(1 - e) * 40}px)`}}>{title}</div>
      {sub ? (
        <div style={{fontFamily: SANS, fontSize: 38, color: C.sub, marginTop: 28, opacity: e2, transform: `translateY(${(1 - e2) * 18}px)`, lineHeight: 1.5}}>{sub}</div>
      ) : null}
    </div>
  );
};

export const Card: React.FC<{children: React.ReactNode; w?: number; h?: number; p?: number; style?: React.CSSProperties; e?: number; dark?: boolean}> = ({children, w, h, p = 40, style, e = 1, dark}) => (
  <div
    style={{
      width: w,
      height: h,
      background: dark ? C.ink : C.paper,
      color: dark ? '#fff' : C.ink,
      borderRadius: 28,
      padding: p,
      boxShadow: '0 22px 60px rgba(60,40,20,0.12)',
      outline: `1.5px solid ${dark ? '#000' : C.line}`,
      fontFamily: SANS,
      opacity: e,
      transform: `translateY(${(1 - e) * 34}px)`,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Center: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>
);

export const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 48, style}) => (
  <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap, ...style}}>{children}</AbsoluteFill>
);

/** counts up a number while p goes 0→1 */
export const Count: React.FC<{to: number; p: number; from?: number; dec?: number; sep?: boolean}> = ({to, p, from = 0, dec = 0, sep = true}) => {
  const v = from + (to - from) * clamp01(p);
  const s = dec > 0 ? v.toFixed(dec) : Math.round(v).toString();
  return <>{sep && dec === 0 ? Number(s).toLocaleString('en-US') : s}</>;
};

export {Gif};
