import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, SANS, MONO} from './theme';

let BOT_ID = 0;
/** small robot matching the illustrations: big cream head, glossy dark visor, glowing orange eyes, small body */
export const Bot: React.FC<{size?: number; sleep?: boolean; look?: number; hue?: string; bob?: boolean; style?: React.CSSProperties}> = ({size = 120, sleep, look = 0, hue = C.clay, bob = true, style}) => {
  const f = useCurrentFrame();
  const id = React.useMemo(() => `bot${BOT_ID++}`, []);
  const by = bob ? Math.sin(f / 9) * 2 : 0;
  const blink = !sleep && f % 110 > 105;
  const eye = '#FF9A62';
  const lx = look * 3.5;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{overflow: 'visible', ...style}}>
      <defs>
        <radialGradient id={`${id}c`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFEFA" />
          <stop offset="70%" stopColor="#F4ECDD" />
          <stop offset="100%" stopColor="#E3D6C0" />
        </radialGradient>
        <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3A3840" />
          <stop offset="100%" stopColor="#141317" />
        </linearGradient>
        <filter id={`${id}g`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <ellipse cx="50" cy="116" rx={24 - by} ry="3.6" fill="rgba(60,40,20,0.16)" />
      <g transform={`translate(0 ${by})`}>
        {/* feet */}
        <ellipse cx="40" cy="108" rx="8" ry="4.8" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2" />
        <ellipse cx="60" cy="108" rx="8" ry="4.8" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2" />
        {/* arms */}
        <rect x="18" y="80" width="11" height="20" rx="5.5" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2" transform="rotate(18 23 82)" />
        <rect x="71" y="80" width="11" height="20" rx="5.5" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2" transform="rotate(-18 77 82)" />
        {/* body */}
        <path d="M30 84 C30 72 70 72 70 84 L68 100 C66 108 34 108 32 100 Z" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2.2" />
        <circle cx="50" cy="91" r="4.2" fill={hue} />
        <circle cx="48.8" cy="89.6" r="1.3" fill="#fff" opacity="0.7" />
        {/* antenna */}
        <path d="M50 12 L50 3" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="50" cy="3" r="5" fill={hue} filter={`url(#${id}g)`} opacity="0.6" />
        <circle cx="50" cy="3" r="4.2" fill={hue} stroke={C.ink} strokeWidth="1.6" />
        <circle cx="48.6" cy="1.6" r="1.3" fill="#fff" opacity="0.8" />
        {/* ears */}
        <rect x="11" y="34" width="8" height="16" rx="4" fill={hue} stroke={C.ink} strokeWidth="1.8" />
        <rect x="81" y="34" width="8" height="16" rx="4" fill={hue} stroke={C.ink} strokeWidth="1.8" />
        {/* head */}
        <circle cx="50" cy="42" r="32" fill={`url(#${id}c)`} stroke={C.ink} strokeWidth="2.4" />
        {/* visor */}
        <rect x="24" y="28" width="52" height="32" rx="15" fill={`url(#${id}v)`} />
        <path d="M30 34 C34 30 44 29.5 52 30" stroke="#fff" strokeOpacity="0.22" strokeWidth="3" fill="none" strokeLinecap="round" />
        {sleep ? (
          <>
            <path d={`M33 45 q5 5 10 0`} stroke={eye} strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <path d={`M57 45 q5 5 10 0`} stroke={eye} strokeWidth="3.4" fill="none" strokeLinecap="round" />
          </>
        ) : blink ? (
          <>
            <line x1={34 + lx} y1="45" x2={44 + lx} y2="45" stroke={eye} strokeWidth="3.4" strokeLinecap="round" />
            <line x1={56 + lx} y1="45" x2={66 + lx} y2="45" stroke={eye} strokeWidth="3.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx={39 + lx} cy="44" r="7.5" fill={eye} filter={`url(#${id}g)`} opacity="0.55" />
            <circle cx={61 + lx} cy="44" r="7.5" fill={eye} filter={`url(#${id}g)`} opacity="0.55" />
            <circle cx={39 + lx} cy="44" r="5.4" fill={eye} />
            <circle cx={61 + lx} cy="44" r="5.4" fill={eye} />
            <circle cx={37.4 + lx} cy="42.2" r="1.6" fill="#fff" opacity="0.9" />
            <circle cx={59.4 + lx} cy="42.2" r="1.6" fill="#fff" opacity="0.9" />
          </>
        )}
      </g>
    </svg>
  );
};

export const FolderIcon: React.FC<{size?: number; color?: string; label?: string}> = ({size = 90, color = C.clay, label}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
    <svg width={size} height={size * 0.8} viewBox="0 0 100 80">
      <path d="M4 14 a6 6 0 0 1 6 -6 h26 l8 9 h46 a6 6 0 0 1 6 6 v47 a6 6 0 0 1 -6 6 h-80 a6 6 0 0 1 -6 -6z" fill={color} />
      <path d="M4 26 h92 v44 a6 6 0 0 1 -6 6 h-80 a6 6 0 0 1 -6 -6z" fill={color} opacity="0.85" />
    </svg>
    {label ? <div style={{fontFamily: MONO, fontSize: size * 0.2, color: C.ink}}>{label}</div> : null}
  </div>
);

export const FileIcon: React.FC<{size?: number; color?: string; lines?: number; mark?: 'ok' | 'q' | 'x' | null}> = ({size = 70, color = C.paper, lines = 4, mark}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 80 100" style={{overflow: 'visible'}}>
    <path d="M6 4 h48 l20 20 v70 a4 4 0 0 1 -4 4 h-64 a4 4 0 0 1 -4 -4 v-86 a4 4 0 0 1 4 -4z" fill={color} stroke={C.ink} strokeWidth="2.5" />
    <path d="M54 4 v20 h20" fill="none" stroke={C.ink} strokeWidth="2.5" />
    {Array.from({length: lines}).map((_, i) => (
      <line key={i} x1="16" x2={i % 2 ? 52 : 62} y1={40 + i * 12} y2={40 + i * 12} stroke={C.faint} strokeWidth="4" strokeLinecap="round" />
    ))}
    {mark ? (
      <g transform="translate(66 86)">
        <circle r="15" fill={mark === 'ok' ? C.olive : mark === 'q' ? '#E0A030' : C.red} />
        <text textAnchor="middle" y="7" fontSize="20" fontWeight="900" fill="#fff" fontFamily={SANS}>
          {mark === 'ok' ? '✓' : mark === 'q' ? '?' : '✕'}
        </text>
      </g>
    ) : null}
  </svg>
);

export const Sticky: React.FC<{text: string; w?: number; rot?: number; color?: string; size?: number; style?: React.CSSProperties}> = ({text, w = 220, rot = 0, color = '#F7E7B4', size = 26, style}) => (
  <div
    style={{
      width: w,
      padding: '18px 18px 22px',
      background: color,
      transform: `rotate(${rot}deg)`,
      boxShadow: '0 10px 24px rgba(60,40,20,0.14)',
      fontFamily: SANS,
      fontSize: size,
      fontWeight: 600,
      color: C.ink,
      lineHeight: 1.35,
      borderRadius: 4,
      ...style,
    }}
  >
    {text}
  </div>
);

/** speech bubble */
export const Bubble: React.FC<{children: React.ReactNode; w?: number; tone?: 'light' | 'clay' | 'red' | 'olive'; tail?: 'left' | 'bottom' | 'none'; style?: React.CSSProperties; size?: number}> = ({children, w, tone = 'light', tail = 'bottom', style, size = 30}) => {
  const bg = tone === 'light' ? '#fff' : tone === 'clay' ? C.claySoft : tone === 'red' ? C.redSoft : C.oliveSoft;
  return (
    <div style={{position: 'relative', width: w, ...style}}>
      <div style={{background: bg, borderRadius: 22, padding: '16px 24px', fontFamily: SANS, fontSize: size, fontWeight: 600, color: C.ink, boxShadow: '0 10px 30px rgba(60,40,20,0.14)', lineHeight: 1.4}}>{children}</div>
      {tail === 'bottom' ? (
        <div style={{position: 'absolute', left: 40, bottom: -14, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `16px solid ${bg}`}} />
      ) : tail === 'left' ? (
        <div style={{position: 'absolute', left: -14, top: 22, width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderRight: `16px solid ${bg}`}} />
      ) : null}
    </div>
  );
};
