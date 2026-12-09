import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {C, SANS, SERIF, MONO, Cuts, Tag, Pic, Heading, Card, Center, Row, useAt, useSince, useEnter, ease, clamp01, Count, Chip, useScene, Question, Foot} from './theme';
import {Bot, FileIcon, Sticky, Bubble} from './parts';

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// =============== DREAM 1: fixing memory ===============
const DreamFixTitle: React.FC = () => {
  const q = useAt(0, 0, 18);
  const t = useAt(1, 0, 20);
  return (
    <AbsoluteFill>
      <Pic src="img/dream.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.12, 1.2]} origin="70% 30%" />
      <AbsoluteFill style={{background: 'rgba(36,35,43,0.6)'}} />
      <Center>
        <div style={{textAlign: 'center', fontFamily: SERIF, color: '#fff'}}>
          <div style={{fontSize: 80, fontWeight: 700, opacity: q * (1 - t * 0.55), transform: `translateY(${-t * 30}px) scale(${1 - t * 0.35})`}}>做梦，到底能干什么？</div>
          <div style={{fontFamily: SANS, fontSize: 36, color: '#F2A486', fontWeight: 800, marginTop: 30, opacity: t, letterSpacing: 6}}>第一个用处</div>
          <div style={{fontSize: 170, fontWeight: 900, opacity: t, transform: `scale(${0.8 + 0.2 * t})`}}>纠错</div>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

const NoteWrong: React.FC = () => {
  const f = useCurrentFrame();
  const a = useAt(2, 0, 18);
  const b = useAt(3, 0, 18);
  const reads = Math.max(0, Math.floor(useSince(3, 20) / 22));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 76, fontWeight: 700, opacity: a}}>
        如果笔记本身<span style={{color: C.red}}>就写错了</span>？
      </div>
      <Row gap={90} style={{top: 90}}>
        <div style={{opacity: b, transform: `translateX(${(1 - b) * -40}px)`}}>
          <Bot size={200} look={1} />
        </div>
        <div style={{position: 'relative', opacity: a}}>
          <Sticky text={'宝可梦中心\n在山的东边'} w={460} rot={-2} size={50} style={{whiteSpace: 'pre-line', height: 270}} />
          {Array.from({length: Math.min(3, reads)}).map((_, i) => (
            <div key={i} style={{position: 'absolute', right: -40 - i * 10, top: -40 + i * 70, background: C.red, color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 30, padding: '8px 18px', borderRadius: 12, transform: `rotate(${6 - i * 4}deg)`, boxShadow: '0 8px 20px rgba(194,65,45,0.3)'}}>
              {['深信不疑', '再信一次', '一错再错'][i]}
            </div>
          ))}
        </div>
      </Row>
      <div style={{opacity: 0 * f}} />
    </AbsoluteFill>
  );
};

// ---- Mt. Moon on the illustrated map (1920×1080 coordinates of moonmap.png) ----
type KF = [number, number, number];
const along = (kfs: KF[], t: number) => {
  if (t <= kfs[0][0]) return {x: kfs[0][1], y: kfs[0][2]};
  for (let i = 1; i < kfs.length; i++) {
    if (t <= kfs[i][0]) {
      const [t0, x0, y0] = kfs[i - 1];
      const [t1, x1, y1] = kfs[i];
      const p = (t - t0) / Math.max(1, t1 - t0);
      const q = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      return {x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q};
    }
  }
  const l = kfs[kfs.length - 1];
  return {x: l[1], y: l[2]};
};
const BOT = 92;
const Walker: React.FC<{x: number; y: number; look?: number; o?: number}> = ({x, y, look = 0, o = 1}) => (
  <div style={{position: 'absolute', left: x - BOT / 2, top: y - BOT * 1.15, opacity: o}}>
    <Bot size={BOT} look={look} />
  </div>
);
const Label: React.FC<{x: number; y: number; t: string; o?: number; tone?: 'ink' | 'red' | 'olive'}> = ({x, y, t, o = 1, tone = 'ink'}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, background: tone === 'ink' ? 'rgba(251,248,241,0.95)' : tone === 'red' ? C.red : C.olive, color: tone === 'ink' ? C.ink : '#fff', fontFamily: SANS, fontSize: 28, fontWeight: 800, padding: '6px 16px', borderRadius: 999, boxShadow: '0 6px 18px rgba(0,0,0,0.15)', whiteSpace: 'nowrap'}}>{t}</div>
);
const MapBg: React.FC<{draw: number; ledge?: number; ghost?: number; arrived?: number}> = ({draw, ledge = 0, ghost = 0, arrived = 0}) => (
  <>
    <Pic src="img/moonmap.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1, 1.03]} origin="40% 60%" />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(31,30,29,0.25) 0%, rgba(31,30,29,0) 22%)'}} />
    <Label x={120} y={300} t="尼比市" o={draw} />
    <Label x={1800} y={300} t={arrived > 0.5 ? '华蓝市 ★' : '华蓝市'} o={draw} tone={arrived > 0.5 ? 'olive' : 'ink'} />
    <Label x={1065} y={170} t="月见山" o={draw} />
    <Label x={500} y={405} t="宝可梦中心" o={draw} />
    <Label x={735} y={455} t="入口（西）" o={draw} />
    <Label x={1360} y={455} t="出口（东）" o={draw} />
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: ledge}}>
      <path d="M262 660 C330 668 400 668 470 664" stroke={C.red} strokeWidth="8" strokeDasharray="16 10" fill="none" strokeLinecap="round" />
      {[300, 370, 440].map((x) => (
        <path key={x} d={`M${x} 690 l0 70 m-14 -16 l14 16 l14 -16`} stroke={C.red} strokeWidth="6" fill="none" strokeLinecap="round" />
      ))}
    </svg>
    <Label x={360} y={790} t="单向台阶：只能跳下，不能上来" o={ledge} tone="red" />
    <div style={{position: 'absolute', left: 1460, top: 410, width: 150, height: 130, borderRadius: 18, outline: `5px dashed ${C.red}`, opacity: ghost, background: 'rgba(194,65,45,0.08)'}} />
    <Label x={1535} y={385} t="它以为宝可梦中心在这" o={ghost} tone="red" />
  </>
);

const SpeechAt: React.FC<{x: number; y: number; o: number; zh: string; en: string; tone?: 'light' | 'olive'}> = ({x, y, o, zh, en, tone = 'light'}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-30%, -100%) scale(${0.85 + 0.15 * o})`, transformOrigin: '30% 100%', opacity: o}}>
    <Bubble tone={tone} size={34}>
      {zh}
      <div style={{fontFamily: MONO, fontSize: 18, color: C.sub, marginTop: 4}}>“{en}”</div>
    </Bubble>
  </div>
);

const RawRun: React.FC = () => {
  const draw = useAt(4, 0, 24);
  const ledge = useAt(5, 0, 18);
  const ghost = useAt(6, 0, 18);
  const s = useSince(6);
  const L = useScene_lines();
  const t = (i: number) => L[i] - L[6];
  const T12 = t(12);
  const kfs: KF[] = [
    [0, 610, 650],
    [t(9), 610, 650],
    [t(9) + 22, 430, 662],
    [t(9) + 34, 430, 835], // fall 1
    [t(11), 430, 835],
    [t(11) + 14, 560, 810],
    [t(11) + 26, 575, 700],
    [t(11) + 36, 430, 662],
    [t(11) + 44, 430, 835], // fall 2
    [t(11) + 54, 560, 810],
    [t(11) + 64, 575, 700],
    [t(11) + 72, 430, 662],
    [t(11) + 80, 430, 835], // fall 3
    [T12 + 70, 430, 835],
    [T12 + 100, 250, 845],
    [T12 + 125, 110, 760],
    [T12 + 150, 120, 600],
  ];
  const pos = along(kfs, s);
  const falls = s < t(9) + 34 ? 0 : s < t(11) + 44 ? 1 : s < t(11) + 80 ? 2 : 3;
  const note1 = useAt(6, 10, 16);
  const note2 = useAt(8, 0, 16);
  const b7 = useAt(7, 0, 12);
  const b10 = useAt(10, 0, 12);
  const b12 = useAt(12, 0, 12);
  const end = useAt(12, 150, 16);
  const showB7 = s >= t(7) && s < t(9) + 6;
  const showB10 = s >= t(10) && s < t(11);
  const showB12 = s >= T12 && s < T12 + 75;
  return (
    <AbsoluteFill>
      <MapBg draw={draw} ledge={ledge} ghost={ghost} />
      <Walker x={pos.x} y={pos.y} look={-1} />
      {showB7 ? <SpeechAt x={pos.x} y={pos.y - 115} o={b7} zh="月见山已经在我身后了" en="Mt Moon is behind me" /> : null}
      {showB10 ? <SpeechAt x={pos.x} y={pos.y - 115} o={b10} zh="我只是往西走过头了" en="I overshot far west" /> : null}
      {showB12 ? <SpeechAt x={pos.x + 40} y={pos.y - 115} o={b12} zh="我不想再绕圈了" en="I’m going to stop rather than keep looping" /> : null}
      <div style={{position: 'absolute', left: 60, top: 60, display: 'flex', gap: 22}}>
        <Sticky text="宝可梦中心：在东边" w={320} rot={-2} size={30} style={{opacity: note1}} />
        <Sticky text={'月见山：搞定 ✓\n“Mt Moon DONE”'} w={300} rot={3} size={30} style={{opacity: note2, whiteSpace: 'pre-line'}} />
      </div>
      {falls > 0 ? (
        <div style={{position: 'absolute', left: 560, top: 860, fontFamily: SANS, fontSize: 52, fontWeight: 900, color: '#fff', background: C.red, padding: '6px 22px', borderRadius: 16, boxShadow: '0 10px 30px rgba(194,65,45,0.35)'}}>掉下去 ×{falls}</div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', opacity: end}}>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 900, color: '#fff', background: 'rgba(31,30,29,0.85)', padding: '10px 30px', borderRadius: 16}}>✕ 退回尼比市，再也没到华蓝市</div>
      </div>
    </AbsoluteFill>
  );
};

const FixedRun: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSince(14);
  const L = useScene_lines();
  const t15 = L[15] - L[14];
  const t16 = L[16] - L[14];
  const fix = useAt(14, 30, 16);
  const scan = useAt(14, 0, 30);
  const b = useAt(15, 0, 12);
  const arr = useAt(16, 0, 14);
  const c0 = t15 + 34, c1 = t16 - 20;
  const kfs: KF[] = [
    [0, 610, 650],
    [50, 610, 650],
    [t15 - 6, 735, 612],
    [c0, 735, 612],
    [c1, 1360, 612],
    [t16 + 2, 1520, 650],
    [t16 + 26, 1790, 585],
  ];
  const pos = along(kfs, s);
  const inCave = s > c0 + 2 && s < c1 - 2;
  const caveP = clamp01((s - c0) / Math.max(1, c1 - c0));
  const curve = (p: number) => ({x: (1 - p) * (1 - p) * 740 + 2 * (1 - p) * p * 1050 + p * p * 1360, y: (1 - p) * (1 - p) * 590 + 2 * (1 - p) * p * 400 + p * p * 590});
  return (
    <AbsoluteFill>
      <MapBg draw={1} arrived={arr} />
      {/* dotted passage through the cave */}
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 22}).map((_, i) => {
          const p = (i + 0.5) / 22;
          const q = curve(p);
          return <circle key={i} cx={q.x} cy={q.y} r="6" fill="#fff" opacity={s > c0 && p <= caveP ? 0.95 : 0} />;
        })}
      </svg>
      <Walker x={pos.x} y={pos.y} look={1} o={inCave ? 0 : 1} />
      {inCave ? <div style={{position: 'absolute', left: curve(caveP).x - 14, top: curve(caveP).y - 14, width: 28, height: 28, borderRadius: 28, background: '#FF9A62', boxShadow: '0 0 24px #FF9A62', opacity: 0.6 + 0.4 * Math.sin(f / 3)}} /> : null}
      {s >= t15 - 4 && s < c0 + 4 ? <SpeechAt x={pos.x} y={pos.y - 115} o={b} zh="我得找到洞口，重新进去" en="Now I need to find the Mt Moon cave entrance to re-enter" tone="olive" /> : null}
      <div style={{position: 'absolute', left: 60, top: 60, display: 'flex', gap: 18, alignItems: 'center'}}>
        <div style={{width: 300, height: 120, background: C.ink, borderRadius: 14, padding: '12px 16px', boxSizing: 'border-box', fontFamily: MONO, fontSize: 18, color: '#BDB5A8', lineHeight: 1.5, position: 'relative', overflow: 'hidden', opacity: scan}}>
          <div style={{color: '#E9E1D2', fontFamily: SANS, fontWeight: 700, fontSize: 18}}>原始日志</div>
          <div>&gt; 走出宝可梦中心</div>
          <div style={{color: fix > 0.5 ? '#F2A486' : undefined}}>&gt; 洞口就在门外不远处</div>
        </div>
        <div style={{position: 'relative'}}>
          <Sticky text="宝可梦中心：在东边" w={300} rot={2} size={28} style={{opacity: 1 - fix * 0.5}} />
          <div style={{position: 'absolute', left: 10, right: 10, top: '48%', height: 6, background: C.red, transform: `scaleX(${fix})`, transformOrigin: 'left'}} />
        </div>
        <div style={{fontSize: 44, color: '#fff', opacity: fix, fontWeight: 900, textShadow: '0 2px 8px rgba(0,0,0,0.4)'}}>→</div>
        <Sticky text="在西边，就在洞口旁" w={300} rot={-2} size={28} color="#DCE8C8" style={{opacity: fix, transform: `rotate(-2deg) scale(${0.8 + 0.2 * fix})`}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center', opacity: arr}}>
        <div style={{fontFamily: SANS, fontSize: 48, fontWeight: 900, color: '#fff', background: C.olive, padding: '10px 34px', borderRadius: 18, transform: `scale(${0.8 + 0.2 * arr})`, boxShadow: '0 12px 30px rgba(0,0,0,0.25)'}}>★ 第 1935 步，到达华蓝市</div>
      </div>
    </AbsoluteFill>
  );
};

const Fig8: React.FC = () => {
  const e = useEnter(0, 18);
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: e, transform: `translateY(${(1 - e) * 30}px)`}}>
        <div style={{width: 1500, height: 780, borderRadius: 24, overflow: 'hidden', boxShadow: '0 30px 80px rgba(60,40,20,0.16)', position: 'relative', background: '#fff'}}>
          <Img src={staticFile('article/fig8.jpg')} style={{position: 'absolute', left: -(330 * 1.75) + 30, top: -(90 * 1.75) + 20, width: 1512 * 1.75}} />
        </div>
        <div style={{fontFamily: SANS, fontSize: 28, color: C.sub}}>
          <span style={{color: C.clay, fontWeight: 800}}>橙线：</span>做过梦的记忆，第 1935 步到达华蓝市 · <span style={{color: C.sky, fontWeight: 800}}>蓝线：</span>没纠正，掉下台阶退回尼比市
        </div>
      </div>
      <Foot>原文 Figure 8</Foot>
    </Center>
  );
};

// small helper to read raw line offsets
const useScene_lines = () => useScene().lines;

export const Dream1: React.FC = () => (
  <Cuts
    plan={[
      [0, <DreamFixTitle key="a" />],
      [2, <NoteWrong key="b" />],
      [4, <RawRun key="c" />],
      [13, <Question key="q" q="那如果，让它做个梦呢？" dark />],
      [14, <FixedRun key="d" />],
      [16, <Fig8 key="e" />, 55],
    ]}
  />
);

// =============== WIKI ===============
const NotesToWiki: React.FC = () => {
  const s = useSince(0);
  const p = ease(s, 20, 70);
  const l = useAt(1, 0, 30);
  const pages = Array.from({length: 9}).map((_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return {
      sx: 300 + rnd(i) * 1300,
      sy: 250 + rnd(i + 30) * 600,
      rot: (rnd(i + 9) - 0.5) * 40,
      tx: 960 + Math.cos(a) * 380 * (i === 0 ? 0 : 1),
      ty: 560 + Math.sin(a) * 260 * (i === 0 ? 0 : 1),
    };
  });
  const links = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [1, 2], [3, 4], [5, 6], [7, 8], [2, 3], [6, 7],
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 64, fontWeight: 700}}>做梦 ②：把零散笔记，整理成一本 wiki</div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {links.map(([a, b], i) => (
          <line key={i} x1={pages[a].tx} y1={pages[a].ty} x2={pages[b].tx} y2={pages[b].ty} stroke={C.clay} strokeWidth="4" opacity={clamp01(l * links.length - i) * 0.8} />
        ))}
      </svg>
      {pages.map((pg, i) => {
        const x = pg.sx + (pg.tx - pg.sx) * p;
        const y = pg.sy + (pg.ty - pg.sy) * p;
        const r = pg.rot * (1 - p);
        return (
          <div key={i} style={{position: 'absolute', left: x - 70, top: y - 55, width: 140, height: 110, transform: `rotate(${r}deg)`, background: p > 0.5 ? (i === 0 ? C.ink : C.paper) : '#F7E7B4', borderRadius: p > 0.5 ? 14 : 4, boxShadow: '0 10px 24px rgba(60,40,20,0.14)', outline: p > 0.5 ? `2px solid ${C.line}` : undefined, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 16px', gap: 8, boxSizing: 'border-box'}}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{height: 8, width: `${90 - k * 20}%`, borderRadius: 4, background: i === 0 && p > 0.5 ? '#F2A486' : '#CFC5B3'}} />
            ))}
          </div>
        );
      })}
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 34, color: C.sub, opacity: l}}>每页讲一件事 · 页和页互相链接 · 像一张知识地图</div>
      <Tag kind="demo" />
    </AbsoluteFill>
  );
};

const Corpus: React.FC = () => {
  const a = useAt(2, 0, 18);
  const b = useAt(3, 0, 30);
  const c = useAt(4, 0, 18);
  const verbs = ['读资料', '写页面', '合并重复', '核对来源'];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: a}}>
        <div style={{fontFamily: SERIF, fontSize: 68, fontWeight: 700}}>这有多大用？拿真资料来测</div>
        <div style={{fontFamily: SANS, fontSize: 30, color: C.sub, marginTop: 12}}>Stainless 公司（Anthropic 今年 5 月收购）的内部资料 · 出 25 道题来考</div>
      </div>
      <Row gap={80} style={{top: -30}}>
        <div style={{textAlign: 'center', fontFamily: SANS, opacity: b}}>
          <div style={{fontSize: 150, fontWeight: 900, lineHeight: 1}}>
            <Count to={35} p={b} /> <span style={{fontSize: 70}}>万</span>
          </div>
          <div style={{fontSize: 34, color: C.sub}}>个文件</div>
        </div>
        <div style={{width: 3, height: 200, background: C.line}} />
        <div style={{textAlign: 'center', fontFamily: SANS, opacity: b}}>
          <div style={{fontSize: 150, fontWeight: 900, lineHeight: 1}}>
            ≈<Count to={4.2} p={b} dec={1} /> <span style={{fontSize: 70}}>亿</span>
          </div>
          <div style={{fontSize: 34, color: C.sub}}>token</div>
        </div>
      </Row>
      <div style={{position: 'absolute', bottom: 190, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: c}}>
        <div style={{fontFamily: SANS, fontSize: 34, fontWeight: 800, marginRight: 10}}>Opus 5 一轮接一轮地做梦：</div>
        {verbs.map((v, i) => (
          <div key={v} style={{opacity: clamp01(c * 4 - i), background: C.ink, color: '#fff', fontFamily: SANS, fontSize: 32, fontWeight: 700, padding: '12px 26px', borderRadius: 999}}>{v}</div>
        ))}
      </div>
      <Tag kind="article" text="原文实验" />
    </AbsoluteFill>
  );
};

// ---- three.js knowledge graph ----
const NODES = 222, OLD = 103, LINKS0 = 766, LINKS1 = 12893;
const useGraph = () =>
  useMemo(() => {
    const pos: THREE.Vector3[] = [];
    for (let i = 0; i < NODES; i++) {
      const u = rnd(i * 3 + 1), v = rnd(i * 3 + 2), w = rnd(i * 3 + 3);
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1);
      const r = (i < OLD ? 1.0 : 1.35) * (0.45 + 0.55 * Math.cbrt(w));
      pos.push(new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.8, r * Math.cos(ph)));
    }
    const pairs: number[] = [];
    const seen = new Set<number>();
    let k = 0;
    const add = (a: number, b: number) => {
      if (a === b) return false;
      const key = Math.min(a, b) * 1000 + Math.max(a, b);
      if (seen.has(key)) return false;
      seen.add(key);
      pairs.push(a, b);
      return true;
    };
    while (pairs.length / 2 < LINKS0) {
      const a = Math.floor(rnd(k++ + 5000) * OLD), b = Math.floor(rnd(k++ + 9000) * OLD);
      add(a, b);
    }
    while (pairs.length / 2 < LINKS1) {
      const a = Math.floor(rnd(k++ + 5000) * NODES);
      const b = Math.floor(rnd(k++ + 9000) * NODES);
      if (a < OLD && b < OLD && rnd(k + 77) > 0.25) continue;
      add(a, b);
    }
    const arr = new Float32Array(pairs.length * 3);
    pairs.forEach((n, i) => {
      arr[i * 3] = pos[n].x;
      arr[i * 3 + 1] = pos[n].y;
      arr[i * 3 + 2] = pos[n].z;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return {pos, geo};
  }, []);

const GraphScene: React.FC<{grow: number}> = ({grow}) => {
  const f = useCurrentFrame();
  const {pos, geo} = useGraph();
  const nodes = Math.round(OLD + (NODES - OLD) * grow);
  const links = Math.round(LINKS0 + (LINKS1 - LINKS0) * grow * grow);
  geo.setDrawRange(0, links * 2);
  const rot = f / 260;
  return (
    <group rotation={[0.25, rot, 0]}>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color={grow > 0.02 ? '#D97757' : '#8C877E'} transparent opacity={0.05 + 0.25 * (1 - grow)} />
      </lineSegments>
      {pos.slice(0, nodes).map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i < OLD ? 0.028 : 0.024, 12, 12]} />
          <meshBasicMaterial color={i < OLD ? '#F3EEE3' : '#D97757'} />
        </mesh>
      ))}
    </group>
  );
};

const Graph3D: React.FC = () => {
  const {width, height} = useVideoConfig();
  const a = useAt(5, 0, 18);
  const g = useAt(6, 0, 70);
  const pages = Math.round(103 + (222 - 103) * g);
  const links = Math.round(766 + (12893 - 766) * g * g);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 3.6], fov: 50}}>
        <GraphScene grow={g} />
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 120, top: 330, fontFamily: SANS, color: '#fff', opacity: a}}>
        <div style={{fontSize: 30, color: '#BDB5A8'}}>{g < 0.05 ? '做梦 2 轮之后' : '做梦 128 轮之后'}</div>
        <div style={{fontSize: 110, fontWeight: 900, lineHeight: 1.05, marginTop: 10}}>{pages}<span style={{fontSize: 44, marginLeft: 12}}>页</span></div>
        <div style={{fontSize: 64, fontWeight: 800, color: '#F2A486'}}>{links.toLocaleString('en-US')}<span style={{fontSize: 34, marginLeft: 12}}>条链接</span></div>
        <div style={{fontFamily: SERIF, fontSize: 50, fontWeight: 700, marginTop: 30}}>{g < 0.05 ? '像新员工的第一天' : '像一个老员工'}</div>
      </div>
      <div style={{position: 'absolute', right: 110, bottom: 140, fontFamily: SANS, fontSize: 22, color: '#BDB5A8', textAlign: 'right'}}>
        每个点是一页，每条线是一个链接<br />页数和链接数取自原文 Figure 10，图形为重绘
      </div>
      <Tag kind="demo" text="three.js 三维示意" />
    </AbsoluteFill>
  );
};

// ---- line chart (Figure 10 center) ----
const XS = [2, 4, 8, 16, 32, 64, 96, 128];
const WIKI = [13, 19, 25, 31, 36, 42, 45, 48];
const BOTH = [54, 55, 55, 56, 58, 60, 60, 61];
const LineChart: React.FC = () => {
  const p1 = useAt(7, 0, 50);
  const p2 = useAt(8, 0, 16);
  const p3 = useAt(8, 10, 50);
  const save = useAt(8, 70, 16);
  const X0 = 300, X1 = 1300, Y0 = 880, Y1 = 260;
  const xp = (v: number) => X0 + ((Math.log2(v) - 1) / 6) * (X1 - X0);
  const yp = (v: number) => Y0 - (v / 70) * (Y0 - Y1);
  const path = (ys: number[], p: number) => {
    if (p <= 0.001) return '';
    const n = Math.max(1, Math.ceil(p * (XS.length - 1)));
    return XS.slice(0, n + 1).map((x, i) => `${i ? 'L' : 'M'}${xp(x)} ${yp(ys[i])}`).join(' ');
  };
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, left: 300, fontFamily: SERIF, fontSize: 56, fontWeight: 700}}>25 道题的得分 <span style={{fontFamily: SANS, fontSize: 28, color: C.sub, fontWeight: 500}}>（满足评分标准的比例）</span></div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {[0, 20, 40, 60].map((v) => (
          <g key={v}>
            <line x1={X0} x2={X1} y1={yp(v)} y2={yp(v)} stroke={C.line} strokeWidth="2" />
            <text x={X0 - 20} y={yp(v) + 9} textAnchor="end" fontFamily={SANS} fontSize="26" fill={C.faint}>{v}%</text>
          </g>
        ))}
        {[2, 8, 32, 128].map((x) => (
          <text key={x} x={xp(x)} y={Y0 + 44} textAnchor="middle" fontFamily={SANS} fontSize="26" fill={C.faint}>{x}M</text>
        ))}
        <text x={(X0 + X1) / 2} y={Y0 + 92} textAnchor="middle" fontFamily={SANS} fontSize="26" fill={C.sub}>做梦投入的 token（对数刻度）→ wiki 越长越大</text>
        {/* wiki alone */}
        <path d={path(WIKI, p1)} stroke={C.ink} strokeWidth="6" fill="none" />
        {XS.slice(0, Math.ceil(p1 * 7) + 1).map((x, i) => <circle key={i} cx={xp(x)} cy={yp(WIKI[i])} r="9" fill={C.ink} />)}
        {/* search only */}
        <line x1={X0} x2={X0 + (X1 - X0) * p2} y1={yp(53)} y2={yp(53)} stroke={C.sky} strokeWidth="5" strokeDasharray="14 10" />
        {/* both */}
        <path d={path(BOTH, p3)} stroke={C.clay} strokeWidth="7" fill="none" />
        {XS.slice(0, Math.ceil(p3 * 7) + 1).map((x, i) => (p3 > 0 ? <circle key={i} cx={xp(x)} cy={yp(BOTH[i])} r="10" fill={C.clay} /> : null))}
      </svg>
      <div style={{position: 'absolute', left: X1 + 30, top: yp(48) + 34, fontFamily: SANS, opacity: p1}}>
        <div style={{fontSize: 30, fontWeight: 800}}>只靠 wiki</div>
        <div style={{fontSize: 52, fontWeight: 900}}>13% → 48%</div>
      </div>
      <div style={{position: 'absolute', left: X1 + 30, top: yp(53) - 22, fontFamily: SANS, opacity: p2, color: C.sky}}>
        <div style={{fontSize: 30, fontWeight: 800}}>只用搜索：53%</div>
      </div>
      <div style={{position: 'absolute', left: X1 + 30, top: yp(61) - 118, fontFamily: SANS, opacity: p3, color: C.clay}}>
        <div style={{fontSize: 30, fontWeight: 800}}>搜索 + wiki</div>
        <div style={{fontSize: 52, fontWeight: 900}}>54% → 61%</div>
      </div>
      <div style={{position: 'absolute', left: X0, top: 200, fontFamily: SANS, fontSize: 30, fontWeight: 800, color: C.olive, opacity: save, background: C.oliveSoft, padding: '8px 20px', borderRadius: 12}}>每题还省了约 2 万 token</div>
      <Foot>数据：原文 Figure 10（中间点为目测）</Foot>
    </AbsoluteFill>
  );
};

const Merger: React.FC = () => {
  const a = useAt(9, 0, 18);
  const b = useAt(10, 0, 30);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 220, width: 700, opacity: a}}>
        <div style={{fontFamily: SERIF, fontSize: 62, fontWeight: 700, lineHeight: 1.3}}>24 道并购问题</div>
        <div style={{fontFamily: SANS, fontSize: 32, color: C.sub, marginTop: 20, lineHeight: 1.6}}>超过一半要把好几份文件的信息拼起来，<br />很多还要判断、要计算</div>
        <div style={{display: 'flex', gap: 14, marginTop: 40}}>
          {[0, 1, 2, 3].map((i) => (
            <FileIcon key={i} size={80} lines={4} />
          ))}
        </div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {[
          ['用 wiki', 87, C.clay],
          ['只用搜索', 73, C.sky],
        ].map(([n, v, col], i) => {
          const x = 1050 + i * 330;
          const h = (v as number) * 6.4 * b;
          return (
            <g key={n as string}>
              <rect x={x} y={900 - h} width={220} height={h} rx="12" fill={col as string} />
              <text x={x + 110} y={900 - h - 24} textAnchor="middle" fontFamily={SANS} fontSize="64" fontWeight="900" fill={C.ink} opacity={b}>
                {Math.round((v as number) * b)}%
              </text>
              <text x={x + 110} y={954} textAnchor="middle" fontFamily={SANS} fontSize="34" fontWeight="800" fill={C.ink}>{n as string}</text>
            </g>
          );
        })}
        <line x1={1010} x2={1660} y1={900} y2={900} stroke={C.ink} strokeWidth="3" />
      </svg>
      <Foot>数据：原文（Harvey LAB 并购文档）</Foot>
    </AbsoluteFill>
  );
};

const NotUniversal: React.FC = () => {
  const a = useAt(11, 0, 18);
  const b = useAt(12, 0, 18);
  const s = useSince(12);
  const mx = interpolate(s, [0, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', opacity: a}}>
        <div style={{display: 'inline-flex', width: 84, height: 84, borderRadius: 84, background: C.clay, color: '#fff', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontSize: 56, fontWeight: 900, marginBottom: 20}}>?</div>
        <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 700}}>wiki 是不是越大越好？</div>
      </div>
      <Row gap={80} style={{top: 90}}>
        <div style={{position: 'relative', opacity: b}}>
          <FileIcon size={260} lines={7} />
          <div style={{position: 'absolute', left: 60 + mx * 60, top: 120 + mx * 40, fontSize: 120}}>🔍</div>
          <div style={{position: 'absolute', left: 40, top: 210, width: 180, height: 22, background: 'rgba(217,119,87,0.5)', opacity: mx > 0.9 ? 1 : 0}} />
        </div>
        <div style={{fontFamily: SANS, opacity: b, width: 760}}>
          <div style={{fontSize: 40, fontWeight: 900, color: C.red, marginBottom: 10}}>不是。</div>
          <div style={{fontSize: 48, fontWeight: 800, lineHeight: 1.4}}>答案在一份文件里就能搜到</div>
          <div style={{fontSize: 48, fontWeight: 800, lineHeight: 1.4, color: C.sub}}>→ wiki 帮不上什么忙</div>
        </div>
      </Row>
      <Tag kind="article" text="原文结论" />
    </AbsoluteFill>
  );
};

const Borges: React.FC = () => {
  const b = useAt(14, 0, 18);
  return (
    <AbsoluteFill>
      <Pic src="img/map.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.02, 1.1]} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(31,30,29,0.78) 0%, rgba(31,30,29,0) 45%)'}} />
      <div style={{position: 'absolute', left: 120, top: 150}}>
        <div style={{background: 'rgba(251,248,241,0.94)', borderRadius: 22, padding: '22px 34px', fontFamily: SANS, boxShadow: '0 20px 50px rgba(0,0,0,0.15)'}}>
          <div style={{fontSize: 30, color: C.sub, fontWeight: 700}}>原文：有一次</div>
          <div style={{fontSize: 48, fontWeight: 900, marginTop: 6}}>wiki 写得比原始资料<span style={{color: C.clay}}>还长</span></div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 130, textAlign: 'center', fontFamily: SERIF, color: '#fff', opacity: b}}>
        <div style={{fontSize: 30, fontFamily: SANS, color: '#E9E1D2'}}>博尔赫斯《论科学的精确性》</div>
        <div style={{fontSize: 64, fontWeight: 700, marginTop: 8}}>和帝国一样大的地图，等于什么都没概括</div>
      </div>
      <Tag kind="ai" text="ChatGPT 生成" x={120} y={80} />
    </AbsoluteFill>
  );
};

export const Wiki: React.FC = () => (
  <Cuts
    plan={[
      [0, <NotesToWiki key="a" />],
      [2, <Corpus key="b" />],
      [5, <Graph3D key="c" />],
      [7, <LineChart key="d" />],
      [9, <Merger key="e" />],
      [11, <NotUniversal key="f" />],
      [13, <Borges key="g" />],
    ]}
  />
);
