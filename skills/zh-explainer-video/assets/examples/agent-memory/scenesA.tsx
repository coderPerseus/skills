import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {C, SANS, SERIF, MONO, Cuts, Tag, Pic, Heading, Card, Center, Row, useAt, useSince, useEnter, ease, clamp01, Chip, Question, Foot} from './theme';
import {Bot, FileIcon, Sticky} from './parts';

// =============== HOOK ===============
const ForgetShot: React.FC = () => {
  const p1 = useAt(1, 0, 18);
  const t = useEnter(6, 20);
  return (
    <AbsoluteFill>
      <Pic src="img/forget.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.04, 1.12]} origin="45% 45%" />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(243,238,227,0.92) 0%, rgba(243,238,227,0.55) 32%, rgba(243,238,227,0) 55%)'}} />
      <div style={{position: 'absolute', left: 110, top: 300, fontFamily: SERIF, opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>
        <div style={{fontSize: 96, fontWeight: 700, color: C.ink, lineHeight: 1.15}}>你的 AI</div>
        <div style={{fontSize: 130, fontWeight: 700, color: C.clay, lineHeight: 1.12}}>是个金鱼脑</div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 600, display: 'flex', gap: 18, opacity: p1}}>
        {['新对话 1', '新对话 2', '新对话 3'].map((s, i) => {
          const e = clamp01(p1 * 3 - i);
          return (
            <div key={s} style={{opacity: e, transform: `translateY(${(1 - e) * 20}px)`, background: '#fff', borderRadius: 18, padding: '16px 22px', fontFamily: SANS, boxShadow: '0 10px 30px rgba(60,40,20,0.12)'}}>
              <div style={{fontSize: 24, fontWeight: 700, color: C.ink}}>{s}</div>
              <div style={{fontSize: 20, color: C.faint, marginTop: 6}}>记忆：空</div>
            </div>
          );
        })}
      </div>
      <Tag kind="ai" text="ChatGPT 生成" x={110} y={200} />
    </AbsoluteFill>
  );
};

const ArticleCard: React.FC = () => {
  const e = useEnter(0, 20);
  const e2 = useEnter(10, 20);
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: e, transform: `translateY(${(1 - e) * 30}px)`}}>
        <div style={{width: 1240, height: 610, borderRadius: 26, overflow: 'hidden', boxShadow: '0 30px 80px rgba(60,40,20,0.18)', position: 'relative', background: '#fff'}}>
          <Img src={staticFile('article/header.jpg')} style={{position: 'absolute', left: -210, top: -130, width: 1660}} />
        </div>
        <div style={{fontFamily: SERIF, fontSize: 54, fontWeight: 700, color: C.ink, opacity: e2}}>《智能体记忆的组成》<span style={{fontFamily: SANS, fontSize: 30, color: C.sub, fontWeight: 500, marginLeft: 20}}>Anthropic · 2026.11.06</span></div>
      </div>
    </Center>
  );
};

const DreamHook: React.FC = () => {
  const t = useEnter(8, 20);
  const g = useEnter(0, 18);
  return (
    <AbsoluteFill>
      <Pic src="img/dream.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.06, 1.1]} />
      <AbsoluteFill style={{background: 'rgba(36,35,43,0.62)'}} />
      <div style={{position: 'absolute', left: 960 - 560, top: 150, opacity: g, transform: `scale(${0.94 + 0.06 * g})`}}>
        <Pic src="img/dream.gif" gif w={1120} h={626} radius={24} zoom={[1, 1]} style={{outline: '6px solid rgba(255,255,255,0.9)'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontFamily: SERIF, opacity: t, transform: `translateY(${(1 - t) * 26}px)`}}>
        <span style={{fontSize: 84, fontWeight: 700, color: '#fff'}}>睡一觉、做个梦，</span>
        <span style={{fontSize: 84, fontWeight: 700, color: '#F2A486'}}>记性反而更好</span>
      </div>
      <Tag kind="ai" text="ChatGPT 生成的 GIF" x={400} y={90} />
    </AbsoluteFill>
  );
};

const Double: React.FC = () => {
  const g = useEnter(6, 34);
  const x = useEnter(36, 16);
  const H = 520;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 170, top: 300, fontFamily: SERIF}}>
        <div style={{fontSize: 40, fontFamily: SANS, color: C.sub, fontWeight: 700}}>同一个模型 · 同一个任务</div>
        <div style={{fontSize: 92, fontWeight: 700, marginTop: 16, lineHeight: 1.2}}>有没有记忆<br />差了<span style={{color: C.clay}}>一倍</span></div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <line x1={1010} x2={1690} y1={860} y2={860} stroke={C.ink} strokeWidth="3" />
        {[
          ['没有记忆', 0.306, '#D9CFBD'],
          ['有记忆', 0.61, C.clay],
        ].map(([n, v, col], i) => {
          const h = (v as number) * H * 1.35 * g;
          const xx = 1060 + i * 330;
          return (
            <g key={n as string}>
              <rect x={xx} y={860 - h} width={220} height={h} rx="14" fill={col as string} />
              <text x={xx + 110} y={860 - h - 26} textAnchor="middle" fontFamily={SANS} fontSize="60" fontWeight="900" fill={C.ink} opacity={g}>
                {((v as number) * g).toFixed(2)}
              </text>
              <text x={xx + 110} y={912} textAnchor="middle" fontFamily={SANS} fontSize="34" fontWeight="800" fill={C.ink}>
                {n as string}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 1600, top: 230, fontFamily: SANS, fontSize: 90, fontWeight: 900, color: C.clay, opacity: x, transform: `scale(${0.5 + 0.5 * x}) rotate(-8deg)`}}>×2</div>
      <Foot>Sonnet 5 · CL-Bench 得分 · 原文 Figure 3</Foot>
    </AbsoluteFill>
  );
};

const Roadmap: React.FC = () => {
  const steps = ['人是怎么记住事的', 'AI 的记忆分几层', '该记什么', '做梦的 5 个用处'];
  return (
    <Center>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        {steps.map((t, i) => {
          const e = useEnter(i * 9, 16);
          return (
            <React.Fragment key={t}>
              {i > 0 ? <div style={{fontFamily: SANS, fontSize: 48, color: C.clay, opacity: e}}>→</div> : null}
              <div style={{opacity: e, transform: `translateY(${(1 - e) * 30}px)`, background: i === 3 ? C.ink : C.paper, color: i === 3 ? '#fff' : C.ink, borderRadius: 26, padding: '30px 34px', fontFamily: SANS, boxShadow: '0 18px 50px rgba(60,40,20,0.12)', outline: `2px solid ${i === 3 ? C.ink : C.line}`}}>
                <div style={{fontFamily: SERIF, fontSize: 30, color: C.clay, fontWeight: 700}}>0{i + 1}</div>
                <div style={{fontSize: 40, fontWeight: 800, marginTop: 6}}>{t}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </Center>
  );
};

export const Hook: React.FC = () => (
  <Cuts
    plan={[
      [0, <ForgetShot key="a" />],
      [2, <Question key="q" q="那到底怎么让 AI 记住事情？" />],
      [3, <ArticleCard key="b" />],
      [4, <DreamHook key="c" />],
      [5, <Double key="d" />],
      [6, <Roadmap key="e" />],
    ]}
  />
);

// =============== BRAIN ===============
const BRAIN = 'M330 560 C250 560 200 500 205 430 C150 400 150 320 205 290 C200 220 260 170 330 175 C360 120 440 100 500 125 C550 85 640 85 690 125 C760 105 840 140 860 200 C930 210 970 280 950 340 C990 390 975 470 920 495 C915 560 850 600 790 585 C760 630 690 640 650 610 C610 640 540 640 510 600 C470 620 400 610 380 575 Z';
const HIP = {x: 590, y: 420};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const CORTEX = Array.from({length: 26}).map((_, i) => {
  const a = (i / 26) * Math.PI * 2;
  return {x: 580 + Math.cos(a) * (300 + rnd(i) * 30), y: 360 + Math.sin(a) * (190 + rnd(i + 9) * 20), keep: rnd(i + 3) > 0.55};
});

const BrainAnim: React.FC = () => {
  const f = useCurrentFrame();
  const draw = useAt(2, 0, 30);
  const day = useAt(2, 8, 14);
  const fade = useAt(4, 30, 20);
  const nightP = useAt(3, 0, 24);
  const store = useAt(4, 0, 30);
  const disk = useAt(5, 0, 18);
  const s1 = useSince(2, 6);
  const s3 = useSince(3);
  // incoming experiences (day)
  const N = 14;
  const exps = Array.from({length: N}).map((_, i) => {
    const t0 = i * 7;
    const p = ease(s1 - t0, 0, 26);
    const imp = [1, 4, 7, 10, 12].includes(i);
    return {i, p, imp, sx: -40, sy: 220 + rnd(i) * 360};
  });
  const nightBg = nightP;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: C.night, opacity: nightBg * 0.92}} />
      <Tag kind="article" text="原文开头：人脑怎么记东西" />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
        <g transform="translate(380 130)">
          {/* sun / moon */}
          <g opacity={day * (1 - nightP)} transform="translate(1050 40)">
            <circle r="46" fill="#F2B84B" />
            {Array.from({length: 8}).map((_, k) => (
              <line key={k} x1={Math.cos((k * Math.PI) / 4) * 62} y1={Math.sin((k * Math.PI) / 4) * 62} x2={Math.cos((k * Math.PI) / 4) * 80} y2={Math.sin((k * Math.PI) / 4) * 80} stroke="#F2B84B" strokeWidth="6" strokeLinecap="round" />
            ))}
          </g>
          <g opacity={nightP} transform="translate(1050 40)">
            <path d="M20 -44 A48 48 0 1 0 20 44 A38 38 0 1 1 20 -44" fill="#F3E3B5" />
          </g>
          {/* brain outline */}
          <path d={BRAIN} fill={nightP > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(217,119,87,0.05)'} stroke={nightP > 0.5 ? '#E9E1D2' : C.ink} strokeWidth="5" strokeDasharray="3000" strokeDashoffset={3000 * (1 - draw)} strokeLinejoin="round" />
          {/* sulci, stem, cerebellum */}
          <g opacity={draw} fill="none" stroke={nightP > 0.5 ? '#9F978A' : '#B8AE9E'} strokeWidth="5" strokeLinecap="round">
            <path d="M300 300 C360 260 420 300 470 260" />
            <path d="M520 200 C560 240 620 220 660 250" />
            <path d="M720 190 C760 240 820 230 850 280" />
            <path d="M260 420 C320 400 380 440 430 400" />
            <path d="M780 360 C820 330 880 360 900 410" />
            <path d="M560 300 C600 330 650 320 690 300" />
            <path d="M700 520 C740 490 800 520 830 500" />
          </g>
          <path d="M640 612 C650 660 660 700 690 740 L740 740 C720 700 715 660 720 612" fill={nightP > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(217,119,87,0.06)'} stroke={nightP > 0.5 ? '#E9E1D2' : C.ink} strokeWidth="5" opacity={draw} />
          <ellipse cx="820" cy="610" rx="90" ry="55" fill={nightP > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(217,119,87,0.05)'} stroke={nightP > 0.5 ? '#E9E1D2' : C.ink} strokeWidth="5" opacity={draw} />
          {/* cortex band */}
          <path d={BRAIN} fill="none" stroke={C.clay} strokeOpacity={0.25 * store} strokeWidth="40" />
          {/* hippocampus */}
          <g opacity={draw}>
            <path d={`M${HIP.x - 70} ${HIP.y} C${HIP.x - 60} ${HIP.y - 50} ${HIP.x + 20} ${HIP.y - 60} ${HIP.x + 55} ${HIP.y - 20} C${HIP.x + 80} ${HIP.y + 10} ${HIP.x + 50} ${HIP.y + 45} ${HIP.x + 20} ${HIP.y + 30}`} fill="none" stroke={C.clay} strokeWidth="22" strokeLinecap="round" />
          </g>
          {/* day: experiences flying into hippocampus */}
          {exps.map(({i, p, imp, sx, sy}) => {
            if (p <= 0) return null;
            const x = sx + (HIP.x - sx) * p;
            const y = sy + (HIP.y - sy) * p - Math.sin(p * Math.PI) * 60;
            const faded = imp ? 1 : 1 - fade * 0.8;
            const col = imp ? C.clay : fade > 0.3 ? C.faint : C.sky;
            const st = clamp01(store);
            // after night, important ones travel to cortex
            if (imp && s3 > 0) {
              const k = [1, 4, 7, 10, 12].indexOf(i);
              const tgt = CORTEX.filter((c) => c.keep)[k % 8];
              const q = ease(s3 - k * 10, 0, 34);
              const rx = HIP.x + (tgt.x - HIP.x) * q;
              const ry = HIP.y + (tgt.y - HIP.y) * q - Math.sin(q * Math.PI) * 80;
              return <circle key={i} cx={rx} cy={ry} r={12 + 6 * st} fill={C.clay} opacity={0.95} />;
            }
            return <circle key={i} cx={x + (i % 3) * 8} cy={y + (i % 4) * 6} r={10} fill={col} opacity={faded * (nightP > 0.5 && !imp ? 0.2 : 1)} />;
          })}
          {/* replay pulses */}
          {nightP > 0.2
            ? Array.from({length: 6}).map((_, k) => {
                const ph = ((f + k * 17) % 60) / 60;
                return <circle key={k} cx={HIP.x} cy={HIP.y} r={20 + ph * 140} fill="none" stroke="#F2A486" strokeOpacity={(1 - ph) * 0.5 * nightP} strokeWidth="3" />;
              })
            : null}
          {/* cortex stored nodes */}
          {CORTEX.filter((c) => c.keep).map((c, k) => (
            <circle key={k} cx={c.x} cy={c.y} r={9} fill="#F2A486" opacity={store * 0.9} />
          ))}
        </g>
      </svg>
      {/* labels */}
      <div style={{position: 'absolute', left: 1000, top: 610, fontFamily: SANS, opacity: draw}}>
        <div style={{fontSize: 34, fontWeight: 800, color: nightP > 0.5 ? '#fff' : C.ink}}>海马体</div>
        <div style={{fontSize: 26, color: nightP > 0.5 ? '#D8D0C2' : C.sub}}>{nightP > 0.5 ? '睡眠中：回放经历' : '白天：飞快记下'}</div>
      </div>
      <div style={{position: 'absolute', left: 1390, top: 260, fontFamily: SANS, opacity: store}}>
        <div style={{fontSize: 34, fontWeight: 800, color: '#fff'}}>新皮层</div>
        <div style={{fontSize: 26, color: '#D8D0C2'}}>沉淀成长期知识</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 56, textAlign: 'center', fontFamily: SERIF, fontSize: 66, fontWeight: 700, color: '#fff', opacity: disk, transform: `translateY(${(1 - disk) * 20}px)`}}>
        睡觉，是大脑在<span style={{color: '#F2A486'}}>「整理硬盘」</span>
      </div>
      <div style={{position: 'absolute', left: 140, bottom: 150, fontFamily: SANS, fontSize: 26, color: nightP > 0.5 ? '#D8D0C2' : C.sub, opacity: day}}>
        <span style={{display: 'inline-block', width: 14, height: 14, borderRadius: 14, background: C.clay, marginRight: 10}} />重要的经历
        <span style={{display: 'inline-block', width: 14, height: 14, borderRadius: 14, background: C.faint, margin: '0 10px 0 30px'}} />会被慢慢淡忘
      </div>
    </AbsoluteFill>
  );
};

const LOG = ['> 打开 data.csv', '> 运行查询 #12', '> 答案：B（错误）', '> 正确答案是 D', '> 重试：换个字段', '> 运行查询 #13', '> 答案：D（正确）', '> 保存结果'];
const DayNight: React.FC = () => {
  const s = useSince(7);
  const r = useAt(7, 0, 16);
  const n = useAt(7, 70, 30);
  const shown = Math.max(0, Math.min(LOG.length, Math.floor((s - 10) / 7)));
  const tags = ['回头翻日志', '改错', '记笔记'];
  return (
    <Row gap={50}>
      <Card w={760} h={640} e={useAt(7, 0, 16)} style={{display: 'flex', flexDirection: 'column'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Bot size={90} />
          <div>
            <div style={{fontSize: 40, fontWeight: 800}}>白天 · 干活</div>
            <div style={{fontSize: 26, color: C.sub}}>边做边留下工作日志</div>
          </div>
        </div>
        <div style={{marginTop: 26, background: C.ink, borderRadius: 18, padding: '22px 26px', flex: 1, fontFamily: MONO, fontSize: 25, color: '#E9E1D2', lineHeight: 1.6, opacity: r > 0 ? 1 : 0.4}}>
          {LOG.slice(0, shown).map((l) => (
            <div key={l} style={{color: l.includes('错误') ? '#F2A486' : undefined}}>{l}</div>
          ))}
        </div>
      </Card>
      <Card w={760} h={640} e={useAt(7, 50, 16)} dark style={{display: 'flex', flexDirection: 'column', background: C.night}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <Bot size={90} sleep />
          <div>
            <div style={{fontSize: 40, fontWeight: 800}}>空闲 · 回头翻日志</div>
            <div style={{fontSize: 26, color: '#BDB5A8'}}>不用急着干活，可以慢慢想</div>
          </div>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 40}}>
          {tags.map((t, i) => {
            const e = clamp01(n * 3 - i);
            return (
              <div key={t} style={{opacity: e, transform: `translateX(${(1 - e) * 30}px)`, fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 18}}>
                <span style={{width: 50, height: 50, borderRadius: 50, background: C.clay, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28}}>{i + 1}</span>
                {t}
              </div>
            );
          })}
        </div>
      </Card>
      <Tag kind="demo" text="日志内容为示意" />
    </Row>
  );
};

const DreamTitle: React.FC = () => {
  const t = useEnter(4, 20);
  return (
    <AbsoluteFill>
      <Pic src="img/dream.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.08, 1.0]} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(36,35,43,0.82) 0%, rgba(36,35,43,0.5) 40%, rgba(36,35,43,0) 65%)'}} />
      <div style={{position: 'absolute', left: 120, top: 330, fontFamily: SERIF, opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>
        <div style={{fontSize: 46, color: '#F2A486', fontFamily: SANS, fontWeight: 700, letterSpacing: 4}}>DREAMING</div>
        <div style={{fontSize: 150, fontWeight: 700, color: '#fff', lineHeight: 1.1}}>做梦</div>
        <div style={{fontSize: 36, fontFamily: SANS, color: '#E9E1D2', marginTop: 24, lineHeight: 1.6}}>
          利用空闲时间，回头整理记忆
        </div>
        <div style={{fontSize: 22, fontFamily: SANS, color: '#BDB5A8', marginTop: 26}}>思路相关：Letta 与 UC Berkeley 提出的 sleep-time compute</div>
      </div>
      <Tag kind="ai" text="ChatGPT 生成" x={120} y={250} />
    </AbsoluteFill>
  );
};

export const Brain: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question key="q" q="人为什么要睡觉？" sub="只是为了休息吗？" subAt={1} />],
      [2, <BrainAnim key="a" />],
      [6, <Question key="q2" q="那 AI 能不能也这么干？" />],
      [7, <DayNight key="b" />],
      [8, <DreamTitle key="c" />],
    ]}
  />
);

// =============== LAYERS ===============
const Definition: React.FC = () => {
  const a = useAt(0, 0, 16);
  const b = useAt(2, 0, 20);
  const c = useAt(1, 0, 20);
  const yes = ['存成文件', '跨会话保留', '下次开工还能读到'];
  const no = ['改动模型参数', '聊天时的临时记忆', '上下文压缩'];
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
        <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 700, opacity: a}}>AI 的记忆，到底存在哪？</div>
        <div style={{display: 'flex', gap: 40}}>
          <Card w={640} e={b}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.olive, marginBottom: 18}}>算</div>
            {yes.map((t, i) => (
              <div key={t} style={{fontSize: 40, fontWeight: 700, lineHeight: 1.7, opacity: clamp01(b * 3 - i)}}>
                <span style={{color: C.olive, marginRight: 16}}>✓</span>
                {t}
              </div>
            ))}
          </Card>
          <Card w={640} e={c}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.red, marginBottom: 18}}>不算</div>
            {no.map((t, i) => (
              <div key={t} style={{fontSize: 40, fontWeight: 700, lineHeight: 1.7, color: C.sub, opacity: clamp01(c * 3 - i)}}>
                <span style={{color: C.red, marginRight: 16}}>✕</span>
                {t}
              </div>
            ))}
          </Card>
        </div>
      </div>
      <Tag kind="article" text="原文定义" />
    </Center>
  );
};

const Layer: React.FC<{y: number; w: number; e: number; zh: string; en: string; desc: string; icon: React.ReactNode; glow?: number}> = ({y, w, e, zh, en, desc, icon, glow = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: 960 - w / 2,
      top: y,
      width: w,
      height: 118,
      borderRadius: 22,
      background: C.paper,
      outline: `2px solid ${glow > 0 ? C.clay : C.line}`,
      boxShadow: `0 14px 40px rgba(60,40,20,${0.1 + glow * 0.15})`,
      display: 'flex',
      alignItems: 'center',
      padding: '0 34px',
      gap: 26,
      fontFamily: SANS,
      opacity: e,
      transform: `translateY(${(1 - e) * 40}px)`,
      boxSizing: 'border-box',
    }}
  >
    <div style={{width: 90, display: 'flex', justifyContent: 'center'}}>{icon}</div>
    <div style={{flex: 1}}>
      <div style={{fontSize: 40, fontWeight: 800}}>
        {zh} <span style={{fontSize: 24, color: C.faint, fontWeight: 600, marginLeft: 10}}>{en}</span>
      </div>
      <div style={{fontSize: 26, color: C.sub, marginTop: 4}}>{desc}</div>
    </div>
  </div>
);

const MiniGraph: React.FC = () => (
  <svg width="86" height="60" viewBox="0 0 86 60">
    {[
      [10, 12, 44, 30],
      [44, 30, 76, 12],
      [44, 30, 70, 50],
      [10, 12, 16, 48],
    ].map(([a, b, c, d], i) => (
      <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={C.ink} strokeWidth="2.5" />
    ))}
    {[
      [10, 12],
      [44, 30],
      [76, 12],
      [70, 50],
      [16, 48],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="7" fill={i === 1 ? C.clay : C.paper} stroke={C.ink} strokeWidth="2.5" />
    ))}
  </svg>
);

export const LayerStack: React.FC<{base: number; dreamAt?: number; onlyTop?: boolean}> = ({base, dreamAt}) => {
  const f = useCurrentFrame();
  const l1 = useAt(base + 1, 0, 18);
  const l2 = useAt(base + 2, 0, 18);
  const l3 = useAt(base + 3, 0, 18);
  const l4 = useAt(base + 4, 0, 18);
  const d = useAt(dreamAt ?? 999, 0, 24);
  const head = useAt(base, 0, 18);
  const ys = [790, 620, 450, 280];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 64, fontWeight: 700, opacity: head}}>记忆的四层</div>
      {/* dreaming frame */}
      <div style={{position: 'absolute', left: 330, top: 250, width: 1260, height: 690, borderRadius: 30, background: `rgba(217,119,87,${0.1 * d})`, outline: `3px solid rgba(217,119,87,${d})`, opacity: d}}>
        <div style={{position: 'absolute', left: 30, top: 20, fontFamily: SANS, fontSize: 34, fontWeight: 800, color: C.clay}}>做梦 Dreaming</div>
      </div>
      {d > 0 ? (
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          {[620, 450, 280].map((ty, i) => {
            const x = 420 + i * 22;
            const path = `M${x} 820 L${x} ${ty + 60} L${600 - i * 40} ${ty + 60}`;
            const ph = ((f + i * 20) % 50) / 50;
            const total = 820 - (ty + 60);
            const hx = 600 - i * 40 - x;
            const L = total + hx;
            const pos = ph * L;
            const px = pos < total ? x : x + (pos - total);
            const py = pos < total ? 820 - pos : ty + 60;
            return (
              <g key={i} opacity={d}>
                <path d={path} fill="none" stroke={C.clay} strokeWidth="4" />
                <circle cx={px} cy={py} r="8" fill={C.clay} />
              </g>
            );
          })}
        </svg>
      ) : null}
      <Layer y={ys[0]} w={1080} e={l1} zh="工作日志" en="Transcripts" desc="发生过的一切，可以搜索" icon={<FileIcon size={52} lines={5} />} />
      <Layer y={ys[1]} w={940} e={l2} zh="笔记" en="Memory notes" desc="AI 觉得重要、顺手记下的" icon={<Sticky text="" w={56} rot={-6} style={{height: 50, padding: 0}} />} />
      <Layer y={ys[2]} w={800} e={l3} zh="整理出的结构" en="Representations" desc="比如一本互相链接的 wiki" icon={<MiniGraph />} />
      <Layer y={ys[3]} w={660} e={l4} zh="常驻上下文" en="Injected context" desc="每次开工都会自动读入" icon={<Bot size={56} bob={false} />} glow={l4} />
    </AbsoluteFill>
  );
};

const LayersShot: React.FC = () => (
  <AbsoluteFill>
    <LayerStack base={3} dreamAt={8} />
    <Tag kind="figure" text="按原文 Figure 1 重绘" />
  </AbsoluteFill>
);

export const Layers: React.FC = () => (
  <Cuts
    plan={[
      [0, <Definition key="a" />],
      [3, <LayersShot key="b" />],
    ]}
  />
);
