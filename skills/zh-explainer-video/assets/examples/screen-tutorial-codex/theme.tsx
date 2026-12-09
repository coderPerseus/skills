import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender} from 'remotion';
import {Gif} from '@remotion/gif';
import {loadFont as loadSansSC} from '@remotion/google-fonts/NotoSansSC';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadNunito} from '@remotion/google-fonts/Nunito';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

/* hz design system, video edition. Web tokens are specified at 1x; a 1920x1080 frame is treated as 2x,
   so radii 6/10/16 -> 12/20/32, borders 1px -> 2px, spacing steps x2. Weights only 400/500/700. */
const sansSC = loadSansSC('normal', {weights: ['400', '500', '700']});
const inter = loadInter('normal', {weights: ['400', '500', '700']});
const nunito = loadNunito('normal', {weights: ['500', '700']});
const mono = loadMono('normal', {weights: ['400', '500', '700']});

// Resource Han Rounded (SIL OFL), self-hosted: used only for display titles
const RH = 'ResourceHanRounded';
if (typeof window !== 'undefined' && typeof FontFace !== 'undefined') {
  const h = delayRender('Resource Han Rounded');
  const ff = new FontFace(RH, `url(${staticFile('fonts/ResourceHanRounded-subset.ttf')}) format('truetype')`, {weight: '400 900'});
  ff.load()
    .then(() => {
      (document.fonts as any).add(ff);
      continueRender(h);
    })
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}

export const SANS = `${inter.fontFamily}, ${sansSC.fontFamily}, sans-serif`;
export const DISPLAY = `${nunito.fontFamily}, ${RH}, ${sansSC.fontFamily}, sans-serif`;
/** kept for old call sites: titles now use the rounded display face */
export const SERIF = DISPLAY;
export const MONO = `${mono.fontFamily}, ${sansSC.fontFamily}, monospace`;

/* semantic colours (light theme). Old key names are kept so scene code maps onto hz tokens. */
export const C = {
  bg: '#FFFFFF', // --bg-page
  paper: '#FFFFFF', // cards sit on white with a border
  subtle: '#F7F7FA', // --bg-subtle
  muted: '#EFEFF4', // --bg-muted
  ink: '#1C1C23', // --text-primary
  sub: '#5E5E6E', // --text-secondary
  faint: '#7C7C8C', // --text-tertiary
  line: '#E2E2EA', // --border
  lineStrong: '#C9C9D4', // --border-strong
  clay: '#5A4BC6', // --brand
  clayDeep: '#4A3CA8', // --brand-subtle-text / hover
  claySoft: '#F4F3FD', // --brand-subtle
  brandLight: '#B5ACF1', // brand on dark surfaces
  olive: '#2E9E6A', // --success
  oliveSoft: '#E7F6EE',
  oliveText: '#1D6E49',
  sky: '#B5ACF1', // secondary highlight on dark screenshots
  skySoft: '#EFEFF4',
  red: '#D9433F', // --danger
  redSoft: '#FCEBEA',
  redText: '#9E2723',
  warn: '#E07A2F',
  warnSoft: '#FDF0E6',
  night: '#121216', // dark surface
  nightBubble: '#282160',
  term: '#1C1C23', // terminal window body
  termBar: '#24242C',
  termText: '#F7F7FA',
  termDim: '#A2A2B0',
  termOk: '#5FC795',
  termErr: '#F07C78',
  termHi: '#B5ACF1',
};
export const SH = {
  sm: '0 2px 4px rgba(28,28,35,.06)',
  md: '0 8px 32px rgba(28,28,35,.08)',
  lg: '0 24px 80px rgba(28,28,35,.12)',
};
export const RAD = {sm: 12, md: 20, lg: 32, bubble: '32px 32px 32px 8px', bubbleUser: '32px 32px 8px 32px'};
/** cubic-bezier(0.2,0,0,1) */
export const EASE = Easing.bezier(0.2, 0, 0, 1);

/** the hz small-bubble mark (solid brand), optionally with the "hz" wordmark */
export const Mark: React.FC<{size?: number; word?: boolean; dark?: boolean}> = ({size = 40, word, dark}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.35}}>
    <svg viewBox="0 0 40 32" width={size} height={size * 0.8} aria-hidden="true">
      <path d="M12 0H28A12 12 0 0 1 40 12V20A12 12 0 0 1 28 32H3A3 3 0 0 1 0 29V12A12 12 0 0 1 12 0Z" fill={dark ? '#7366D8' : C.clay} />
    </svg>
    {word ? (
      <span style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: size * 0.95, lineHeight: 1, color: dark ? '#F7F7FA' : C.ink}}>
        h<span style={{color: dark ? '#B5ACF1' : C.clay}}>z</span>
      </span>
    ) : null}
  </div>
);

/** the one big bubble per frame: title container */
export const Bubble: React.FC<{children: React.ReactNode; e?: number; dark?: boolean; size?: number; pad?: string; style?: React.CSSProperties; align?: 'left' | 'center'}> = ({
  children,
  e = 1,
  dark,
  size = 88,
  pad = '40px 64px',
  style,
  align = 'left',
}) => (
  <div
    style={{
      display: 'inline-block',
      background: dark ? C.nightBubble : C.claySoft,
      color: dark ? '#F7F7FA' : C.ink,
      borderRadius: RAD.bubble,
      padding: pad,
      fontFamily: DISPLAY,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.3,
      textAlign: align,
      whiteSpace: 'pre-line',
      opacity: Math.min(1, e * 1.4),
      transform: `scale(${0.94 + 0.06 * e})`,
      transformOrigin: align === 'left' ? '0% 100%' : '50% 100%',
      ...style,
    }}
  >
    {children}
  </div>
);

/** reveal a string character by character from voice line `at` */
export const useType = (text: string, at = 0, delay = 0, cps = 22) => {
  const s = useSince(at, delay);
  const n = Math.max(0, Math.min(text.length, Math.floor((s / 30) * cps)));
  return text.slice(0, n);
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
  <div style={{position: 'absolute', right: 56, top: 44, fontFamily: SANS, fontSize: 20, color: dark ? '#A2A2B0' : C.faint}}>{children}</div>
);

/** big question beat: the narrator asks in the one big bubble, then the frame holds so the viewer can think */
export const Question: React.FC<{q: React.ReactNode; sub?: React.ReactNode; at?: number; dark?: boolean; options?: [string, string]; subAt?: number}> = ({q, sub, at = 0, dark, options, subAt}) => {
  const f = useCurrentFrame();
  const sinceQ = useSince(at);
  const pop = interpolate(sinceQ, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
  const typed = useType(typeof q === 'string' ? q : '', at, 4, 16);
  const e2 = useAt(subAt ?? at, subAt !== undefined ? 0 : 18, 18);
  const ink = dark ? '#F7F7FA' : C.ink;
  const full = typeof q === 'string' ? q : '';
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {dark ? <AbsoluteFill style={{background: C.night}} /> : null}
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48, maxWidth: 1560, marginTop: -40}}>
        <Bubble e={pop} dark={dark} size={84} align="center" pad="44px 72px">
          {typeof q === 'string' ? (
            <span style={{position: 'relative'}}>
              <span style={{visibility: 'hidden'}}>{full}</span>
              <span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap'}}>{typed}</span>
            </span>
          ) : (
            q
          )}
        </Bubble>
        {sub ? <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 400, color: dark ? '#A2A2B0' : C.sub, opacity: e2, transform: `translateY(${(1 - e2) * 16}px)`}}>{sub}</div> : null}
        {options ? (
          <div style={{display: 'flex', gap: 48, marginTop: 8}}>
            {options.map((o, i) => {
              const k = useAt(at, 20 + i * 8, 16);
              return (
                <div
                  key={o}
                  style={{
                    width: 480,
                    padding: '32px 0',
                    borderRadius: RAD.md,
                    background: dark ? '#24242C' : C.paper,
                    border: `2px solid ${dark ? '#464654' : C.lineStrong}`,
                    fontFamily: SANS,
                    fontSize: 48,
                    fontWeight: 500,
                    color: ink,
                    textAlign: 'center',
                    opacity: k,
                    transform: `translateY(${(1 - k) * 24}px)`,
                  }}
                >
                  <span style={{color: dark ? C.brandLight : C.clay, fontWeight: 700, marginRight: 16}}>{i === 0 ? 'A' : 'B'}</span>
                  {o}
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{display: 'flex', gap: 16, opacity: pop}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{width: 12, height: 12, borderRadius: 12, background: dark ? C.brandLight : C.clay, opacity: 0.25 + 0.75 * Math.max(0, Math.sin((f - k * 7) / 7))}} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- backgrounds: flat white, nothing else ----------
export const Paper: React.FC<{night?: number}> = ({night = 0}) => (
  <AbsoluteFill style={{background: C.bg}}>{night > 0 ? <AbsoluteFill style={{background: C.night, opacity: night}} /> : null}</AbsoluteFill>
);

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
}> = ({src, w, h, radius = RAD.lg, zoom = [1, 1.04], origin = '50% 50%', gif, fit = 'cover', pos = '50% 50%', style}) => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const k = interpolate(f, [0, Math.max(60, dur)], zoom, {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        overflow: 'hidden',
        position: 'relative',
        background: C.bg,
        border: radius > 0 ? `2px solid ${C.line}` : undefined,
        boxSizing: 'border-box',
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
  size = 96,
  color = C.ink,
  align = 'center',
  delay = 0,
}) => {
  const e = useEnter(delay, 20);
  const e2 = useEnter(delay + 8, 20);
  return (
    <div style={{textAlign: align, fontFamily: DISPLAY}}>
      {kicker ? <div style={{fontFamily: SANS, fontSize: 28, color: C.clay, fontWeight: 500, opacity: e, marginBottom: 24}}>{kicker}</div> : null}
      <div style={{fontSize: size, fontWeight: 700, color, lineHeight: 1.25, opacity: e, transform: `translateY(${(1 - e) * 32}px)`}}>{title}</div>
      {sub ? <div style={{fontFamily: SANS, fontSize: 36, color: C.sub, marginTop: 24, opacity: e2, transform: `translateY(${(1 - e2) * 16}px)`, lineHeight: 1.6}}>{sub}</div> : null}
    </div>
  );
};

export const Card: React.FC<{children: React.ReactNode; w?: number; h?: number; p?: number; style?: React.CSSProperties; e?: number; dark?: boolean}> = ({children, w, h, p = 48, style, e = 1, dark}) => (
  <div
    style={{
      width: w,
      height: h,
      background: dark ? C.term : C.paper,
      color: dark ? C.termText : C.ink,
      borderRadius: RAD.lg,
      padding: p,
      border: `2px solid ${dark ? C.term : C.line}`,
      fontFamily: SANS,
      opacity: e,
      transform: `translateY(${(1 - e) * 28}px)`,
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
