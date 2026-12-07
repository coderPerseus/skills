/** Tailscale intro: devices, logo tiles, phone frame, toggles, connection lines — hz line style. */
import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, SANS, DISPLAY, MONO, RAD, SH, EASE} from './theme';

export const DARK = {bg: '#121216', card: '#1C1C23', bar: '#24242C', line: '#2E2E38', strong: '#464654', text: '#F7F7FA', sub: '#A2A2B0'};

/** 0→1 with overshoot, for "slam" entrances */
export const slamP = (s: number) => (s < 0 ? 0 : spring({frame: s, fps: 30, config: {damping: 13, mass: 0.55, stiffness: 190}}));
/** decaying shake offset after an impact at s=0 */
export const shake = (s: number, amp = 14) => (s < 0 || s > 12 ? 0 : Math.sin(s * 2.7) * amp * (1 - s / 12));
export const lin = (s: number, a: number, b: number) => interpolate(s, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE});
export const sp = (s: number, dur = 16) => (s < 0 ? 0 : spring({frame: s, fps: 30, config: {damping: 200, mass: 0.6}, durationInFrames: dur}));

// ---------- logos ----------
export type LogoKey = 'claude' | 'codex' | 'pi' | 'tailscale' | 'rex' | 'ghostty' | 'chatgpt';
const FILES: Partial<Record<LogoKey, string>> = {claude: 'logos/claude.png', tailscale: 'logos/tailscale.png', rex: 'logos/rex.png', ghostty: 'logos/ghostty.png', chatgpt: 'logos/chatgpt.png'};

/** app-icon style tile. Codex and Pi have no local icon, so they are plain text tiles in the same footprint. */
export const Logo: React.FC<{k: LogoKey; size: number; style?: React.CSSProperties}> = ({k, size, style}) => {
  const f = FILES[k];
  if (f) return <Img src={staticFile(f)} style={{width: size, height: size, display: 'block', ...style}} />;
  const inner = size * 0.8;
  return (
    <div style={{width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
      <div
        style={{
          width: inner,
          height: inner,
          borderRadius: inner * 0.225,
          background: k === 'codex' ? '#F7F7FA' : '#1C1C23',
          border: `${Math.max(2, size / 90)}px solid ${k === 'codex' ? C.lineStrong : '#464654'}`,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: k === 'codex' ? MONO : DISPLAY,
          fontWeight: 700,
          fontSize: k === 'codex' ? inner * 0.34 : inner * 0.5,
          color: k === 'codex' ? C.ink : '#F7F7FA',
          letterSpacing: k === 'codex' ? -inner * 0.01 : 0,
        }}
      >
        {k === 'codex' ? '>_' : 'π'}
      </div>
    </div>
  );
};

// ---------- devices (line drawings; children render inside the screen) ----------
type Dev = {w: number; dark?: boolean; children?: React.ReactNode; style?: React.CSSProperties; label?: React.ReactNode};
const ink = (dark?: boolean) => (dark ? DARK.sub : C.ink);
const fillOf = (dark?: boolean) => (dark ? DARK.card : '#fff');
const Label: React.FC<{dark?: boolean; children: React.ReactNode; size?: number}> = ({dark, children, size = 30}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 16, textAlign: 'center', fontFamily: SANS, fontSize: size, fontWeight: 500, color: dark ? DARK.text : C.ink, whiteSpace: 'nowrap'}}>{children}</div>
);

export const Laptop: React.FC<Dev> = ({w, dark, children, style, label}) => {
  const h = w * 0.66;
  const u = w / 100;
  return (
    <div style={{position: 'relative', width: w, height: h, ...style}}>
      <svg width={w} height={h} viewBox="0 0 100 66" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect x="10" y="1" width="80" height="56" rx="3.5" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M1 58.5 H99 L95 65 H5 Z" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 13 * u, top: 4 * u, width: 74 * u, height: 50 * u, overflow: 'hidden', borderRadius: u * 1.2, background: dark ? DARK.bg : C.subtle}}>{children}</div>
      {label ? <Label dark={dark}>{label}</Label> : null}
    </div>
  );
};

export const Desktop: React.FC<Dev> = ({w, dark, children, style, label}) => {
  const h = w * 0.8;
  const u = w / 100;
  return (
    <div style={{position: 'relative', width: w, height: h, ...style}}>
      <svg width={w} height={h} viewBox="0 0 100 80" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <rect x="1" y="1" width="98" height="61" rx="3.5" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" />
        <path d="M43 62 L41 74 H59 L57 62" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <rect x="31" y="74" width="38" height="4.5" rx="2" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div style={{position: 'absolute', left: 4 * u, top: 4 * u, width: 92 * u, height: 55 * u, overflow: 'hidden', borderRadius: u, background: dark ? DARK.bg : C.subtle}}>{children}</div>
      {label ? <Label dark={dark}>{label}</Label> : null}
    </div>
  );
};

export const Server: React.FC<Dev & {f?: number}> = ({w, dark, style, label}) => {
  const f = useCurrentFrame();
  const h = w * 1.2;
  return (
    <div style={{position: 'relative', width: w, height: h, ...style}}>
      <svg width={w} height={h} viewBox="0 0 70 84" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="1" y={1 + i * 28} width="68" height="24" rx="4" fill={fillOf(dark)} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" />
            <circle cx="11" cy={13 + i * 28} r="2.6" fill={(Math.floor(f / 8) + i) % 3 === 0 ? C.brandLight : dark ? DARK.strong : C.lineStrong} />
            <circle cx="19" cy={13 + i * 28} r="2.6" fill={C.olive} opacity={0.85} />
            <line x1="34" x2="60" y1={13 + i * 28} y2={13 + i * 28} stroke={ink(dark)} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </g>
        ))}
      </svg>
      {label ? <Label dark={dark}>{label}</Label> : null}
    </div>
  );
};

export const Phone: React.FC<Dev & {light?: boolean}> = ({w, dark, children, style, label, light}) => {
  const h = w * 2.05;
  const u = w / 50;
  return (
    <div style={{position: 'relative', width: w, height: h, ...style}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 8 * u, background: dark ? DARK.card : '#fff', border: `${Math.max(3, u * 1.1)}px solid ${ink(dark)}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: 2.6 * u, top: 2.6 * u, right: 2.6 * u, bottom: 2.6 * u, borderRadius: 6 * u, overflow: 'hidden', background: light ? '#fff' : DARK.bg}}>{children}</div>
      <div style={{position: 'absolute', left: '50%', top: 4.2 * u, width: 13 * u, height: 3.6 * u, marginLeft: -6.5 * u, borderRadius: 4 * u, background: '#000'}} />
      {label ? <Label dark={dark}>{label}</Label> : null}
    </div>
  );
};

// ---------- terminal content ----------
const CODE: Record<string, string[]> = {
  claude: ['> 给结账页加上 Apple Pay', '● Read(src/checkout.tsx)', '● Grep("usePayment")', '● Update(src/pay.ts)', '  +12 −3', '● Bash(pnpm test)', '  ✓ 24 passed', '● Write(src/applePay.tsx)', '  wiring payment intent…', '● Read(README.md)'],
  codex: ['codex › 修复登录超时', '• exploring repo', '• open auth/session.go', '• patch: retry 3x', '  ✓ go test ./...', '• open api/client.go', '• patch: ctx timeout', '  ✓ build ok', '• summarize changes'],
  pi: ['pi › 迁移数据库脚本', '→ read schema.sql', '→ edit migrate.py', '→ run migrate --dry', '  ok 14 tables', '→ run tests', '  ok 31 passed', '→ write notes.md', '→ done'],
};
const COLOR = (t: string) => (t.includes('✓') || t.includes(' ok') ? '#5FC795' : t.startsWith('>') || t.includes('›') ? C.brandLight : t.startsWith('  ') ? DARK.sub : DARK.text);

/** compact dark terminal window with a logo in the title bar and auto-scrolling agent output */
export const AgentTerm: React.FC<{k: 'claude' | 'codex' | 'pi'; name: string; w: number; h: number; speed?: number; font?: number; bar?: boolean; style?: React.CSSProperties}> = ({k, name, w, h, speed = 7, font, bar = true, style}) => {
  const f = useCurrentFrame();
  const fs = font ?? Math.round(w / 21);
  const lines = CODE[k];
  const lh = fs * 1.55;
  const n = Math.floor(f / speed);
  const shown = Array.from({length: Math.ceil(h / lh) + 2}).map((_, i) => lines[(n + i) % lines.length]);
  const sub = ((f % speed) / speed) * lh;
  const bh = bar ? Math.round(fs * 2.3) : 0;
  return (
    <div style={{width: w, height: h, borderRadius: Math.min(RAD.lg, w / 16), background: DARK.card, border: `2px solid ${DARK.strong}`, overflow: 'hidden', boxSizing: 'border-box', position: 'relative', ...style}}>
      {bar ? (
        <div style={{height: bh, background: DARK.bar, display: 'flex', alignItems: 'center', gap: fs * 0.5, padding: `0 ${fs * 0.7}px`}}>
          <Logo k={k} size={bh * 0.92} />
          <span style={{fontFamily: SANS, fontWeight: 500, fontSize: fs * 1.05, color: DARK.text}}>{name}</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: fs * 0.8, right: fs * 0.6, top: bh + fs * 0.4, bottom: 0, overflow: 'hidden'}}>
        <div style={{transform: `translateY(${-sub}px)`}}>
          {shown.map((t, i) => (
            <div key={i} style={{fontFamily: MONO, fontSize: fs, lineHeight: `${lh}px`, color: COLOR(t), whiteSpace: 'nowrap'}}>
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ---------- lines between points (SVG overlay in 1920x1080) ----------
export type P = [number, number];
/** a line that draws itself (p 0→1); dashed lines can flow */
export const Wire: React.FC<{a: P; b: P; p: number; color?: string; width?: number; dash?: boolean; flow?: boolean; curve?: number}> = ({a, b, p, color = C.clay, width = 4, dash, flow, curve = 0}) => {
  const f = useCurrentFrame();
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const cx = mx - (dy / len) * curve;
  const cy = my + (dx / len) * curve;
  const d = `M${a[0]} ${a[1]} Q${cx} ${cy} ${b[0]} ${b[1]}`;
  const L = len * (1 + Math.abs(curve) / len) + 20;
  if (p <= 0) return null;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - p)} opacity={dash ? 0.35 : 1} />
      {dash && p >= 1 ? <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="2 22" strokeDashoffset={flow ? -f * 2.4 : 0} /> : null}
    </g>
  );
};

/** small dot travelling along a straight segment, looping */
export const Packet: React.FC<{a: P; b: P; t: number; color?: string; r?: number}> = ({a, b, t, color = C.clay, r = 9}) => {
  const u = ((t % 1) + 1) % 1;
  return <circle cx={a[0] + (b[0] - a[0]) * u} cy={a[1] + (b[1] - a[1]) * u} r={r} fill={color} />;
};

export const Lock: React.FC<{size?: number; color?: string; bg?: string}> = ({size = 40, color = C.clay, bg = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <circle cx="12" cy="12" r="12" fill={bg} />
    <rect x="6.5" y="10.5" width="11" height="8" rx="2" fill={color} />
    <path d="M9 10.5 V8.5 a3 3 0 0 1 6 0 V10.5" fill="none" stroke={color} strokeWidth="2" />
  </svg>
);

export const Cross: React.FC<{size?: number; color?: string; e?: number}> = ({size = 64, color = C.red, e = 1}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', opacity: e, transform: `scale(${0.6 + 0.4 * e})`}}>
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M8 8 L16 16 M16 8 L8 16" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
export const Check: React.FC<{size?: number; color?: string; e?: number}> = ({size = 64, color = C.olive, e = 1}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', opacity: e, transform: `scale(${0.6 + 0.4 * e})`}}>
    <circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7 12.5 L10.5 16 L17 9" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** iOS/macOS-like switch in hz colours; on goes 0→1 */
export const Toggle: React.FC<{on: number; size?: number; dark?: boolean}> = ({on, size = 96, dark}) => {
  const h = size * 0.6;
  const k = h - 8;
  const off = dark ? DARK.strong : C.lineStrong;
  return (
    <div style={{width: size, height: h, borderRadius: h, background: on > 0.5 ? C.clay : off, position: 'relative', transition: 'none'}}>
      <div style={{position: 'absolute', top: 4, left: 4 + (size - k - 8) * on, width: k, height: k, borderRadius: k, background: '#fff', boxShadow: SH.sm}} />
    </div>
  );
};

/** avatar in a circle */
export const Avatar: React.FC<{src: string; size: number; ring?: string; style?: React.CSSProperties}> = ({src, size, ring, style}) => (
  <div style={{width: size, height: size, borderRadius: size, overflow: 'hidden', border: ring ? `${Math.max(4, size / 40)}px solid ${ring}` : undefined, boxSizing: 'border-box', flex: 'none', ...style}}>
    <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

/** big number + label, used for "01 / 02 / 03" chapter beats */
export const Num: React.FC<{n: string; e: number; dark?: boolean}> = ({n, e, dark}) => (
  <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 150, lineHeight: 1, color: dark ? C.brandLight : C.clay, opacity: e, transform: `translateY(${(1 - e) * 30}px)`}}>{n}</div>
);

/** text with every 🪜 swapped for the ladder emoji image, sized to the font */
export const Ladder: React.FC<{size?: number}> = ({size = 40}) => (
  <Img src={staticFile('logos/ladder.png')} style={{height: size, width: 'auto', display: 'inline-block', verticalAlign: '-0.15em', margin: '0 0.08em'}} />
);
export const withLadder = (t: string, size = 40): React.ReactNode =>
  t.includes('🪜') ? t.split('🪜').flatMap((p, i) => (i === 0 ? [p] : [<Ladder key={i} size={size} />, p])) : t;

export const ease3 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
