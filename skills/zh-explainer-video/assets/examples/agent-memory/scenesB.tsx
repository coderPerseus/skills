import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, SANS, SERIF, MONO, Cuts, Tag, Pic, Heading, Card, Center, Row, useAt, useSince, useEnter, ease, clamp01, Count, Chip, Question, Foot} from './theme';
import {Bot, FileIcon, FolderIcon, Sticky, Bubble} from './parts';

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// =============== PREDICT ===============
const PredictTitle: React.FC = () => {
  const b = useAt(3, 0, 20);
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60}}>
        <Heading kicker="文章里一句很妙的话" title={<>记忆，其实是<span style={{color: C.clay}}>一种预测</span></>} size={112} />
        <div style={{display: 'flex', alignItems: 'center', gap: 40, opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}>
          <Sticky text="规则：查订单先看日期字段" w={380} rot={-3} size={30} />
          <svg width="160" height="40">
            <line x1="0" y1="20" x2="140" y2="20" stroke={C.clay} strokeWidth="5" strokeDasharray="12 10" />
            <path d="M140 8 L158 20 L140 32 Z" fill={C.clay} />
          </svg>
          <div style={{fontFamily: SANS, fontSize: 44, fontWeight: 800}}>赌它：<span style={{color: C.clay}}>以后还会用到</span></div>
        </div>
      </div>
      <Tag kind="article" text="便签内容为示意" />
    </Center>
  );
};

const CLSetup: React.FC = () => {
  const h = useAt(4, 0, 18);
  const s4 = useSince(5);
  const m = useAt(6, 0, 20);
  const s5 = useSince(6);
  const qs = [1, 2, 3, 4, 5];
  // folder travels across sessions after line 5
  const travel = interpolate(s5, [10, 120], [0, 4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: h}}>
        <div style={{fontFamily: SERIF, fontSize: 70, fontWeight: 700}}>CL-Bench 1.0 · 数据库问答</div>
        <div style={{fontFamily: SANS, fontSize: 32, color: C.sub, marginTop: 12}}>查数据库，回答一连串问题；答完会告诉它正确答案</div>
      </div>
      <div style={{position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34}}>
        {qs.map((q, i) => {
          const e = ease(s4 - i * 6, 0, 16);
          const active = Math.round(travel) === i && m > 0.5;
          return (
            <div key={q} style={{width: 270, height: 250, borderRadius: 24, background: C.paper, outline: `2.5px solid ${active ? C.clay : C.line}`, boxShadow: '0 14px 40px rgba(60,40,20,0.1)', opacity: e, transform: `translateY(${(1 - e) * 30}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: SANS}}>
              <Bot size={84} bob={false} />
              <div style={{fontSize: 34, fontWeight: 800}}>第 {q} 题</div>
              <div style={{fontSize: 22, color: C.faint}}>全新会话</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 730, left: 960 - 2 * 304 - 135 + travel * 304, width: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: m}}>
        <svg width="40" height="40"><path d="M20 38 L20 4 M8 16 L20 4 L32 16" stroke={C.clay} strokeWidth="4" fill="none" /></svg>
        <FolderIcon size={110} label="memory/" />
        <div style={{fontFamily: SANS, fontSize: 24, color: C.clay, fontWeight: 700, marginTop: 6}}>唯一能带到下一题的</div>
      </div>
      <Tag kind="article" text="实验设置" />
    </AbsoluteFill>
  );
};

const LOOP = ['记下错误', '猜原因', '验证猜想', '写成规则'];
const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const draw = useAt(7, 0, 30);
  const s7 = useSince(8);
  const m1 = useAt(10, 0, 18);
  const m2 = useAt(11, 0, 18);
  const m3 = useAt(12, 0, 18);
  const t8 = useAt(9, 0, 16);
  const stage = m3 > 0.05 ? 3 : m2 > 0.05 ? 2 : m1 > 0.05 ? 1 : 0;
  const cx = 520, cy = 560, R = 250;
  const pos = (k: number) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 2;
    return {x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R};
  };
  const reach = stage === 1 ? 1 : stage === 2 ? 2 : stage === 3 ? 4 : 4;
  const arcP = stage === 3 ? m3 : stage > 0 ? reach / 4 : draw;
  const lit = (k: number) => (stage === 0 ? ease(s7 - k * 14, 0, 10) : k <= (stage === 3 ? 3 : reach) ? 1 : 0.15);
  const circ = 2 * Math.PI * R;
  const glow = stage === 3 ? 0.5 + 0.5 * Math.sin(f / 6) : 0;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth="14" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.clay} strokeWidth="14" strokeDasharray={`${circ * arcP} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
        {stage === 3 ? <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.clay} strokeOpacity={glow * 0.3} strokeWidth="40" /> : null}
      </svg>
      {LOOP.map((t, k) => {
        const p = pos(k);
        const o = lit(k);
        return (
          <div key={t} style={{position: 'absolute', left: p.x - 115, top: p.y - 46, width: 230, height: 92, borderRadius: 46, background: o > 0.5 ? C.ink : C.paper, color: o > 0.5 ? '#fff' : C.faint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 34, fontWeight: 800, boxShadow: '0 10px 30px rgba(60,40,20,0.14)', outline: `2px solid ${C.line}`, opacity: Math.max(0.4, draw)}}>
            {t}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: cx - 160, top: cy - 50, width: 320, textAlign: 'center', fontFamily: SERIF, fontSize: 44, fontWeight: 700, opacity: draw}}>
        学习闭环
        {stage === 3 ? <div style={{fontFamily: SANS, fontSize: 28, color: C.clay}}>跑通了 ✓</div> : null}
      </div>
      {/* right panel: what each model's memory looked like */}
      <div style={{position: 'absolute', left: 940, top: 200, width: 860, height: 700}}>
        {stage === 0 ? (
          <div style={{opacity: t8, transform: `scale(${0.9 + 0.1 * t8})`, marginTop: 200, textAlign: 'center'}}>
            <div style={{display: 'inline-flex', width: 96, height: 96, borderRadius: 96, background: C.clay, color: '#fff', alignItems: 'center', justifyContent: 'center', fontFamily: SERIF, fontSize: 64, fontWeight: 900}}>?</div>
            <div style={{fontFamily: SERIF, fontSize: 66, fontWeight: 700, marginTop: 30, lineHeight: 1.3}}>你猜，有几个模型<br />能跑完这一圈？</div>
          </div>
        ) : null}
        {stage === 1 ? (
          <Card w={860} h={640} e={m1}>
            <div style={{fontSize: 46, fontWeight: 800}}>Sonnet 4.6</div>
            <div style={{fontSize: 28, color: C.sub, marginTop: 6}}>停在「猜原因」：一堆零散文件，全是没验证的猜测</div>
            <div style={{position: 'relative', height: 420, marginTop: 20}}>
              {Array.from({length: 7}).map((_, i) => (
                <div key={i} style={{position: 'absolute', left: 30 + (i % 4) * 190 + rnd(i) * 40, top: 20 + Math.floor(i / 4) * 200 + rnd(i + 5) * 30, transform: `rotate(${(rnd(i + 2) - 0.5) * 24}deg)`}}>
                  <FileIcon size={92} mark="q" />
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        {stage === 2 ? (
          <Card w={860} h={640} e={m2}>
            <div style={{fontSize: 46, fontWeight: 800}}>Opus 4.7</div>
            <div style={{fontSize: 28, color: C.sub, marginTop: 6}}>整理成一份参考文档，标出哪些已经核实</div>
            <div style={{marginTop: 30, background: '#fff', borderRadius: 18, outline: `2px solid ${C.line}`, padding: '24px 30px', fontSize: 32, lineHeight: 1.9}}>
              {['事实 A', '事实 B', '事实 C', '事实 D', '事实 E'].map((t, i) => (
                <div key={t} style={{display: 'flex', alignItems: 'center', gap: 18}}>
                  <span style={{width: 36, height: 36, borderRadius: 36, background: i % 3 === 2 ? '#E0A030' : C.olive, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900}}>{i % 3 === 2 ? '?' : '✓'}</span>
                  {t}
                  <span style={{color: C.faint, fontSize: 24}}>{i % 3 === 2 ? '未确认' : '已核实'}</span>
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        {stage === 3 ? (
          <Card w={860} h={640} e={m3} dark>
            <div style={{fontSize: 46, fontWeight: 800}}>Opus 5</div>
            <div style={{fontSize: 28, color: '#CFC7BA', marginTop: 6}}>第一个跑通闭环：每条记忆都写得清清楚楚</div>
            {[
              ['规则', '以后遇到这类题怎么答'],
              ['依据', '怎么知道这条规则是对的'],
              ['过往答案', '之前的题目和正确答案'],
              ['⚠ 陷阱', '踩过的坑，提前警告'],
            ].map(([a, b], i) => (
              <div key={a} style={{display: 'flex', gap: 24, alignItems: 'baseline', marginTop: 30, opacity: clamp01(m3 * 4 - i)}}>
                <div style={{width: 170, fontSize: 36, fontWeight: 800, color: '#F2A486'}}>{a}</div>
                <div style={{fontSize: 32}}>{b}</div>
              </div>
            ))}
          </Card>
        ) : null}
      </div>
      <Tag kind="article" text="原文描述，卡片为示意" />
    </AbsoluteFill>
  );
};

const BARS: [string, number, number][] = [
  ['Opus 5.5', 0.655, 0.838],
  ['Sonnet 5.5', 0.644, 0.833],
  ['Opus 5', 0.564, 0.828],
  ['Opus 4.7', 0.383, 0.7],
  ['Sonnet 5', 0.306, 0.61],
  ['Sonnet 4.6', 0.33, 0.364],
];
const BarChart: React.FC = () => {
  const g = useAt(13, 0, 30);
  const h1 = 0;
  const h2 = useAt(14, 0, 16);
  const focus = h2 > 0.5 ? [4] : [3];
  const H = 560, base = 880, left = 300, gw = 230;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 58, fontWeight: 700}}>
        有记忆 vs 没记忆 <span style={{fontFamily: SANS, fontSize: 30, color: C.sub, fontWeight: 500}}>（CL-Bench 任务得分）</span>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#EFE8DA" />
            <line x1="0" y1="0" x2="0" y2="10" stroke="#C9BFAE" strokeWidth="5" />
          </pattern>
        </defs>
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => (
          <g key={v}>
            <line x1={left - 30} x2={left + gw * 6} y1={base - v * H} y2={base - v * H} stroke={C.line} strokeWidth="2" />
            <text x={left - 44} y={base - v * H + 9} textAnchor="end" fontFamily={SANS} fontSize="24" fill={C.faint}>
              {v.toFixed(1)}
            </text>
          </g>
        ))}
        {BARS.map(([name, a, b], i) => {
          const x = left + i * gw + 20;
          const on = focus.includes(i);
          const op = on ? 1 : 0.35;
          const ha = a * H * g, hb = b * H * g;
          return (
            <g key={name} opacity={op}>
              <rect x={x} y={base - ha} width={88} height={ha} fill="url(#hatch)" rx="6" />
              <rect x={x + 96} y={base - hb} width={88} height={hb} fill={on ? C.clay : C.ink} rx="6" />
              <text x={x + 44} y={base - ha - 14} textAnchor="middle" fontFamily={SANS} fontSize="22" fontWeight="700" fill={C.sub}>
                {(a * g).toFixed(3)}
              </text>
              <text x={x + 140} y={base - hb - 14} textAnchor="middle" fontFamily={SANS} fontSize="27" fontWeight="800" fill={C.ink}>
                {(b * g).toFixed(3)}
              </text>
              <text x={x + 92} y={base + 46} textAnchor="middle" fontFamily={SANS} fontSize="28" fontWeight="700" fill={C.ink}>
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', right: 120, top: 220, display: 'flex', flexDirection: 'column', gap: 12, fontFamily: SANS, fontSize: 26}}>
        <div><span style={{display: 'inline-block', width: 26, height: 26, background: '#DCD2C0', marginRight: 12, verticalAlign: -5}} />没有记忆（每题从零开始）</div>
        <div><span style={{display: 'inline-block', width: 26, height: 26, background: C.clay, marginRight: 12, verticalAlign: -5}} />有记忆文件夹</div>
      </div>
      <div style={{opacity: h1 * 0}} />
      <Foot>数据：原文 Figure 3</Foot>
    </AbsoluteFill>
  );
};

export const Predict: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question key="q" q="AI 应该记什么？" sub="当然是越多越好？" subAt={1} />],
      [2, <PredictTitle key="a" />],
      [4, <CLSetup key="b" />],
      [7, <Loop key="c" />],
      [13, <BarChart key="d" />],
    ]}
  />
);

// =============== POKEMON ===============
const PixelField: React.FC<{w: number; h: number}> = ({w, h}) => {
  const cells = [];
  const s = 40;
  for (let y = 0; y < h / s; y++)
    for (let x = 0; x < w / s; x++) {
      const r = rnd(x * 31 + y * 7);
      const col = r > 0.9 ? '#9DBF6E' : r > 0.75 ? '#B7D38A' : '#C8E0A0';
      cells.push(<rect key={`${x}-${y}`} x={x * s} y={y * s} width={s} height={s} fill={col} />);
    }
  return (
    <svg width={w} height={h} style={{display: 'block'}}>
      {cells}
      <rect x={0} y={h / 2 - 30} width={w} height={60} fill="#E8D7A8" />
      <rect x={w * 0.62} y={40} width={120} height={100} fill="#D97757" />
      <rect x={w * 0.62 + 40} y={100} width={40} height={40} fill="#5A3B2E" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={60 + i * 50} y={h - 120} width={36} height={36} fill="#6E9445" rx="8" />
      ))}
    </svg>
  );
};

const PokeSetup: React.FC = () => {
  const k = useAt(0, 0, 18);
  const h = useAt(1, 0, 20);
  const g = useAt(1, 14, 20);
  return (
    <AbsoluteFill>
      <Pic src="img/gaming.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.0, 1.08]} origin="70% 60%" />
      <div style={{position: 'absolute', left: 130, top: 300, fontFamily: SERIF}}>
        <div style={{fontFamily: SANS, fontSize: 36, fontWeight: 800, color: C.clay, opacity: k}}>我最喜欢的一个实验</div>
        <div style={{fontSize: 110, fontWeight: 700, lineHeight: 1.15, marginTop: 18, opacity: h, transform: `translateY(${(1 - h) * 30}px)`}}>让 AI 玩<br />《宝可梦 红》</div>
        <div style={{fontFamily: SANS, fontSize: 38, color: C.sub, marginTop: 26, opacity: g}}>还给它一个能读写的记忆文件夹</div>
      </div>
    </AbsoluteFill>
  );
};

// squarified-ish deterministic treemap
type Rect = {x: number; y: number; w: number; h: number; k: number};
const splitRects = (x: number, y: number, w: number, h: number, n: number, seed: number, out: Rect[]) => {
  if (n <= 1 || w < 18 || h < 18) {
    out.push({x, y, w, h, k: seed});
    return;
  }
  const r = 0.3 + rnd(seed) * 0.4;
  const n1 = Math.max(1, Math.round(n * r));
  if (w > h) {
    splitRects(x, y, w * r, h, n1, seed * 3 + 1, out);
    splitRects(x + w * r, y, w * (1 - r), h, n - n1, seed * 3 + 2, out);
  } else {
    splitRects(x, y, w, h * r, n1, seed * 3 + 1, out);
    splitRects(x, y + h * r, w, h * (1 - r), n - n1, seed * 3 + 2, out);
  }
};
const BIG: Rect[] = [];
splitRects(0, 0, 820, 600, 413, 7, BIG);
BIG.sort((a, b) => a.y + a.x * 0.6 - (b.y + b.x * 0.6));

const Stat: React.FC<{label: string; to: number; p: number; color?: string; big?: boolean}> = ({label, to, p, color = C.ink, big}) => (
  <div style={{fontFamily: SANS}}>
    <div style={{fontSize: big ? 84 : 58, fontWeight: 900, color, lineHeight: 1.05}}>
      <Count to={to} p={p} />
    </div>
    <div style={{fontSize: 24, color: C.sub}}>{label}</div>
  </div>
);

const Treemap: React.FC = () => {
  const s3 = useSince(3);
  const grow = ease(s3, 0, 110);
  const a = useAt(3, 0, 16);
  const st = useAt(5, 0, 40);
  const b = useAt(6, 0, 18);
  const bd = useAt(7, 0, 18);
  const shown = Math.floor(grow * BIG.length);
  // area ∝ characters: 977,930 vs 43,406 → side ratio ≈ 4.75
  const sw = 820 / Math.sqrt(977930 / 43406) * Math.sqrt(820 * 600 / (820 * 820));
  const side = Math.sqrt((820 * 600 * 43406) / 977930);
  void sw;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 110, top: 150, opacity: a}}>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 800}}>Sonnet 3.7 <span style={{fontSize: 26, color: C.sub, fontWeight: 500}}>觉得什么都重要</span></div>
        <svg width={820} height={600} style={{marginTop: 22, display: 'block'}}>
          {BIG.slice(0, shown).map((r, i) => (
            <rect key={i} x={r.x + 1} y={r.y + 1} width={Math.max(0, r.w - 2)} height={Math.max(0, r.h - 2)} fill={rnd(r.k) > 0.62 ? '#F0B067' : rnd(r.k) > 0.985 ? C.red : '#DDD8CC'} />
          ))}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 980, top: 210, display: 'flex', gap: 46, opacity: st}}>
        <Stat label="个文件" to={413} p={st} />
        <Stat label="个文件夹" to={225} p={st} />
        <Stat label="字符" to={977930} p={st} />
      </div>
      <div style={{position: 'absolute', left: 980, top: 360, fontFamily: SANS, fontSize: 40, fontWeight: 800, opacity: bd}}>
        徽章：<span style={{color: C.clay, fontSize: 64}}>1</span> 枚
      </div>
      {/* Fable 5 */}
      <div style={{position: 'absolute', left: 980, top: 500, opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 800}}>Fable 5 <span style={{fontSize: 26, color: C.sub, fontWeight: 500}}>只记关键的</span></div>
        <div style={{display: 'flex', gap: 46, marginTop: 22, alignItems: 'flex-start'}}>
          <svg width={side} height={side} style={{display: 'block', flexShrink: 0}}>
            <rect x={1} y={1} width={side * 0.55 - 2} height={side - 2} fill="#DDD8CC" />
            <rect x={side * 0.55 + 1} y={1} width={side * 0.45 - 2} height={side * 0.62 - 2} fill="#DDD8CC" />
            <rect x={side * 0.55 + 1} y={side * 0.62 + 1} width={side * 0.45 - 2} height={side * 0.38 - 2} fill={C.clay} />
          </svg>
          <div style={{display: 'flex', flexDirection: 'column', gap: 10, fontFamily: MONO, fontSize: 26}}>
            <div>📁 locations/</div>
            <div>📁 gameplay/</div>
            <div style={{color: C.clay, fontWeight: 600}}>📄 global.md</div>
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
            <Stat label="个文件（9 + global.md）" to={10} p={b} />
            <Stat label="字符" to={43406} p={b} />
          </div>
        </div>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 800, marginTop: 26, opacity: bd}}>
          徽章：<span style={{color: C.clay, fontSize: 64}}>4</span> 枚
        </div>
      </div>
      <div style={{position: 'absolute', left: 110, bottom: 140, fontFamily: SANS, fontSize: 22, color: C.faint}}>面积 ∝ 记忆字符数 · 第 9,989 步</div>
      <Foot>数据：原文 Figure 4（方块为重绘）</Foot>
    </AbsoluteFill>
  );
};

const HoardImg: React.FC<{left?: boolean}> = ({left}) => (
  <AbsoluteFill>
    <Pic src="img/hoard.png" w={1920} h={1080} radius={0} shadow={false} zoom={left ? [1.35, 1.45] : [1.02, 1.08]} origin={left ? '18% 55%' : '50% 50%'} />
    {left ? (
      <div style={{position: 'absolute', right: 110, top: 150}}>
        <Bubble tone="light" size={40} tail="none">像不像考前整理笔记<br />整理到天亮的我们？</Bubble>
      </div>
    ) : (
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
        <span style={{background: 'rgba(31,30,29,0.82)', color: '#fff', fontFamily: SERIF, fontSize: 64, fontWeight: 700, padding: '14px 40px', borderRadius: 20}}>记得少的，反而走得更远</span>
      </div>
    )}
    <Tag kind={left ? 'analogy' : 'ai'} text={left ? '我的比喻' : 'ChatGPT 生成'} />
  </AbsoluteFill>
);

const StepTicker: React.FC = () => {
  const s = useSince(9);
  const step = Math.min(17, Math.max(0, Math.floor((s - 6) / 5) + 1));
  const created = Math.min(6, Math.floor(step * 6 / 17 + 0.3));
  const deleted = Math.min(9, Math.floor(step * 9 / 17 + 0.2));
  const z = useAt(10, 0, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 60, fontWeight: 700}}>
        约第 10,000 步后，Sonnet 3.7 的 <span style={{color: C.clay}}>{step}</span> 步
      </div>
      <Row gap={60} style={{top: 80}}>
        {[
          ['新建文件', created, C.olive, '+'],
          ['删除文件', deleted, C.red, '−'],
        ].map(([t, n, col, sign]) => (
          <Card key={t as string} w={430} h={380} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{fontSize: 34, color: C.sub, fontWeight: 700}}>{t}</div>
            <div style={{fontSize: 170, fontWeight: 900, color: col as string, lineHeight: 1.1}}>
              {sign}
              {n}
            </div>
          </Card>
        ))}
        <Card w={430} h={380} dark e={1} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + z * 0.06})`}}>
          <div style={{fontSize: 34, color: '#CFC7BA', fontWeight: 700}}>游戏里的操作</div>
          <div style={{fontSize: 170, fontWeight: 900, color: '#F2A486', lineHeight: 1.1}}>0</div>
        </Card>
      </Row>
      <Tag kind="article" text="原文数据" />
    </AbsoluteFill>
  );
};

const WhatToKeep: React.FC = () => {
  const a = useAt(12, 0, 18);
  const b = useAt(13, 0, 18);
  const x = useAt(12, 30, 14);
  return (
    <Row gap={60}>
      <Card w={700} h={620} e={a}>
        <div style={{fontSize: 30, fontWeight: 800, color: C.sub}}>屏幕上每回合都看得到</div>
        <div style={{fontFamily: SERIF, fontSize: 64, fontWeight: 700, marginTop: 6}}>不用记</div>
        <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 28}}>
          {['💰 现在有多少钱', '📍 人物在地图哪里'].map((t) => (
            <div key={t} style={{fontSize: 44, fontWeight: 700, position: 'relative', alignSelf: 'flex-start'}}>
              {t}
              <div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 6, background: C.red, transform: `scaleX(${x})`, transformOrigin: 'left', borderRadius: 4}} />
            </div>
          ))}
        </div>
      </Card>
      <Card w={820} h={620} e={b} dark>
        <div style={{fontSize: 30, fontWeight: 800, color: '#CFC7BA'}}>只有自己琢磨出来，不写就没了</div>
        <div style={{fontFamily: SERIF, fontSize: 64, fontWeight: 700, marginTop: 6, color: '#F2A486'}}>要记</div>
        <div style={{marginTop: 26, fontFamily: MONO, fontSize: 30, lineHeight: 1.75}}>
          <div style={{color: '#F2A486'}}>📄 global.md <span style={{color: '#CFC7BA', fontFamily: SANS, fontSize: 26}}>当仪表盘</span></div>
          <div style={{fontFamily: SANS, fontSize: 28, color: '#E9E1D2', paddingLeft: 52}}>当前目标 · 打道馆的计划 · 自己的记忆规则</div>
          <div>📁 locations/ <span style={{color: '#CFC7BA', fontFamily: SANS, fontSize: 26}}>各条路线怎么走</span></div>
          <div>📁 gameplay/ <span style={{color: '#CFC7BA', fontFamily: SANS, fontSize: 26}}>摸索出来的玩法策略</span></div>
        </div>
      </Card>
      <Tag kind="article" text="Fable 5 的记忆结构" />
    </Row>
  );
};

const Magikarp: React.FC = () => {
  const s = useSince(14);
  const q = useAt(15, 0, 20);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26}}>
        {Array.from({length: 8}).map((_, i) => {
          const e = ease(s - i * 6, 0, 10);
          const ok = i === 7;
          return (
            <div key={i} style={{opacity: e, transform: `scale(${0.6 + 0.4 * e})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
              <div style={{width: 96, height: 96, borderRadius: 96, background: ok ? C.olive : '#E8E0D0', outline: `4px solid ${ok ? C.olive : C.faint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: ok ? '#fff' : C.red, fontFamily: SANS}}>
                {ok ? '✓' : '✕'}
              </div>
              <div style={{fontFamily: SANS, fontSize: 22, color: C.sub}}>{ok ? '换节奏后' : `第 ${i + 1} 球`}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 430, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <Card w={1300} e={q} style={{padding: '40px 54px'}}>
          <div style={{fontSize: 26, color: C.sub, fontWeight: 700}}>抓鲤鱼王失败 7 次后，它写进记忆的规则</div>
          <div style={{fontFamily: MONO, fontSize: 30, color: C.ink, marginTop: 18, lineHeight: 1.55}}>
            “If 3+ balls fail in a row, VARY the timing (insert extra ‘wait’ presses between menu steps) - the catch landed right after doing this.”
          </div>
          <div style={{fontFamily: SERIF, fontSize: 46, fontWeight: 700, color: C.clay, marginTop: 22}}>大意：连续 3 个球失败，就换个节奏，多等一下再扔</div>
        </Card>
      </div>
      <Tag kind="article" text="原文引用" />
    </AbsoluteFill>
  );
};

const Opus55: React.FC = () => {
  const e = useEnter(0, 18);
  return (
    <Center>
      <Card w={1100} e={e} style={{display: 'flex', alignItems: 'center', gap: 50, padding: '50px 60px'}}>
        <div style={{fontSize: 150}}>🏆</div>
        <div>
          <div style={{fontSize: 52, fontWeight: 800}}>Opus 5.5：打通了整个游戏</div>
          <div style={{fontSize: 32, color: C.sub, marginTop: 14, lineHeight: 1.6}}>一个小小的记忆文件夹：当前目标 + 下一步<br />边玩边重写</div>
        </div>
      </Card>
      <Tag kind="article" text="原文描述" />
    </Center>
  );
};

export const Pokemon: React.FC = () => (
  <Cuts
    plan={[
      [0, <PokeSetup key="a" />],
      [2, <Question key="q" q="记得多的赢，还是记得少的赢？" options={['记得多', '记得少']} />],
      [3, <Treemap key="b" />],
      [8, <HoardImg key="c" />],
      [9, <StepTicker key="d" />],
      [11, <HoardImg key="e" left />],
      [12, <WhatToKeep key="f" />],
      [14, <Magikarp key="g" />],
      [16, <Opus55 key="h" />],
    ]}
  />
);

// =============== STEER ===============
const Principle: React.FC = () => {
  const a = useAt(4, 0, 18);
  const b = useAt(4, 14, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0}}>
        <Heading kicker="对强模型来说" title="讲清目的，别教做法" size={96} />
      </div>
      <Row gap={50} style={{top: 140}}>
        <Card w={680} h={300} e={a} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontSize: 70, color: C.olive, fontWeight: 900}}>✓</div>
          <div style={{fontSize: 46, fontWeight: 800}}>告诉它：记忆是干嘛的</div>
        </Card>
        <Card w={680} h={300} e={b} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <div style={{fontSize: 70, color: C.red, fontWeight: 900}}>✕</div>
          <div style={{fontSize: 46, fontWeight: 800, color: C.sub}}>规定它：具体怎么记</div>
        </Card>
      </Row>
      <Tag kind="article" text="原文结论" />
    </AbsoluteFill>
  );
};

const OnlyFailures: React.FC = () => {
  const st = useAt(1, 0, 14);
  const q = useAt(2, 0, 16);
  const g = useAt(3, 0, 30);
  const t = useAt(3, 50, 18);
  const data: [string, number][] = [
    ['Opus 5', -0.234],
    ['Opus 4.7', -0.15],
    ['Sonnet 4.6', -0.02],
  ];
  const S = 1500;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `rotate(-4deg) scale(${2 - st})`, opacity: st, border: `6px solid ${C.red}`, color: C.red, fontFamily: SERIF, fontSize: 70, fontWeight: 900, padding: '10px 40px', borderRadius: 16}}>规则：只记录失败</div>
      </div>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 40, fontWeight: 800, opacity: q, color: C.ink}}>听起来挺合理？结果<span style={{color: C.red}}>反而变差了 ↓</span></div>
      <div style={{position: 'absolute', top: 395, left: 330, fontFamily: SANS, fontSize: 28, color: C.sub, opacity: g}}>记忆带来的提升，变化了多少</div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <line x1={600} x2={600} y1={420} y2={860} stroke={C.ink} strokeWidth="3" />
        {data.map(([n, v], i) => {
          const y = 450 + i * 140;
          const w = -v * S * g;
          return (
            <g key={n}>
              <text x={570} y={y + 52} textAnchor="end" fontFamily={SANS} fontSize="38" fontWeight="800" fill={C.ink}>
                {n}
              </text>
              <rect x={600} y={y} width={Math.max(2, w)} height={80} rx="8" fill={i === 0 ? C.red : i === 1 ? '#E0A030' : C.faint} />
              <text x={620 + w} y={y + 54} fontFamily={SANS} fontSize="40" fontWeight="900" fill={C.ink}>
                {(v * g).toFixed(v > -0.1 ? 3 : 3)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', right: 140, bottom: 170, fontFamily: SERIF, fontSize: 56, fontWeight: 700, opacity: t, color: C.ink}}>
        强模型：<span style={{color: C.red}}>死规则反而碍事</span>
      </div>
      <Foot>数据：原文 Figure 5</Foot>
    </AbsoluteFill>
  );
};

const Sonnet46: React.FC = () => {
  const a = useAt(5, 0, 18);
  const b = useAt(6, 0, 18);
  const c = useAt(7, 0, 30);
  const bars: [string, number, string][] = [
    ['基线（无记忆）', 0.33, '#DCD2C0'],
    ['有记忆', 0.364, C.sky],
    ['有记忆 + 提示', 0.641, C.clay],
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 140, top: 190, width: 700, opacity: a}}>
        <div style={{fontFamily: SERIF, fontSize: 64, fontWeight: 700, lineHeight: 1.3}}>老模型，<br />确实需要多提醒</div>
        <div style={{fontFamily: SANS, fontSize: 32, color: C.sub, marginTop: 20, opacity: b}}>Sonnet 4.6 经常不去读自己的记忆</div>
        <div style={{marginTop: 44, opacity: c}}>
          <Bubble tone="clay" size={34} tail="none">提示：回答前先读记忆，<br />再验证你的猜想</Bubble>
        </div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {bars.map(([n, v, col], i) => {
          const x = 980 + i * 280;
          const show = i < 2 ? b : c;
          const h = v * 900 * show;
          return (
            <g key={n}>
              <rect x={x} y={900 - h} width={200} height={h} rx="10" fill={col} />
              <text x={x + 100} y={900 - h - 20} textAnchor="middle" fontFamily={SANS} fontSize="46" fontWeight="900" fill={C.ink} opacity={show}>
                {(v * show).toFixed(2)}
              </text>
              <text x={x + 100} y={950} textAnchor="middle" fontFamily={SANS} fontSize="28" fontWeight="700" fill={C.ink}>
                {n}
              </text>
            </g>
          );
        })}
        <line x1={950} x2={1820} y1={900} y2={900} stroke={C.ink} strokeWidth="3" />
      </svg>
      <div style={{position: 'absolute', left: 1560, top: 200, fontFamily: SANS, fontSize: 40, fontWeight: 900, color: C.clay, opacity: c}}>≈ 翻倍</div>
      <Foot>数据：原文 Figure 5 · 提示词为意译</Foot>
    </AbsoluteFill>
  );
};

const ReadRate: React.FC = () => {
  const s = useSince(8);
  const b = useAt(8, 30, 20);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 64, fontWeight: 700}}>回答之前，会不会先读记忆？</div>
      <div style={{position: 'absolute', top: 400, left: 260, fontFamily: SANS}}>
        <div style={{fontSize: 44, fontWeight: 800, marginBottom: 24}}>Sonnet 5 <span style={{fontSize: 28, color: C.sub, fontWeight: 500}}>不用提醒</span></div>
        <div style={{display: 'flex', gap: 22}}>
          {Array.from({length: 10}).map((_, i) => {
            const e = ease(s - i * 3, 0, 8);
            return <div key={i} style={{width: 100, height: 100, borderRadius: 100, background: i < 9 ? C.clay : '#E8E0D0', transform: `scale(${e})`}} />;
          })}
          <div style={{fontSize: 64, fontWeight: 900, marginLeft: 30, alignSelf: 'center'}}>9 / 10</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 680, left: 260, fontFamily: SANS, opacity: b}}>
        <div style={{fontSize: 44, fontWeight: 800, marginBottom: 24}}>Sonnet 4.6</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
          <div style={{width: 1180, height: 60, borderRadius: 30, background: '#E8E0D0', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${48 * b}%`, background: `linear-gradient(90deg, ${C.sky} 70%, rgba(91,143,199,0))`, borderRadius: 30}} />
            <div style={{position: 'absolute', left: '50%', top: -10, bottom: -10, width: 4, background: C.ink}} />
          </div>
          <div style={{fontSize: 52, fontWeight: 900}}>不到一半</div>
        </div>
      </div>
      <Tag kind="article" text="原文数据（4.6 只说「不到一半」）" />
    </AbsoluteFill>
  );
};

export const Steer: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question key="q" q="要不要手把手教 AI 怎么记？" />],
      [1, <OnlyFailures key="b" />],
      [4, <Principle key="a" />],
      [5, <Sonnet46 key="c" />],
      [8, <ReadRate key="d" />],
    ]}
  />
);
