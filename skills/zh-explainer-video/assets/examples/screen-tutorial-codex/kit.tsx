/** Rex review: shared building blocks in the hz design system (screenshot zoomer, cards, labels, key caps). */
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, SANS, DISPLAY, MONO, SH, RAD, EASE, useAt, useScene, useType, Pic, Bubble} from './theme';

export type R = [number, number, number, number]; // x, y, w, h in source pixels
const SW = 3024;
const SH_ = 1734;
export const FULL: R = [0, 0, SW, SH_];

const ez = (f: number, start: number, len = 30) =>
  interpolate(f, [start, start + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

/**
 * A real Rex screenshot inside a floating frame, with camera moves keyed to voice lines.
 * keys: [lineIdx, rect, delayFrames?] — camera eases to rect when that line starts.
 * hl:   [lineIdx, rect, color?] — a solid outline drawn around rect (source px) from that line on.
 */
export const Shot: React.FC<{
  src: string;
  keys?: [number, R, number?][];
  hl?: [number, R, string?][];
  w?: number;
  h?: number;
  srcW?: number;
  srcH?: number;
  children?: React.ReactNode;
  dim?: number;
  seq?: {dir: string; n: number; a?: number; b?: number; i0?: number; i1?: number};
  mb?: number;
  dx?: number;
}> = ({src, keys = [[0, FULL]], hl = [], w = 1600, h = 880, srcW = SW, srcH = SH_, children, dim = 0, seq, mb = 120, dx = 0}) => {
  const f = useCurrentFrame();
  const {lines, dur} = useScene();
  if (seq) {
    const t0 = seq.a !== undefined ? lines[seq.a] ?? 0 : 0;
    const t1 = seq.b !== undefined ? lines[seq.b] ?? dur : dur;
    const i0 = seq.i0 ?? 0, i1 = seq.i1 ?? seq.n - 1;
    const p = Math.max(0, Math.min(1, (f - t0) / Math.max(1, t1 - t0)));
    src = `f/${seq.dir}/${String(Math.round(i0 + (i1 - i0) * p)).padStart(3, '0')}.jpg`;
  }
  const ks = keys.map(([i, r, d]) => ({t: (lines[i] ?? 0) + (d ?? 0), r}));
  let r: R = ks[0].r;
  for (let k = 1; k < ks.length; k++) {
    const p = ez(f, ks[k].t - 6);
    r = r.map((v, j) => v + (ks[k].r[j] - v) * p) as R;
  }
  const drift = 1 + 0.008 * Math.sin(f / 110);
  const s = Math.min(w / r[2], h / r[3]) * drift;
  const clamp = (t: number, view: number, full: number) => (full >= view ? Math.min(0, Math.max(view - full, t)) : (view - full) / 2);
  const tx = clamp(w / 2 - (r[0] + r[2] / 2) * s, w, srcW * s);
  const ty = clamp(h / 2 - (r[1] + r[3] / 2) * s, h, srcH * s);
  const e = useAt(0, 0, 18);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          width: w,
          height: h,
          borderRadius: RAD.lg,
          overflow: 'hidden',
          position: 'relative',
          background: C.term,
          boxShadow: SH.lg,
          opacity: e,
          transform: `translate(${dx}px, ${(1 - e) * 24}px)`,
          marginBottom: mb,
        }}
      >
        <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: srcW, height: srcH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}} />
        {hl.map(([i, b, col], k) => {
          const since = f - (lines[i] ?? 0);
          const a = interpolate(since, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: tx + b[0] * s - 8,
                top: ty + b[1] * s - 8,
                width: b[2] * s + 16,
                height: b[3] * s + 16,
                borderRadius: RAD.sm,
                border: `4px solid ${col ?? C.brandLight}`,
                opacity: a,
              }}
            />
          );
        })}
        {dim > 0 ? <AbsoluteFill style={{background: '#000', opacity: dim}} /> : null}
        {children}
      </div>
    </AbsoluteFill>
  );
};

/** floating label, positioned in 1920x1080 space */
export const Callout: React.FC<{at: number; x: number; y: number; children: React.ReactNode; tone?: string; size?: number; delay?: number; dark?: boolean}> = ({
  at,
  x,
  y,
  children,
  tone = C.clay,
  size = 38,
  delay = 6,
  dark,
}) => {
  const e = useAt(at, delay, 16);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 32px',
        borderRadius: RAD.md,
        background: dark ? C.term : C.paper,
        color: dark ? C.termText : C.ink,
        border: `2px solid ${dark ? '#464654' : C.line}`,
        fontFamily: SANS,
        fontSize: size,
        fontWeight: 500,
        boxShadow: SH.md,
        opacity: e,
        transform: `translateY(${(1 - e) * 16}px)`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{width: 12, height: 12, borderRadius: 12, background: tone, flex: 'none'}} />
      {children}
    </div>
  );
};

/** dark terminal card with lines that appear on given voice lines */
export const TermCard: React.FC<{
  title?: string;
  rows: {t: string; c?: string; at?: number; d?: number; b?: boolean}[];
  w?: number;
  font?: number;
  style?: React.CSSProperties;
}> = ({title = 'zsh', rows, w = 1500, font = 34, style}) => {
  const e = useAt(0, 0, 18);
  const f = useCurrentFrame();
  return (
    <div style={{width: w, borderRadius: RAD.lg, background: C.term, boxShadow: SH.lg, overflow: 'hidden', opacity: e, transform: `translateY(${(1 - e) * 24}px)`, ...style}}>
      <div style={{height: 56, background: C.termBar, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12}}>
        {[0, 1, 2].map((c) => (
          <div key={c} style={{width: 14, height: 14, borderRadius: 14, background: '#464654'}} />
        ))}
        <div style={{flex: 1, textAlign: 'center', fontFamily: SANS, fontSize: 22, color: C.termDim, marginRight: 80}}>{title}</div>
      </div>
      <div style={{padding: '24px 40px 32px', fontFamily: MONO, fontSize: font, lineHeight: 1.6, color: C.termText}}>
        {rows.map((r, k) => {
          const a = useAt(r.at ?? 0, r.d ?? k * 5, 12);
          return (
            <div key={k} style={{color: r.c ?? C.termText, fontWeight: r.b ? 700 : 400, opacity: a, transform: `translateX(${(1 - a) * -12}px)`, whiteSpace: 'pre-wrap'}}>
              {r.t}
            </div>
          );
        })}
        <span style={{display: 'inline-block', width: font * 0.55, height: font * 1.05, background: C.brandLight, opacity: f % 30 < 15 ? 0.9 : 0, verticalAlign: 'middle'}} />
      </div>
    </div>
  );
};

const toneStyle = (tone: string) =>
  tone === C.clay
    ? {background: C.claySoft, color: C.clayDeep}
    : tone === C.olive
      ? {background: C.oliveSoft, color: C.oliveText}
      : tone === C.red
        ? {background: C.redSoft, color: C.redText}
        : {background: C.muted, color: C.ink};

/** hz tag/label: flat fill, no outline, no shadow */
export const Pill: React.FC<{children: React.ReactNode; e?: number; tone?: string; size?: number; style?: React.CSSProperties}> = ({children, e = 1, tone = C.clay, size = 34, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 28px',
      borderRadius: RAD.sm,
      ...toneStyle(tone),
      fontFamily: SANS,
      fontSize: size,
      fontWeight: 500,
      whiteSpace: 'nowrap',
      opacity: e,
      transform: `translateY(${(1 - e) * 16}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Key: React.FC<{k: string; size?: number}> = ({k, size = 70}) => (
  <div
    style={{
      minWidth: size,
      height: size,
      padding: '0 18px',
      borderRadius: RAD.md,
      background: C.paper,
      border: `2px solid ${C.lineStrong}`,
      borderBottomWidth: 6,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: SANS,
      fontSize: size * 0.46,
      fontWeight: 500,
      color: C.ink,
      boxSizing: 'border-box',
    }}
  >
    {k}
  </div>
);

/** full-frame line illustration (white background) + one big bubble title on the left; l2 is typed out */
export const IlluTitle: React.FC<{src: string; side?: 'left' | 'right'; l1: React.ReactNode; l2?: React.ReactNode; at2?: number; top?: number; zoom?: [number, number]; size?: number; dx?: number; origin?: string}> = ({
  src,
  origin = '50% 50%',
  dx = 0,
  l1,
  l2,
  at2,
  top = 300,
  zoom = [1.0, 1.05],
  size = 88,
}) => {
  const a = useAt(0, 6, 20);
  const at = at2 ?? 0;
  const delay = at2 === undefined ? 16 : 0;
  const b = useAt(at, delay, 12);
  const text = typeof l2 === 'string' ? l2 : '';
  const typed = useType(text, at, delay + 4, 14);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <AbsoluteFill style={{transform: `translateX(${dx}px)`}}>
        <Pic src={src} w={1920} h={1080} radius={0} zoom={zoom} origin={origin} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 112, top, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 32}}>
        <div style={{fontFamily: DISPLAY, fontSize: size * 0.6, fontWeight: 700, color: C.ink, opacity: a, transform: `translateY(${(1 - a) * 20}px)`}}>{l1}</div>
        {l2 ? (
          <Bubble e={b} size={size}>
            {text ? (
              <span style={{position: 'relative', display: 'inline-block'}}>
                <span style={{visibility: 'hidden'}}>{text}</span>
                <span style={{position: 'absolute', left: 0, top: 0}}>{typed}</span>
              </span>
            ) : (
              l2
            )}
          </Bubble>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** quote card used for X replies (neutral card, not a platform mock-up) */
export const QuoteCard: React.FC<{who: string; text: React.ReactNode; zh?: React.ReactNode; at?: number; w?: number; tone?: string; style?: React.CSSProperties}> = ({who, text, zh, at = 0, w = 1300, style}) => {
  const e = useAt(at, 0, 18);
  const z = useAt(at, 14, 18);
  return (
    <div style={{width: w, background: C.paper, borderRadius: RAD.lg, padding: '40px 48px', border: `2px solid ${C.line}`, boxSizing: 'border-box', opacity: e, transform: `translateY(${(1 - e) * 24}px)`, ...style}}>
      <div style={{fontFamily: SANS, fontSize: 28, fontWeight: 400, color: C.faint}}>{who}</div>
      <div style={{fontFamily: SANS, fontSize: 44, fontWeight: 500, color: C.ink, marginTop: 16, lineHeight: 1.4}}>{text}</div>
      {zh ? <div style={{fontFamily: SANS, fontSize: 34, color: C.clay, marginTop: 16, opacity: z, fontWeight: 500}}>{zh}</div> : null}
    </div>
  );
};

export const popAt = (since: number) => spring({frame: since, fps: 30, config: {damping: 200, mass: 0.6}, durationInFrames: 12});
