/** Tailscale intro — one component per script scene, keyed to voice lines via useAt/useSince. */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, SANS, DISPLAY, MONO, RAD, SH, Bubble, Question, Cuts, useAt, useSince, useScene, Mark, Center} from './theme';
import {Shot, Callout, TermCard, Pill, R} from './kit';
import {Ladder, withLadder, DARK, Logo, Laptop, Desktop, Server, Phone, AgentTerm, Wire, Packet, Lock, Cross, Check, Toggle, Avatar, Num, slamP, shake, lin, sp, P, LogoKey} from './net';

const Dark: React.FC<{o?: number}> = ({o = 1}) => <AbsoluteFill style={{background: DARK.bg, opacity: o}} />;
const Abs: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, ...style}}>{children}</div>
);
/** absolutely placed element centred on (x, y) */
const At: React.FC<{x: number; y: number; children: React.ReactNode; s?: number; o?: number; r?: number}> = ({x, y, children, s = 1, o = 1, r = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`, opacity: o}}>{children}</div>
);
const SVG: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);
const Title: React.FC<{children: React.ReactNode; e: number; dark?: boolean; size?: number}> = ({children, e, dark, size = 44}) => (
  <div style={{fontFamily: SANS, fontWeight: 500, fontSize: size, color: dark ? DARK.text : C.ink, opacity: e, transform: `translateY(${(1 - e) * 16}px)`, whiteSpace: 'nowrap'}}>{children}</div>
);

// =====================================================================================
// HOOK
// =====================================================================================
type Rect = [number, number, number, number];
const mixR = (a: Rect, b: Rect, p: number) => a.map((v, i) => v + (b[i] - v) * p) as Rect;
const TERMS: {k: 'claude' | 'codex' | 'pi'; name: string; slam: number; A: Rect; B: Rect}[] = [
  {k: 'claude', name: 'Claude Code', slam: 0, A: [90, 250, 560, 400], B: [208, 291, 385, 260]},
  {k: 'codex', name: 'Codex', slam: 66, A: [680, 250, 560, 400], B: [739, 269, 442, 264]},
  {k: 'pi', name: 'Pi', slam: 98, A: [1270, 250, 560, 400], B: [1290, 262, 400, 262]},
];

const HookAgents: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = useSince(1);
  const s2 = useSince(2);
  const s3 = useSince(3);
  const p1 = lin(s1, 0, 16);
  const p3 = lin(s3, 0, 18);
  // world camera for line 3: shrink and shift left to make room for the phone
  const cam = `translate(${-170 * p3}px, ${-40 * p3}px) scale(${1 - 0.14 * p3})`;
  let sh = 0;
  TERMS.forEach((t) => (sh += shake(f - t.slam, 12)));
  const dev = p1;
  const wire = lin(s2, 0, 20);
  const steps = ['写代码', '跑测试', '部署上线'];
  return (
    <AbsoluteFill>
      <Dark />
      {/* faint dot grid */}
      <AbsoluteFill style={{backgroundImage: `radial-gradient(${DARK.line} 2px, transparent 2px)`, backgroundSize: '48px 48px', opacity: 0.7}} />
      <AbsoluteFill style={{transform: `translate(${sh}px, ${sh * 0.4}px)`}}>
        <AbsoluteFill style={{transform: cam, transformOrigin: '960px 450px'}}>
          {/* devices fade in around the shrinking terminals */}
          <div style={{opacity: dev}}>
            <Laptop w={520} dark style={{position: 'absolute', left: 140, top: 270}} label="MacBook" />
            <Desktop w={480} dark style={{position: 'absolute', left: 720, top: 250}} label="台式机" />
            <Server w={150} dark style={{position: 'absolute', left: 1720, top: 360}} label="云服务器" />
          </div>
          <SVG>
            <Wire a={[400, 660]} b={[960, 690]} p={wire} color={C.brandLight} width={5} curve={-70} dash flow />
            <Wire a={[960, 690]} b={[1640, 660]} p={lin(s2, 8, 28)} color={C.brandLight} width={5} curve={-70} dash flow />
          </SVG>
          {TERMS.map((t, i) => {
            const s = f - t.slam;
            const e = slamP(s);
            const r = mixR(t.A, t.B, p1);
            const extra = [0, 1].map((j) => sp(s1 - 22 - j * 8 - i * 4, 12));
            return (
              <React.Fragment key={t.k}>
                <div style={{position: 'absolute', left: r[0], top: r[1], opacity: Math.min(1, s / 3 + (s >= 0 ? 0.3 : 0)), transform: `scale(${1.7 - 0.7 * e})`, transformOrigin: 'center'}}>
                  <AgentTerm k={t.k} name={t.name} w={r[2]} h={r[3]} speed={5} font={Math.round(r[2] / 21)} />
                </div>
                {/* the logo slams in big over its terminal, then tucks away when we zoom out */}
                <div style={{position: 'absolute', left: t.A[0] + t.A[2] / 2, top: t.A[1] + t.A[3] / 2 + 10, transform: `translate(-50%, -50%) scale(${(2.2 - 1.2 * e) * (1 - 0.6 * p1)}) translateY(${-150 * p1}px)`, opacity: (s < 0 ? 0 : Math.min(1, s / 2)) * (1 - p1)}}>
                  <div style={{padding: 18, borderRadius: 64, background: DARK.bg, border: `3px solid ${DARK.strong}`}}>
                    <Logo k={t.k} size={210} />
                  </div>
                </div>
                {/* more agents pop in on each machine */}
                {extra.map((x, j) => (
                  <div key={j} style={{position: 'absolute', left: t.B[0] + t.B[2] - 150 + j * 40, top: t.B[1] + t.B[3] - 120 + j * 34, opacity: x, transform: `scale(${0.6 + 0.4 * x})`}}>
                    <AgentTerm k={t.k} name="" w={170} h={110} bar={false} font={11} speed={4 + j} />
                  </div>
                ))}
                {/* step labels for the workflow */}
                <div style={{position: 'absolute', left: t.B[0] + t.B[2] / 2, top: 180, transform: `translate(-50%, 0) translateY(${(1 - sp(s2 - i * 8, 14)) * 20}px)`, opacity: sp(s2 - i * 8, 14)}}>
                  <Pill tone={C.clay} size={34} style={{background: DARK.bar, color: C.brandLight}}>
                    {i + 1} · {steps[i]}
                  </Pill>
                </div>
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
        {/* phone slides up with the same Claude Code session */}
        <div style={{position: 'absolute', left: 1650, top: 230 + (1 - sp(s3, 18)) * 900, opacity: s3 < 0 ? 0 : 1}}>
          <Phone w={240} dark>
            <div style={{position: 'absolute', inset: 0, paddingTop: 44}}>
              <AgentTerm k="claude" name="Claude Code" w={230} h={440} font={12} speed={5} style={{border: 'none', borderRadius: 0}} />
            </div>
          </Phone>
        </div>
        <SVG>
          <Wire a={[1640, 520]} b={[1420, 470]} p={lin(s3, 12, 26)} color={C.brandLight} width={5} dash flow />
        </SVG>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const HookNotAI: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSince(4);
  const tiles: LogoKey[] = ['claude', 'chatgpt', 'codex', 'pi', 'claude', 'codex'];
  const pos: P[] = [[330, 260], [1590, 250], [260, 720], [1650, 700], [700, 860], [1250, 120]];
  const strike = lin(s, 44, 58);
  const b = sp(s, 12);
  return (
    <AbsoluteFill>
      <Dark />
      {tiles.map((k, i) => {
        const e = slamP(s - i * 3);
        const drift = Math.sin((f + i * 40) / 30) * 10;
        return (
          <At key={i} x={pos[i][0]} y={pos[i][1] + drift} s={(0.5 + 0.5 * e) * (1 - 0.25 * strike)} o={Math.min(1, e) * (1 - 0.6 * strike)} r={(i % 2 ? 6 : -6) * (1 - e)}>
            <Logo k={k} size={i > 3 ? 130 : 190} />
          </At>
        );
      })}
      <Center style={{marginTop: -60}}>
        <div style={{position: 'relative'}}>
          <Bubble e={b} dark size={140} pad="48px 88px" align="center">
            又一个 AI？
          </Bubble>
          <div style={{position: 'absolute', left: 50, right: 50, top: '50%', height: 12, borderRadius: 12, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left'}} />
        </div>
      </Center>
    </AbsoluteFill>
  );
};

/** the "lights on" reveal: devices on a white page meshed together, Tailscale slams into the centre */
const MESH: {p: P; el: (d?: boolean) => React.ReactNode}[] = [
  {p: [360, 330], el: () => <Laptop w={300} />},
  {p: [1560, 320], el: () => <Desktop w={280} />},
  {p: [420, 760], el: () => <Phone w={110} light />},
  {p: [1500, 770], el: () => <Server w={130} />},
];
const Mesh: React.FC<{s: number; logoAt: number; showLogo?: boolean; label?: boolean}> = ({s, logoAt, showLogo = true, label = true}) => {
  const f = useCurrentFrame();
  const hub: P = [960, 450];
  const ls = s - logoAt;
  const le = slamP(ls);
  const ring = lin(ls, 0, 22);
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3], [1, 2]];
  return (
    <>
      <SVG>
        {pairs.map(([a, b], i) => (
          <Wire key={i} a={MESH[a].p} b={MESH[b].p} p={lin(s, 40 + i * 4, 58 + i * 4)} color={C.lineStrong} width={3} dash flow />
        ))}
        {MESH.map((m, i) => (
          <Wire key={'h' + i} a={m.p} b={hub} p={lin(s, 48 + i * 4, 66 + i * 4)} color={C.clay} width={5} />
        ))}
        {MESH.map((m, i) => (s > 70 ? <Packet key={'k' + i} a={m.p} b={hub} t={(f + i * 13) / 40} r={8} /> : null))}
        {showLogo && ls >= 0 ? <circle cx={hub[0]} cy={hub[1]} r={120 + ring * 260} fill="none" stroke={C.clay} strokeWidth={6 * (1 - ring)} opacity={1 - ring} /> : null}
      </SVG>
      {MESH.map((m, i) => {
        const e = sp(s - i * 4, 14);
        return (
          <At key={i} x={m.p[0]} y={m.p[1]} s={0.8 + 0.2 * e} o={e}>
            {m.el()}
          </At>
        );
      })}
      {showLogo ? (
        <At x={hub[0]} y={hub[1] + shake(ls, 6)} s={ls < 0 ? 0 : 1.8 - 0.8 * le} o={ls < 0 ? 0 : Math.min(1, ls / 3)}>
          <div style={{background: '#fff', borderRadius: 60}}>
            <Logo k="tailscale" size={240} />
          </div>
        </At>
      ) : (
        <At x={hub[0]} y={hub[1]} s={1} o={sp(s - 40)}>
          <div style={{width: 36, height: 36, borderRadius: 36, background: C.clay}} />
        </At>
      )}
      {showLogo && label ? (
        <At x={hub[0]} y={hub[1] + 225} o={sp(ls - 6, 12)} s={0.9 + 0.1 * sp(ls - 6, 12)}>
          <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 96, color: C.ink, letterSpacing: 1}}>Tailscale</div>
        </At>
      ) : null}
    </>
  );
};
const HookReveal: React.FC = () => {
  const s = useSince(5);
  return (
    <AbsoluteFill>
      <Dark o={1 - lin(s, 0, 12)} />
      <Mesh s={s} logoAt={99} />
    </AbsoluteFill>
  );
};

/** a person + their real post: avatar block on the left, tweet capture on the right */
const PersonPost: React.FC<{at: number; avatar: string; name: string; sub: string; tags: string[]; img: string; iw: number; ih: number; h?: number; zoom?: Rect}> = ({at, avatar, name, sub, tags, img, iw, ih, h = 800}) => {
  const s = useSince(at);
  const a = slamP(s);
  const c = sp(s - 8, 18);
  const w = (iw / ih) * h;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 28}}>
        <div style={{transform: `scale(${1.5 - 0.5 * a})`, opacity: Math.min(1, s / 3), transformOrigin: 'left center'}}>
          <Avatar src={avatar} size={260} ring={C.claySoft} />
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, color: C.ink, lineHeight: 1, opacity: sp(s - 4)}}>{name}</div>
        <Title e={sp(s - 8)} size={44}>
          {sub}
        </Title>
        <div style={{display: 'flex', gap: 16, flexWrap: 'wrap', maxWidth: 760}}>
          {tags.map((t, i) => (
            <Pill key={t} e={sp(s - 14 - i * 6)} size={32}>
              {t}
            </Pill>
          ))}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 120,
          top: 90,
          width: w,
          height: h,
          borderRadius: RAD.lg,
          overflow: 'hidden',
          boxShadow: SH.lg,
          border: `2px solid ${C.line}`,
          opacity: c,
          transform: `translateX(${(1 - c) * 160}px) rotate(${(1 - c) * 4}deg)`,
        }}
      >
        <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.03 * lin(s, 10, 120)})`}} />
      </div>
    </AbsoluteFill>
  );
};

const HookRex: React.FC = () => {
  const s = useSince(7);
  const g = slamP(s);
  const r = slamP(s - 14);
  const card = sp(s - 34, 16);
  const on = lin(s - 60, 0, 8);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 130, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 80}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, transform: `scale(${1.6 - 0.6 * g})`, opacity: Math.min(1, s / 3)}}>
          <Logo k="ghostty" size={220} />
          <Title e={1} size={36}>
            Ghostty 作者
          </Title>
        </div>
        <svg width={120} height={40} style={{opacity: sp(s - 8)}}>
          <path d="M4 20 H104 M88 6 L106 20 L88 34" stroke={C.lineStrong} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, transform: `scale(${1.6 - 0.6 * r}) translateY(${shake(s - 14, 6)}px)`, opacity: s < 14 ? 0 : Math.min(1, (s - 14) / 3)}}>
          <Logo k="rex" size={260} />
          <Title e={1} size={36}>
            新终端 Rex
          </Title>
        </div>
      </div>
      <div style={{position: 'absolute', left: '50%', top: 640, transform: `translateX(-50%) translateY(${(1 - card) * 30}px)`, opacity: card}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40, padding: '36px 48px', borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md}}>
          <Logo k="tailscale" size={88} />
          <div style={{fontFamily: SANS, fontSize: 48, fontWeight: 500, color: C.ink, whiteSpace: 'nowrap'}}>Serve over Tailscale</div>
          <Toggle on={on} size={120} />
          <Pill tone={C.olive} e={sp(s - 66)} size={32}>
            内置
          </Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Stat: React.FC<{big: string; label: string; e: number; s: number}> = ({big, label, e, s}) => (
  <div style={{width: 640, height: 460, borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, opacity: s < 0 ? 0 : Math.min(1, s / 3), transform: `scale(${1.5 - 0.5 * e}) translateY(${shake(s, 6)}px)`}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 200, lineHeight: 1, color: C.clay}}>{big}</div>
    <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 56, color: C.ink}}>{label}</div>
  </div>
);
const HookFree: React.FC = () => {
  const s = useSince(8);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 80}}>
        <Stat big="$0" label="个人用免费" e={slamP(s - 6)} s={s - 6} />
        <Stat big="∞" label="设备数量不限" e={slamP(s - 44)} s={s - 44} />
      </div>
      <div style={{position: 'absolute', top: 700, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 34, color: C.sub, opacity: sp(s - 56)}}>Personal 版：最多 6 个用户，非商业使用</div>
    </AbsoluteFill>
  );
};

const HookMac: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSince(9);
  const a = sp(s, 18);
  const b = sp(s - 10, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 170, opacity: a, transform: `translateX(${(1 - a) * -80}px)`}}>
        <Laptop w={980} label="我的 Mac">
          <Img src={staticFile('shots/06_devices.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Laptop>
      </div>
      <div style={{position: 'absolute', left: 1430, top: 120, opacity: b, transform: `translateY(${(1 - b) * 200}px)`}}>
        <Phone w={330} label="我的 iPhone">
          <Img src={staticFile('shots/07_phone_taildrop.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Phone>
      </div>
      <SVG>
        <Wire a={[1140, 480]} b={[1420, 480]} p={lin(s, 20, 34)} color={C.clay} width={6} dash flow />
        {s > 34 ? <Packet a={[1140, 480]} b={[1420, 480]} t={f / 24} r={10} /> : null}
      </SVG>
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => (
  <Cuts
    plan={[
      [0, <HookAgents />],
      [4, <HookNotAI />],
      [5, <HookReveal />],
      [6, <PersonPost at={6} avatar="avatars/dhh.png" name="DHH" sub="Ruby on Rails 之父" tags={['Omarchy Linux', '内置 Tailscale 面板']} img="x/dhh_omarchy_panel.png" iw={979} ih={1232} />],
      [7, <HookRex />],
      [8, <HookFree />],
      [9, <HookMac />],
    ]}
  />
);

// =====================================================================================
// WHAT
// =====================================================================================
const WN: {p: P; name: string; ip?: string; el: React.ReactNode}[] = [
  {p: [340, 400], name: 'zozymacbook-pro', ip: '100.94.67.106', el: <Laptop w={270} />},
  {p: [600, 410], name: 'iphone-13', ip: '100.78.248.45', el: <Phone w={96} light />},
  {p: [990, 400], name: 'office-pc', el: <Desktop w={260} />},
  {p: [1560, 410], name: 'cloud-server', el: <Server w={140} />},
];
const ZONES: {r: Rect; t: string}[] = [
  {r: [150, 200, 600, 470], t: '家里'},
  {r: [790, 200, 400, 470], t: '公司'},
  {r: [1230, 200, 540, 470], t: '云上'},
];
const WhatNet: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = useSince(1);
  const s2 = useSince(2);
  const s3 = useSince(3);
  const s4 = useSince(4);
  const s5 = useSince(5);
  const s6 = useSince(6);
  const bound = lin(s1, 6, 30);
  const own = lin(s6, 0, 14);
  const pairs: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  const outsider = sp(s6 - 6, 16);
  const pills = sp(s5, 14) * (1 - lin(s6, 0, 10));
  return (
    <AbsoluteFill>
      {ZONES.map((z, i) => {
        const e = sp(s2 - i * 6, 14);
        return (
          <div key={i} style={{position: 'absolute', left: z.r[0], top: z.r[1], width: z.r[2], height: z.r[3], borderRadius: RAD.lg, background: C.subtle, opacity: e}}>
            <div style={{position: 'absolute', left: 28, top: 20, fontFamily: SANS, fontWeight: 500, fontSize: 36, color: C.sub}}>{z.t}</div>
          </div>
        );
      })}
      {/* "same Wi-Fi" boundary */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <rect x={110} y={150} width={1700} height={560} rx={48} fill="none" stroke={own > 0 ? C.clay : C.lineStrong} strokeWidth={4 + own * 2} strokeDasharray="18 14" opacity={bound} strokeDashoffset={-f * 0.6} />
      </svg>
      <div style={{position: 'absolute', left: 960, top: 150, transform: 'translate(-50%, -50%)', opacity: bound}}>
        <Pill size={36} style={{background: own > 0.5 ? C.clay : C.claySoft, color: own > 0.5 ? '#fff' : C.clayDeep}}>
          {own > 0.5 ? '这张网只属于你' : '同一个 Wi-Fi'}
        </Pill>
      </div>
      <SVG>
        {pairs.map(([a, b], i) => (
          <Wire key={i} a={WN[a].p} b={WN[b].p} p={lin(s4, i * 3, 18 + i * 3)} color={C.clay} width={4} curve={a === 0 && b === 3 ? -120 : a === 1 && b === 3 ? 90 : 0} />
        ))}
        {s4 > 20 ? pairs.slice(0, 4).map(([a, b], i) => <Packet key={i} a={WN[a].p} b={WN[b].p} t={(f + i * 17) / 45} r={8} />) : null}
      </SVG>
      {[[0, 2], [2, 3], [0, 1]].map(([a, b], i) => {
        const e = sp(s4 - 18 - i * 5, 12);
        return (
          <At key={i} x={(WN[a].p[0] + WN[b].p[0]) / 2} y={(WN[a].p[1] + WN[b].p[1]) / 2 - (a === 0 && b === 1 ? 40 : 0)} s={e} o={e}>
            <Lock size={52} />
          </At>
        );
      })}
      {WN.map((d, i) => {
        const e = sp(useSince(0) - i * 5 - 4, 14);
        const t = sp(s3 - i * 5, 14);
        return (
          <React.Fragment key={i}>
            <At x={d.p[0]} y={d.p[1]} s={0.85 + 0.15 * e} o={e}>
              {d.el}
            </At>
            <div style={{position: 'absolute', left: d.p[0], top: 560, transform: `translateX(-50%) translateY(${(1 - t) * 12}px)`, opacity: t, textAlign: 'center', whiteSpace: 'nowrap'}}>
              <div style={{fontFamily: MONO, fontSize: 26, fontWeight: 500, color: C.ink}}>{d.name}</div>
              {d.ip ? <div style={{fontFamily: MONO, fontSize: 24, color: C.clay, marginTop: 4}}>{d.ip}</div> : null}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', top: 770, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 48, opacity: pills}}>
        {['不用开端口', '不用改路由器'].map((t) => (
          <div key={t} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 32px', borderRadius: RAD.md, background: C.paper, border: `2px solid ${C.line}`, fontFamily: SANS, fontSize: 40, fontWeight: 500}}>
            <Check size={44} />
            {t}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 960, top: 820, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * outsider})`, opacity: outsider, display: 'flex', alignItems: 'center', gap: 28}}>
        <div style={{opacity: 0.45}}>
          <Laptop w={150} />
        </div>
        <Cross size={56} />
        <div style={{fontFamily: SANS, fontSize: 36, fontWeight: 500, color: C.sub}}>外人看不见</div>
      </div>
    </AbsoluteFill>
  );
};
const What: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="它到底是什么？" />],
      [1, <WhatNet />],
    ]}
  />
);

// =====================================================================================
// BIG NAMES
// =====================================================================================
const DHHQuote: React.FC = () => {
  const s = useSince(4);
  const a = slamP(s);
  const z = sp(useSince(5), 18);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, marginTop: -60}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24, opacity: sp(s)}}>
          <Avatar src="avatars/dhh.png" size={96} />
          <div style={{fontFamily: SANS, fontSize: 36, color: C.sub}}>DHH · 2026 年 11 月 · 11.8 万浏览</div>
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 130, color: C.ink, transform: `scale(${1.4 - 0.4 * a})`, opacity: Math.min(1, s / 3), whiteSpace: 'nowrap'}}>“We have frontier at home.”</div>
        <Bubble e={z} size={72} align="center" pad="32px 64px">
          前沿模型，我家里就有
        </Bubble>
      </div>
    </AbsoluteFill>
  );
};

const SimonQuote: React.FC = () => {
  const s = useSince(6);
  const s7 = useSince(7);
  const a = slamP(s);
  const c = sp(s - 8, 18);
  const hl = lin(s7, 0, 14);
  const zh = sp(s7 - 6, 16);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 140, top: 190, display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start'}}>
        <div style={{transform: `scale(${1.5 - 0.5 * a})`, transformOrigin: 'left center', opacity: Math.min(1, s / 3)}}>
          <Avatar src="avatars/simonw.png" size={240} ring={C.claySoft} />
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 76, color: C.ink, opacity: sp(s - 4)}}>Simon Willison</div>
        <Title e={sp(s - 8)} size={40}>
          Django 联合作者
        </Title>
      </div>
      <div style={{position: 'absolute', left: 780, top: 150, width: 1000, padding: '48px 56px', borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md, opacity: c, transform: `translateX(${(1 - c) * 120}px)`, boxSizing: 'border-box'}}>
        <div style={{fontFamily: SANS, fontSize: 30, color: C.faint}}>@simonw</div>
        <div style={{fontFamily: SANS, fontSize: 40, lineHeight: 1.5, color: C.ink, marginTop: 16}}>
          OK yeah @tailscale is good. This morning I got it running on my iPhone and a Linux server JUST using my phone … now it's a three-device network.{' '}
          <span style={{background: `linear-gradient(${C.claySoft}, ${C.claySoft}) no-repeat 0 0 / ${hl * 100}% 100%`, color: hl > 0 ? C.clayDeep : C.ink, fontWeight: 700}}>Completely free, took minutes.</span>
        </div>
        <div style={{fontFamily: SANS, fontSize: 38, fontWeight: 500, color: C.clay, marginTop: 28, opacity: zh, transform: `translateY(${(1 - zh) * 12}px)`}}>iPhone + Linux 服务器 + Mac，完全免费，几分钟搞定</div>
      </div>
    </AbsoluteFill>
  );
};

const RexIntro: React.FC = () => {
  const s = useSince(8);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 80, marginTop: -80}}>
        <div style={{opacity: sp(s), transform: `scale(${0.8 + 0.2 * sp(s)})`, textAlign: 'center'}}>
          <Logo k="ghostty" size={240} />
          <Title e={1} size={40}>
            Ghostty
          </Title>
        </div>
        <svg width={120} height={40} style={{opacity: sp(s - 8)}}>
          <path d="M4 20 H104 M88 6 L106 20 L88 34" stroke={C.lineStrong} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{opacity: Math.min(1, Math.max(0, s - 12) / 3), transform: `scale(${1.5 - 0.5 * slamP(s - 12)})`, textAlign: 'center'}}>
          <Logo k="rex" size={300} />
          <Title e={1} size={40}>
            Rex
          </Title>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const RexBehind: React.FC = () => {
  const s = useSince(10);
  const p = slamP(s - 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 64, marginTop: -100}}>
        <Logo k="rex" size={260} />
        <div style={{fontFamily: DISPLAY, fontSize: 120, fontWeight: 700, color: C.lineStrong}}>＋</div>
        <div style={{transform: `scale(${1.6 - 0.6 * p})`, opacity: Math.min(1, Math.max(0, s - 10) / 3)}}>
          <Logo k="tailscale" size={260} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 700}}>
        <Bubble e={sp(s - 16)} size={64} pad="28px 56px" align="center">
          背后用的，也是 Tailscale
        </Bubble>
      </div>
    </AbsoluteFill>
  );
};

const BigName: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="真正的高手，拿它干什么？" />],
      [1, <PersonPost at={1} avatar="avatars/dhh.png" name="DHH" sub="2026 年 7 月 · 6.99 万浏览" tags={['Omarchy Quattro', '内置 Tailscale 控制面板']} img="x/dhh_omarchy_panel.png" iw={979} ih={1232} />],
      [
        2,
        <Shot
          src="x/dhh_frontier_at_home.png"
          srcW={1120}
          srcH={1091}
          w={1500}
          h={830}
          keys={[
            [0, [0, 0, 1120, 1091]],
            [3, [0, 210, 1120, 360], 0],
          ]}
          hl={[[3, [12, 225, 1090, 85], C.clay]]}
        />,
      ],
      [4, <DHHQuote />],
      [6, <SimonQuote />],
      [8, <RexIntro />],
      [
        9,
        <Shot
          src="shots/rex_onboard_ios.png"
          srcW={2154}
          srcH={1388}
          w={1500}
          h={830}
          keys={[[0, [940, 520, 740, 510]]]}
        >
          <Callout at={9} x={60} y={40} delay={10}>
            手机扫码，接管电脑上的终端
          </Callout>
        </Shot>,
      ],
      [10, <RexBehind />],
    ]}
  />
);

// =====================================================================================
// SETUP (hands-on)
// =====================================================================================
const SetupSame: React.FC = () => {
  const s = useSince(5);
  const f = useCurrentFrame();
  const acc: P = [960, 270];
  return (
    <AbsoluteFill>
      <SVG>
        <Wire a={acc} b={[520, 560]} p={lin(s, 16, 34)} color={C.clay} width={5} />
        <Wire a={acc} b={[1400, 560]} p={lin(s, 22, 40)} color={C.clay} width={5} />
        {s > 40 ? <Packet a={[520, 560]} b={[1400, 560]} t={f / 50} r={9} /> : null}
        <Wire a={[620, 600]} b={[1320, 600]} p={lin(s, 34, 50)} color={C.lineStrong} width={4} dash flow />
      </SVG>
      <At x={acc[0]} y={acc[1]} s={0.8 + 0.2 * sp(s)} o={sp(s)}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
          <div style={{width: 150, height: 150, borderRadius: 150, background: C.claySoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={80} height={80} viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4" fill={C.clay} />
              <path d="M4 21 a8 7 0 0 1 16 0" fill={C.clay} />
            </svg>
          </div>
          <Pill size={36}>同一个账号</Pill>
        </div>
      </At>
      <At x={520} y={620} o={sp(s - 6)}>
        <Laptop w={380} label="Mac">
          <Center>
            <Logo k="tailscale" size={140} />
          </Center>
        </Laptop>
      </At>
      <At x={1400} y={640} o={sp(s - 12)}>
        <Phone w={150} light label="iPhone">
          <Center>
            <Logo k="tailscale" size={110} />
          </Center>
        </Phone>
      </At>
    </AbsoluteFill>
  );
};

const DirectLAN: React.FC = () => {
  const s = useSince(8);
  const f = useCurrentFrame();
  const mac: P = [440, 560];
  const ph: P = [1480, 560];
  const relay: P = [960, 250];
  return (
    <AbsoluteFill>
      <SVG>
        <Wire a={mac} b={relay} p={lin(s, 20, 34)} color={C.lineStrong} width={4} dash />
        <Wire a={relay} b={ph} p={lin(s, 20, 34)} color={C.lineStrong} width={4} dash />
        <Wire a={[640, 600]} b={[1400, 600]} p={lin(s, 0, 18)} color={C.clay} width={7} />
        {s > 18 ? <Packet a={[640, 600]} b={[1400, 600]} t={f / 20} r={11} /> : null}
        {s > 18 ? <Packet a={[1400, 600]} b={[640, 600]} t={f / 26} r={8} color={C.brandLight} /> : null}
      </SVG>
      <At x={relay[0]} y={relay[1]} o={sp(s - 14)}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: 0.8}}>
          <Server w={90} />
          <div style={{fontFamily: SANS, fontSize: 34, color: C.sub}}>中转服务器</div>
          <Cross size={52} e={sp(s - 36)} />
        </div>
      </At>
      <At x={mac[0]} y={mac[1]}>
        <Laptop w={360} label="Mac" />
      </At>
      <At x={ph[0]} y={ph[1]}>
        <Phone w={130} light label="iPhone" />
      </At>
      <At x={1020} y={680} o={sp(s - 10)}>
        <Pill size={38}>家里局域网直连 · 5ms</Pill>
      </At>
    </AbsoluteFill>
  );
};

const Setup: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="普通人上手难不难？" sub="我实测了一遍" />],
      [1, <Shot src="shots/01_installer_done.jpg" srcW={620} srcH={448} w={1140} h={824} keys={[[0, [0, 0, 620, 448]]]} />],
      [
        1,
        <Shot src="shots/02_welcome.jpg" srcW={890} srcH={566} w={1400} h={830} keys={[[0, [0, 0, 890, 566]]]} />,
        55,
      ],
      [
        2,
        <Shot src="shots/03_permissions.jpg" srcW={623} srcH={396} w={1400} h={830} keys={[[0, [0, 0, 623, 396]], [2, [250, 100, 370, 170], 10]]} hl={[[2, [272, 122, 326, 62]], [2, [272, 186, 326, 62]]]}>
          <Callout at={2} x={640} y={660} delay={14}>
            ① 系统扩展
          </Callout>
          <Callout at={2} x={980} y={660} delay={34}>
            ② <Ladder size={40} /> 配置
          </Callout>
        </Shot>,
      ],
      [
        3,
        <Shot src="shots/04_join_tailnet.jpg" srcW={623} srcH={396} w={1400} h={830} keys={[[0, [0, 0, 623, 396]]]} hl={[[3, [25, 180, 141, 22]]]}>
          <Callout at={3} x={820} y={620} delay={16}>
            我用 Apple 账号登录
          </Callout>
        </Shot>,
      ],
      [
        4,
        <Shot src="shots/05_connected.jpg" srcW={890} srcH={566} w={1400} h={830} keys={[[0, [0, 0, 890, 566]], [4, [360, 160, 500, 260], 12]]} hl={[[4, [390, 226, 210, 22], C.termOk]]}>
          <Callout at={4} x={1100} y={680} delay={20} tone={C.olive}>
            已连接
          </Callout>
        </Shot>,
      ],
      [5, <SetupSame />],
      [
        6,
        <Shot src="shots/06_devices.jpg" srcW={890} srcH={566} w={1400} h={830} keys={[[0, [0, 0, 890, 566]], [6, [250, 170, 400, 230], 10]]} hl={[[6, [265, 216, 170, 34]], [6, [265, 259, 120, 34]], [6, [265, 345, 170, 34]]]}>
          <Callout at={6} x={1000} y={150} delay={18}>
            Mac
          </Callout>
          <Callout at={6} x={1000} y={300} delay={28}>
            iPhone
          </Callout>
          <Callout at={6} x={1000} y={600} delay={38}>
            Rex
          </Callout>
        </Shot>,
      ],
      [
        7,
        <Center style={{marginTop: -80}}>
          <TermCard
            title="zsh — zozymacbook-pro"
            w={1500}
            font={40}
            rows={[
              {t: '$ tailscale ping iphone-13', c: C.termText, at: 7, d: 0},
              {t: 'pong from iphone-13 (100.78.248.45)', c: C.termDim, at: 7, d: 24},
              {t: '  via 192.168.1.8:41641 in 5ms', c: C.termOk, at: 7, d: 30, b: true},
            ]}
          />
        </Center>,
      ],
      [8, <DirectLAN />],
    ]}
  />
);

// =====================================================================================
// USES
// =====================================================================================
const NumTitle: React.FC<{at: number; n: string; t: string}> = ({at, n, t}) => {
  const s = useSince(at);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 56, marginTop: -60}}>
        <div style={{transform: `scale(${1.5 - 0.5 * slamP(s)})`, opacity: Math.min(1, s / 3)}}>
          <Num n={n} e={1} />
        </div>
        <Bubble e={sp(s - 6)} size={84}>
          {t}
        </Bubble>
      </div>
    </AbsoluteFill>
  );
};

const PhonePage: React.FC = () => {
  const s = useSince(6);
  const a = sp(s, 18);
  const o = sp(s - 34, 16);
  return (
    <AbsoluteFill>
      <At x={420} y={460} o={sp(s - 4)}>
        <Laptop w={480} label="Mac · 127.0.0.1:8765">
          <Center>
            <div style={{fontFamily: MONO, fontSize: 22, color: C.sub}}>http.server 8765</div>
          </Center>
        </Laptop>
      </At>
      <SVG>
        <Wire a={[680, 460]} b={[1000, 460]} p={lin(s, 10, 26)} color={C.clay} width={6} dash flow />
      </SVG>
      <div style={{position: 'absolute', left: 1020, top: 120, opacity: a, transform: `translateY(${(1 - a) * 160}px)`}}>
        <Phone w={340} light label="我的 iPhone">
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column'}}>
            <div style={{height: 54}} />
            <div style={{margin: '0 16px', padding: '10px 14px', borderRadius: 12, background: C.muted, fontFamily: SANS, fontSize: 15, color: C.sub, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', overflow: 'hidden'}}>
              <Lock size={18} bg={C.muted} color={C.sub} />
              zozymacbook-pro.tail••••.ts.net
            </div>
            <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20}}>
              <div style={{background: C.claySoft, borderRadius: '16px 16px 16px 4px', padding: '22px 22px'}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 24, color: C.ink, marginBottom: 10}}>这个页面在我的 Mac 上</div>
                <div style={{fontFamily: SANS, fontSize: 16, color: C.sub, lineHeight: 1.6}}>
                  手机通过 Tailscale 直接打开，
                  <br />
                  只有我自己的设备能看到。
                </div>
                <div style={{fontFamily: MONO, fontSize: 16, color: C.clay, marginTop: 6}}>tailscale serve</div>
              </div>
            </div>
          </div>
        </Phone>
      </div>
      <div style={{position: 'absolute', left: 1460, top: 560, opacity: o, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{opacity: 0.45}}>
          <Phone w={120} light />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start'}}>
          <Cross size={56} />
          <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 500, color: C.sub, whiteSpace: 'nowrap'}}>外人打不开</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LocalLLM: React.FC = () => {
  const s = useSince(7);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <At x={400} y={470} o={sp(s)}>
        <div style={{display: 'flex', gap: 30}}>
          <Server w={150} label="Spark" />
          <Server w={150} label="Spark" />
        </div>
      </At>
      <At x={400} y={220} o={sp(s - 6)}>
        <Pill size={34}>本地大模型 GLM-5.3 Flash</Pill>
      </At>
      <SVG>
        <Wire a={[600, 470]} b={[1220, 470]} p={lin(s, 10, 26)} color={C.clay} width={6} />
        {s > 26 ? <Packet a={[600, 470]} b={[1220, 470]} t={f / 22} r={10} /> : null}
      </SVG>
      <At x={910} y={420} o={sp(s - 14)}>
        <Logo k="tailscale" size={110} />
      </At>
      <At x={1460} y={470} o={sp(s - 8)}>
        <Laptop w={440} label="MacBook">
          <Center>
            <Avatar src="avatars/dhh.png" size={120} />
          </Center>
        </Laptop>
      </At>
    </AbsoluteFill>
  );
};

const Taildrop: React.FC = () => {
  const s = useSince(9);
  const fly = lin(s, 30, 60);
  const ph = sp(s - 50, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 100, top: 300}}>
        <TermCard
          title="zsh — zozymacbook-pro"
          w={1000}
          font={32}
          rows={[
            {t: '$ tailscale file cp \\', c: C.termText, at: 9, d: 0},
            {t: '    rex_logo_512.png iphone-13:', c: C.termText, at: 9, d: 6},
            {t: '✓ 已发送', c: C.termOk, at: 9, d: 60, b: true},
          ]}
        />
      </div>
      <At x={interpolate(fly, [0, 1], [700, 1520])} y={interpolate(fly, [0, 1], [560, 470]) - Math.sin(fly * Math.PI) * 180} o={fly > 0 && fly < 1 ? 1 : 0} s={1 - 0.3 * fly}>
        <Logo k="rex" size={140} />
      </At>
      <div style={{position: 'absolute', left: 1330, top: 90, opacity: ph, transform: `translateY(${(1 - ph) * 140}px)`}}>
        <Phone w={380}>
          <Img src={staticFile('shots/07_phone_taildrop.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

const Uses: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="连上之后，能干嘛？" />],
      [1, <NumTitle at={1} n="01" t="手机遥控电脑上的 Agent" />],
      [
        2,
        <Shot src="shots/rex_onboard_ios.png" srcW={2154} srcH={1388} w={1500} h={830} keys={[[0, [940, 520, 740, 510]], [3, [1460, 630, 210, 400], 6]]}>
          <Callout at={2} x={60} y={40} delay={14}>
            Rex：电脑上的终端，手机上直接看
          </Callout>
          <Callout at={3} x={60} y={40} delay={20}>
            Claude Code 跑到哪，手机上就能回
          </Callout>
        </Shot>,
      ],
      [4, <NumTitle at={4} n="02" t="一台机器干活，所有设备都能用" />],
      [
        5,
        <Center style={{marginTop: -80}}>
          <TermCard
            title="zsh — zozymacbook-pro"
            w={1500}
            font={36}
            rows={[
              {t: '$ tailscale serve --bg 8765', c: C.termText, at: 5, d: 0},
              {t: 'Available within your tailnet:', c: C.termDim, at: 5, d: 26},
              {t: 'https://zozymacbook-pro.tail••••.ts.net/', c: C.termHi, at: 5, d: 32, b: true},
              {t: '|-- proxy http://127.0.0.1:8765', c: C.termDim, at: 5, d: 38},
            ]}
          />
        </Center>,
      ],
      [6, <PhonePage />],
      [7, <LocalLLM />],
      [8, <NumTitle at={8} n="03" t="设备之间直接传文件" />],
      [9, <Taildrop />],
    ]}
  />
);

// =====================================================================================
// PITFALLS
// =====================================================================================
const PITS = ['所有设备同一个账号', '邀请别人要管理员批准', 'iPhone 只能开一个 🪜', '别的网络工具抢 DNS', '国内首次登录可能卡住'];
const PIT_LINE = [1, 4, 5, 7, 10];
const pitOf = (lines: number[], f: number) => {
  let k = 0;
  PIT_LINE.forEach((li, i) => {
    if (f >= lines[li] - 5) k = i;
  });
  return k;
};

const Panel: React.FC<{show: number; children: React.ReactNode}> = ({show, children}) => (
  <div style={{position: 'absolute', left: 760, top: 110, width: 1060, height: 760, opacity: show, transform: `translateY(${(1 - show) * 20}px)`}}>{children}</div>
);
const MiniNet: React.FC<{x: number; t: string; children: React.ReactNode; e: number}> = ({x, t, children, e}) => (
  <div style={{position: 'absolute', left: x, top: 120, width: 420, height: 420, borderRadius: 420, border: `4px dashed ${C.lineStrong}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, opacity: e}}>
    {children}
    <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 500, color: C.sub}}>{t}</div>
  </div>
);

const PitBody: React.FC = () => {
  const f = useCurrentFrame();
  const {lines} = useScene();
  const k = pitOf(lines, f);
  const vis = (i: number) => {
    const st = lines[PIT_LINE[i]] - 5;
    const en = i < 4 ? lines[PIT_LINE[i + 1]] - 5 : 1e9;
    return Math.min(lin(f - st, 0, 12), 1 - lin(f - en, 0, 8));
  };
  const S = (i: number) => useSince(i);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 90, top: 150, display: 'flex', flexDirection: 'column', gap: 20}}>
        {PITS.map((t, i) => {
          const on = i === k;
          const e = sp(S(1) + 5 - i * 4, 14);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, width: 600, padding: '22px 28px', borderRadius: RAD.md, background: on ? C.claySoft : 'transparent', opacity: e * (i <= k ? 1 : 0.45), transform: `translateX(${(1 - e) * -30}px)`, boxSizing: 'border-box'}}>
              <div style={{width: 52, height: 52, borderRadius: 52, background: on ? C.clay : C.muted, color: on ? '#fff' : C.sub, fontFamily: DISPLAY, fontWeight: 700, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</div>
              <div style={{fontFamily: SANS, fontSize: 36, fontWeight: on ? 700 : 500, color: on ? C.clayDeep : C.ink, whiteSpace: 'nowrap'}}>{withLadder(t, 40)}</div>
            </div>
          );
        })}
      </div>
      {/* 1: same account */}
      <Panel show={vis(0)}>
        <MiniNet x={40} t="账号 A 的网" e={sp(S(1) - 6)}>
          <Laptop w={200} />
        </MiniNet>
        <MiniNet x={600} t="账号 B 的网" e={sp(S(1) - 12)}>
          <Phone w={80} light />
        </MiniNet>
        <At x={530} y={330}>
          <Cross size={90} e={sp(S(2))} />
        </At>
        <At x={530} y={660} o={sp(S(3))}>
          <Pill tone={C.red} size={38}>
            两张网，互相看不见：我一开始就卡在这
          </Pill>
        </At>
      </Panel>
      {/* 2: admin approval */}
      <Panel show={vis(1)}>
        <div style={{position: 'absolute', left: 80, top: 160, width: 900, padding: 48, borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md, boxSizing: 'border-box'}}>
          <div style={{fontFamily: SANS, fontSize: 30, color: C.faint}}>Tailscale 后台 · Users</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 32}}>
            <div style={{width: 72, height: 72, borderRadius: 72, background: C.muted}} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: SANS, fontSize: 38, fontWeight: 500}}>另一个账号</div>
              <div style={{fontFamily: SANS, fontSize: 28, color: C.warn, marginTop: 4}}>Needs approval</div>
            </div>
            <div style={{padding: '18px 36px', borderRadius: RAD.md, background: C.clay, color: '#fff', fontFamily: SANS, fontSize: 34, fontWeight: 500, transform: `scale(${1 - 0.06 * Math.sin(lin(S(4), 40, 50) * Math.PI)})`}}>Approve</div>
          </div>
        </div>
        <At x={530} y={560} o={sp(S(4) - 20)}>
          <Pill size={36}>管理员点了批准，对方才能进网</Pill>
        </At>
      </Panel>
      {/* 3: only one such connection at a time on iPhone */}
      <Panel show={vis(2)}>
        <At x={530} y={360}>
          <Phone w={300} light>
            <div style={{padding: '80px 24px 0', display: 'flex', flexDirection: 'column', gap: 18}}>
              <div style={{display: 'flex', alignItems: 'center'}}><Ladder size={48} /></div>
              {[
                ['Tailscale', 1 - lin(S(6), 10, 18)],
                ['其他工具', lin(S(6), 0, 8)],
              ].map(([t, on]) => (
                <div key={t as string} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', borderRadius: 16, background: C.subtle}}>
                  <span style={{fontFamily: SANS, fontSize: 22, fontWeight: 500}}>{t as string}</span>
                  <Toggle on={on as number} size={64} />
                </div>
              ))}
            </div>
          </Phone>
        </At>
        <At x={900} y={250} o={sp(S(6) - 14)}>
          <Pill tone={C.red} size={34}>
            被挤掉了
          </Pill>
        </At>
      </Panel>
      {/* 4: another network tool + DNS */}
      <Panel show={vis(3)}>
        <div style={{position: 'absolute', left: 60, top: 100, display: 'flex', alignItems: 'center', gap: 32, opacity: sp(S(7))}}>
          <Pill tone={C.ink} size={38} style={{background: C.muted}}>
            别的网络工具
          </Pill>
          <div style={{fontFamily: SANS, fontSize: 40, color: C.faint}}>+</div>
          <Logo k="tailscale" size={96} />
        </div>
        <div style={{position: 'absolute', left: 60, top: 260, width: 940, padding: '32px 40px', borderRadius: RAD.lg, background: C.redSoft, opacity: sp(S(8)) * (1 - 0.5 * lin(S(9), 0, 10)), boxSizing: 'border-box'}}>
          <div style={{fontFamily: MONO, fontSize: 34, color: C.redText}}>系统 DNS → 100.100.100.100</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 18}}>
            <Cross size={44} />
            <span style={{fontFamily: SANS, fontSize: 34, color: C.redText}}>有些网站打不开</span>
          </div>
        </div>
        <div style={{position: 'absolute', left: 60, top: 520, width: 940, padding: '28px 40px', borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: sp(S(9)), boxSizing: 'border-box'}}>
          <span style={{fontFamily: SANS, fontSize: 38, fontWeight: 500}}>Use Tailscale DNS</span>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Toggle on={1 - lin(S(9), 18, 26)} size={110} />
            <Check size={52} e={sp(S(9) - 28)} />
          </div>
        </div>
      </Panel>
      {/* 5: first login from China */}
      <Panel show={vis(4)}>
        <div style={{position: 'absolute', left: 130, top: 120, width: 800, padding: 56, borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, boxSizing: 'border-box'}}>
          <Logo k="tailscale" size={120} />
          <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 500}}>登录 tailscale.com</div>
          <svg width={80} height={80} viewBox="0 0 40 40" style={{transform: `rotate(${f * 8}deg)`}}>
            <circle cx="20" cy="20" r="16" stroke={C.muted} strokeWidth="5" fill="none" />
            <path d="M20 4 a16 16 0 0 1 16 16" stroke={C.clay} strokeWidth="5" fill="none" strokeLinecap="round" />
          </svg>
        </div>
        <At x={530} y={640} o={sp(S(11))}>
          <Pill size={36}>需要一个能正常访问它的网络</Pill>
        </At>
      </Panel>
    </AbsoluteFill>
  );
};

const Pitfalls: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="我踩过的 5 个坑" sub="帮你省点时间" />],
      [1, <PitBody />],
    ]}
  />
);

// =====================================================================================
// LIMITS
// =====================================================================================
const LimitCards: React.FC = () => {
  const items = [
    {at: 1, k: '免费版', big: '个人用', sub: '非商业 · 最多 6 个用户'},
    {at: 2, k: '团队版', big: '$8 起', sub: '每人每月'},
    {at: 3, k: '直连', big: '看网络', sub: '两边网络决定能否点对点'},
  ];
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap: 48, marginTop: -80}}>
        {items.map((it) => {
          const e = sp(useSince(it.at), 16);
          return (
            <div key={it.k} style={{width: 500, height: 480, borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, padding: 48, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24, opacity: e, transform: `translateY(${(1 - e) * 30}px)`}}>
              <Pill size={32} style={{alignSelf: 'flex-start'}}>
                {it.k}
              </Pill>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 104, color: C.ink, lineHeight: 1.1}}>{it.big}</div>
              <div style={{fontFamily: SANS, fontSize: 36, color: C.sub, lineHeight: 1.5}}>{it.sub}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
const Limits: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="它有什么不足？" />],
      [1, <LimitCards />],
    ]}
  />
);

// =====================================================================================
// OUTRO
// =====================================================================================
const Recap: React.FC = () => {
  const s1 = useSince(1);
  const s2 = useSince(2);
  const keys: ('claude' | 'codex' | 'pi')[] = ['claude', 'codex', 'pi'];
  return (
    <AbsoluteFill>
      <Mesh s={s1 + 40} logoAt={40 + s1 - s2} label={false} />
      <div style={{position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24}}>
        {keys.map((k, i) => (
          <div key={k} style={{opacity: sp(s1 - i * 5), transform: `scale(${0.8 + 0.2 * sp(s1 - i * 5)})`}}>
            <Logo k={k} size={110} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
const RecapWrap: React.FC = () => {
  const s3 = useSince(3);
  return (
    <AbsoluteFill>
      <div style={{opacity: 1 - 0.85 * lin(s3, 0, 12)}}>
        <Recap />
      </div>
      <Center style={{marginTop: -60}}>
        <Bubble e={sp(s3 - 4)} size={88} align="center">
          剩下的工作流，交给你来串
        </Bubble>
      </Center>
    </AbsoluteFill>
  );
};
const Thanks: React.FC = () => {
  const s = useSince(5);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48, marginTop: -80, opacity: sp(s)}}>
        <Mark size={120} word />
        <div style={{fontFamily: SANS, fontSize: 48, fontWeight: 500, color: C.sub}}>感谢观看 · 下期见</div>
      </div>
    </AbsoluteFill>
  );
};
const Outro: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="回到开头那个问题" />],
      [1, <RecapWrap />],
      [4, <Question q="你会拿它连什么？" sub="评论区聊聊" at={4} />],
      [5, <Thanks />],
    ]}
  />
);

export const SCENES: Record<string, React.FC> = {
  hook: Hook,
  what: What,
  bigname: BigName,
  setup: Setup,
  uses: Uses,
  pitfalls: Pitfalls,
  limits: Limits,
  outro: Outro,
};
