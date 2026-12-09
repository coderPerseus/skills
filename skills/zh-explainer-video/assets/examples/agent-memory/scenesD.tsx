import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, SANS, SERIF, MONO, Cuts, Tag, Pic, Heading, Card, Center, Row, useAt, useSince, useEnter, ease, clamp01, Count, Question, Foot} from './theme';
import {Bot, FileIcon, Sticky, Bubble} from './parts';

// =============== PROMOTE ===============
const Promote: React.FC = () => {
  const f = useCurrentFrame();
  const h = useAt(0, 0, 18);
  const inj = useAt(1, 0, 20);
  const s1 = useSince(1);
  const ask = useAt(2, 0, 16);
  const bad = useAt(3, 0, 18);
  const longP = useAt(3, 40, 40);
  const mv = useAt(4, 0, 30);
  // top card height shrinks when details move down
  const topH = 300 - 170 * mv;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 60, fontWeight: 700, opacity: h}}>做梦 ③：把最重要的笔记，提到最顶层</div>
      {/* the stack on the left */}
      <div style={{position: 'absolute', left: 170, top: 290, width: 760}}>
        <div style={{height: topH, borderRadius: 24, background: C.ink, color: '#fff', padding: '26px 34px', boxSizing: 'border-box', boxShadow: `0 0 0 ${6 * h}px rgba(217,119,87,0.5)`, fontFamily: SANS, overflow: 'hidden'}}>
          <div style={{fontSize: 36, fontWeight: 800}}>常驻上下文 <span style={{fontSize: 22, color: '#BDB5A8', fontWeight: 500}}>每次开工自动读入</span></div>
          <div style={{marginTop: 14, fontSize: 26, color: '#E9E1D2', lineHeight: 1.6}}>
            <div>· 用户偏好：回答要简短</div>
            {mv < 0.5 ? (
              <>
                <div>· 项目背景：…… 很长一段 ……</div>
                <div>· 部署步骤：第 1 步 …… 第 12 步</div>
                <div>· 历史问题：…… 又一大段 ……</div>
              </>
            ) : (
              <div style={{color: '#F2A486'}}>· 部署细节 → 见 notes/deploy.md</div>
            )}
          </div>
        </div>
        {[['整理出的结构', 'wiki'], ['笔记', 'notes/'], ['工作日志', 'transcripts']].map(([a, b], i) => (
          <div key={a} style={{marginTop: 18, height: 96, borderRadius: 20, background: C.paper, outline: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', padding: '0 30px', fontFamily: SANS, fontSize: 32, fontWeight: 700, justifyContent: 'space-between'}}>
            {a}
            <span style={{fontFamily: MONO, fontSize: 24, color: C.faint}}>{b}</span>
          </div>
        ))}
        {/* moving detail card */}
        {mv > 0 && mv < 1 ? (
          <div style={{position: 'absolute', left: 120, top: 120 + mv * 380, width: 520, padding: '14px 20px', background: '#F7E7B4', borderRadius: 8, fontFamily: SANS, fontSize: 24, opacity: 1 - mv * 0.3}}>部署步骤：第 1 步 …… 第 12 步</div>
        ) : null}
      </div>
      {/* right side: points */}
      <div style={{position: 'absolute', left: 1030, top: 300, width: 760, display: 'flex', flexDirection: 'column', gap: 30, fontFamily: SANS}}>
        <div style={{opacity: inj, display: 'flex', alignItems: 'center', gap: 24}}>
          <Bot size={86} />
          <div>
            <div style={{fontSize: 40, fontWeight: 800}}>好处：不用搜，直接就知道</div>
            <div style={{fontSize: 26, color: C.sub}}>甚至不用知道「有东西可以搜」</div>
          </div>
        </div>
        <div style={{opacity: ask * (1 - bad), height: ask * (1 - bad) > 0.01 ? undefined : 0, overflow: 'hidden', fontFamily: SERIF, fontSize: 58, fontWeight: 700, color: C.clay, transform: `scale(${0.9 + 0.1 * ask})`, transformOrigin: 'left'}}>那为什么不全放顶层？</div>
        <div style={{opacity: bad}}>
          <div style={{fontSize: 36, fontWeight: 800, color: C.red}}>代价 1：占空间</div>
          <div style={{height: 24, borderRadius: 12, background: '#E8E0D0', marginTop: 10, overflow: 'hidden'}}>
            <div style={{width: `${30 + 50 * bad}%`, height: '100%', background: C.red}} />
          </div>
          <div style={{fontSize: 36, fontWeight: 800, color: C.red, marginTop: 22}}>代价 2：写错了，每一次都错</div>
        </div>
        <div style={{opacity: longP}}>
          <div style={{fontSize: 36, fontWeight: 800}}>说明越长 → AI 越不容易照做</div>
          <svg width="640" height="120" style={{marginTop: 6}}>
            <line x1="20" y1="100" x2="620" y2="100" stroke={C.faint} strokeWidth="3" />
            <line x1="20" y1="100" x2="20" y2="0" stroke={C.faint} strokeWidth="3" />
            <path d={`M20 15 Q 320 30 ${20 + 600 * longP} ${15 + 75 * longP}`} stroke={C.clay} strokeWidth="6" fill="none" />
            <text x="610" y="118" textAnchor="end" fontFamily={SANS} fontSize="20" fill={C.sub}>说明长度 →</text>
            <text x="30" y="12" fontFamily={SANS} fontSize="20" fill={C.sub}>遵循度</text>
          </svg>
        </div>
        <div style={{opacity: mv, fontSize: 40, fontWeight: 800, color: C.clay}}>顶层要小：细节往下放，只留链接</div>
      </div>
      <Tag kind="demo" text="内容为示意，曲线只表示趋势" />
    </AbsoluteFill>
  );
};

const MEMLINES = [
  '# MEMORY.md',
  '- [用户偏好](user_prefs.md) — 回答要简短，用中文',
  '- [项目约定](project_rules.md) — 提交前先跑测试',
  '- [部署流程](deploy.md) — 上线步骤和注意事项',
  '- [常见坑](pitfalls.md) — 端口冲突怎么处理',
  '- [参考链接](links.md) — 文档和看板地址',
  '- ……',
];
const MemoryMd: React.FC = () => {
  const s = useSince(5);
  const a = useAt(5, 0, 18);
  const cut = useAt(5, 50, 20);
  const idx = useAt(6, 0, 18);
  const shown = Math.max(0, Math.floor((s - 8) / 5));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 150, top: 200, width: 640, fontFamily: SANS, opacity: a}}>
        <div style={{fontFamily: SERIF, fontSize: 60, fontWeight: 700, lineHeight: 1.3}}>Claude Code 的<br />自动记忆</div>
        <div style={{fontSize: 34, marginTop: 30, opacity: cut, lineHeight: 1.6}}>
          每次只读 <b style={{color: C.clay}}>MEMORY.md</b> 的<br />前 <b style={{color: C.clay}}>200</b> 行，或前 <b style={{color: C.clay}}>25KB</b>
        </div>
        <div style={{fontSize: 40, fontWeight: 800, marginTop: 40, opacity: idx}}>像一本目录：<br /><span style={{color: C.clay}}>我知道什么，该去哪找</span></div>
      </div>
      <div style={{position: 'absolute', left: 900, top: 190, width: 880, height: 700, background: C.ink, borderRadius: 24, padding: '30px 36px', boxSizing: 'border-box', fontFamily: MONO, fontSize: 25, color: '#E9E1D2', lineHeight: 1.85, opacity: a, overflow: 'hidden'}}>
        {MEMLINES.slice(0, shown).map((l, i) => (
          <div key={i} style={{color: i === 0 ? '#F2A486' : undefined, fontWeight: i === 0 ? 600 : 400}}>{l}</div>
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, borderTop: '3px dashed #F2A486', opacity: cut}}>
          <div style={{position: 'absolute', right: 30, top: 8, fontFamily: SANS, fontSize: 22, color: '#F2A486', fontWeight: 700}}>第 200 行 / 25KB：之后不自动加载</div>
        </div>
        <div style={{position: 'absolute', left: 36, right: 36, top: 520, color: '#6E6A62', opacity: cut}}>
          {Array.from({length: 5}).map((_, i) => (
            <div key={i} style={{height: 14, background: '#3A3833', borderRadius: 7, marginTop: 18, width: `${80 - i * 9}%`}} />
          ))}
        </div>
      </div>
      <Tag kind="article" text="右侧文件内容为示意" />
    </AbsoluteFill>
  );
};

export const Promote_: React.FC = () => (
  <Cuts
    plan={[
      [0, <Promote key="a" />],
      [5, <MemoryMd key="b" />],
    ]}
  />
);

// =============== GOAL ===============
const GoalTask: React.FC = () => {
  const h = useAt(0, 0, 18);
  const b = useAt(1, 0, 24);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 170, left: 0, right: 0}}>
        <Heading kicker="做梦 ④" title="让记忆围绕目标来长" size={96} />
      </div>
      <Row gap={50} style={{top: 160}}>
        <div style={{position: 'relative', width: 260, height: 260, opacity: b}}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{position: 'absolute', left: i * 22, top: i * 18}}>
              <FileIcon size={150} lines={6} />
            </div>
          ))}
          <div style={{position: 'absolute', left: 0, right: 0, bottom: -60, textAlign: 'center', fontFamily: SANS, fontSize: 28, fontWeight: 700}}>一堆并购合同</div>
        </div>
        <svg width="160" height="40" style={{opacity: b}}>
          <line x1="0" y1="20" x2="140" y2="20" stroke={C.clay} strokeWidth="5" />
          <path d="M140 8 L158 20 L140 32 Z" fill={C.clay} />
        </svg>
        <div style={{opacity: b, textAlign: 'center'}}>
          <FileIcon size={170} lines={7} color="#fff" />
          <div style={{fontFamily: SANS, fontSize: 28, fontWeight: 700, marginTop: 10}}>法律简报</div>
        </div>
        <Card w={520} e={b} dark style={{marginLeft: 40}}>
          <div style={{fontSize: 28, color: '#BDB5A8'}}>评分看的是</div>
          <div style={{fontSize: 52, fontWeight: 900, color: '#F2A486'}}>合同条款写得对不对</div>
        </Card>
      </Row>
      <Tag kind="article" text="Harvey LAB 基准中的一个任务" />
    </AbsoluteFill>
  );
};

const CollideImg: React.FC = () => {
  const b = useEnter(4, 16);
  return (
    <AbsoluteFill>
      <Pic src="img/collide.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.02, 1.1]} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 140, textAlign: 'center', opacity: b}}>
        <span style={{background: 'rgba(31,30,29,0.84)', color: '#fff', fontFamily: SERIF, fontSize: 60, fontWeight: 700, padding: '14px 40px', borderRadius: 20}}>你猜，会发生什么？</span>
      </div>
      <Tag kind="ai" text="ChatGPT 生成" />
    </AbsoluteFill>
  );
};

const AgentBox: React.FC<{n: number; hue?: string}> = ({n, hue = C.ink}) => (
  <div style={{width: 200, height: 70, borderRadius: 16, outline: `2.5px solid ${hue}`, background: C.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: SANS, fontSize: 28, fontWeight: 800, color: hue}}>
    <Bot size={34} bob={false} hue={hue === C.ink ? C.clay : hue} />
    AI {n}
  </div>
);

const SharedTable: React.FC<{collide?: boolean}> = ({collide}) => {
  const f = useCurrentFrame();
  const a = collide ? 1 : useEnter(0, 16);
  const c = collide ? useEnter(24, 40) : 0;
  const flash = (k: number) => (collide && Math.floor((f + k * 7) / 9) % 4 === 0 ? 1 : 0);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 56, fontWeight: 700}}>改之前：几个 AI 同时写一张共享表</div>
      <div style={{position: 'absolute', top: 275, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, opacity: a}}>
        {[1, 2, 3, 4].map((n) => (
          <AgentBox key={n} n={n} />
        ))}
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: a}}>
        {[0, 1, 2, 3].map((i) => {
          const x = 960 - 360 + i * 240;
          return <path key={i} d={`M${x} 335 C${x} 420 960 380 960 450`} stroke={C.ink} strokeWidth="3" fill="none" />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 560, top: 460, width: 800, height: 260, background: '#fff', borderRadius: 20, outline: `2px solid ${C.line}`, padding: '22px 30px', boxSizing: 'border-box', fontFamily: MONO, fontSize: 26}}>
        <div style={{fontWeight: 600}}>provisions.md <span style={{fontFamily: SANS, fontSize: 22, color: C.sub, fontWeight: 400}}>所有合同条款压成一张表</span></div>
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{height: 22, borderRadius: 6, marginTop: 18, width: `${90 - k * 12}%`, background: flash(k) ? C.redSoft : '#EEE8DC', outline: flash(k) ? `2px solid ${C.red}` : undefined}} />
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 770, textAlign: 'center', fontFamily: SANS, opacity: collide ? 1 : 0}}>
        <div style={{fontSize: 30, color: C.red, fontWeight: 700}}>同时保存：一个 AI 的修改，抹掉了另一个的</div>
        <div style={{fontSize: 96, fontWeight: 900, marginTop: 10}}>
          <Count to={41} from={57} p={c} /> <span style={{color: C.faint}}>/ 57</span>
          <span style={{fontSize: 40, color: C.red, marginLeft: 24}}>个关键事实留了下来</span>
        </div>
      </div>
      <Foot>按原文 Figure 14 重绘</Foot>
    </AbsoluteFill>
  );
};

const Reflect: React.FC = () => {
  const f = useCurrentFrame();
  const steps = ['失败', '反思原因', '改写指令', '重建 wiki'];
  const R = 250, cx = 960, cy = 580;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 140, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 60, fontWeight: 700}}>让 AI 自己找出：哪里没写清楚</div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth="10" />
        <circle cx={cx + Math.cos(f / 14) * R} cy={cy + Math.sin(f / 14) * R} r="16" fill={C.clay} />
      </svg>
      {steps.map((s, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 2;
        const e = useEnter(k * 6, 14);
        return (
          <div key={s} style={{position: 'absolute', left: cx + Math.cos(a) * R - 120, top: cy + Math.sin(a) * R - 42, width: 240, height: 84, borderRadius: 42, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 34, fontWeight: 800, opacity: e}}>
            {s}
          </div>
        );
      })}
      <Tag kind="article" text="原文做法" />
    </AbsoluteFill>
  );
};

const PerContract: React.FC = () => {
  const a = useAt(6, 0, 16);
  const c = useAt(7, 0, 40);
  const names = ['apex-distribution-agreement.md', 'apex-msa.md', 'meridian-dpa.md', 'great-lakes-credit-agreement.md'];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 56, fontWeight: 700, color: C.clay}}>改之后：一份合同一页，一个 AI 负责</div>
      <div style={{position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, opacity: a}}>
        {[1, 2, 3, 4].map((n) => (
          <AgentBox key={n} n={n} hue={C.clay} />
        ))}
      </div>
      <div style={{position: 'absolute', top: 380, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
        {names.map((n, i) => {
          const e = clamp01(a * 4 - i);
          return (
            <div key={n} style={{width: 200, height: 240, borderRadius: 16, background: '#fff', outline: `2.5px solid ${C.clay}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: e, transform: `translateY(${(1 - e) * 30}px)`, padding: 14, boxSizing: 'border-box'}}>
              <FileIcon size={70} lines={4} />
              <div style={{fontFamily: MONO, fontSize: 17, textAlign: 'center', wordBreak: 'break-all', color: C.ink}}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 650, left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: 32, color: C.sub, opacity: a}}>条款逐字照抄，不再压缩成摘要 · 页面之间用 [[链接]] 互相引用</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', fontFamily: SANS}}>
        <div style={{fontSize: 110, fontWeight: 900, opacity: c}}>
          <Count to={57} from={41} p={c} /> <span style={{color: C.faint}}>/ 57</span>
          <span style={{fontSize: 44, color: C.olive, marginLeft: 24}}>一个不少</span>
        </div>
      </div>
      <Foot>按原文 Figure 14 重绘</Foot>
    </AbsoluteFill>
  );
};

export const Goal: React.FC = () => (
  <Cuts
    plan={[
      [0, <GoalTask key="a" />],
      [2, <SharedTable key="s" />],
      [3, <CollideImg key="b" />],
      [4, <SharedTable key="c" collide />],
      [5, <Reflect key="d" />],
      [6, <PerContract key="e" />],
    ]}
  />
);

// =============== GAPS ===============
const GNODES = [
  [960, 560], [700, 420], [1220, 420], [640, 700], [1280, 700], [960, 330], [820, 820], [1100, 820], [460, 560], [1460, 560],
];
const Gaps: React.FC = () => {
  const h = useAt(0, 0, 18);
  const a = useAt(1, 0, 18);
  const b = useAt(2, 0, 18);
  const c = useAt(3, 0, 30);
  const d = useAt(3, 30, 20);
  const miss = [1620, 260];
  const fixTo = GNODES[9];
  const sources = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5], [3, 6], [4, 7], [6, 7], [1, 8], [3, 8], [2, 9], [4, 9]];
  const tgt = [miss[0] + (fixTo[0] - miss[0]) * c, miss[1] + (fixTo[1] - miss[1]) * c];
  const newPages = [[460, 330], [1460, 830], [300, 800]];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', opacity: h}}>
        <div style={{fontFamily: SERIF, fontSize: 60, fontWeight: 700}}>做梦 ⑤：补漏</div>
        <div style={{fontFamily: SANS, fontSize: 30, color: C.sub, marginTop: 8, opacity: a}}>单次会话只看得到眼前；做梦可以横跨很多次会话找问题</div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {links.map(([p, q], i) => (
          <line key={i} x1={GNODES[p][0]} y1={GNODES[p][1]} x2={GNODES[q][0]} y2={GNODES[q][1]} stroke={C.faint} strokeWidth="3" />
        ))}
        {sources.map((s) => (
          <line key={s} x1={GNODES[s][0]} y1={GNODES[s][1]} x2={tgt[0]} y2={tgt[1]} stroke={c > 0.95 ? C.olive : C.red} strokeWidth="3.5" strokeDasharray={c > 0.95 ? undefined : '10 8'} opacity={b} />
        ))}
        {newPages.map(([x, y], i) => (
          <g key={i} opacity={clamp01(d * 3 - i)}>
            <line x1={x} y1={y} x2={GNODES[i === 0 ? 8 : i === 1 ? 9 : 3][0]} y2={GNODES[i === 0 ? 8 : i === 1 ? 9 : 3][1]} stroke={C.clay} strokeWidth="4" />
          </g>
        ))}
      </svg>
      {GNODES.map(([x, y], i) => (
        <div key={i} style={{position: 'absolute', left: x - 60, top: y - 40, width: 120, height: 80, borderRadius: 14, background: i === 9 ? (c > 0.95 ? C.oliveSoft : C.paper) : C.paper, outline: `2.5px solid ${i === 9 && c > 0.95 ? C.olive : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <FileIcon size={36} lines={3} />
        </div>
      ))}
      <div style={{position: 'absolute', left: miss[0] - 70, top: miss[1] - 50, width: 140, height: 100, borderRadius: 16, outline: `3px dashed ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 60, fontWeight: 900, color: C.red, opacity: b * (1 - c)}}>?</div>
      <div style={{position: 'absolute', left: miss[0] - 210, top: miss[1] + 70, width: 420, textAlign: 'center', fontFamily: SANS, fontSize: 28, fontWeight: 800, color: C.red, opacity: b * (1 - c)}}>9 个链接指向不存在的页面</div>
      {newPages.map(([x, y], i) => (
        <div key={i} style={{position: 'absolute', left: x - 70, top: y - 44, width: 140, height: 88, borderRadius: 14, background: C.claySoft, outline: `3px solid ${C.clay}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 26, fontWeight: 800, color: C.clayDeep, opacity: clamp01(d * 3 - i), transform: `scale(${0.6 + 0.4 * clamp01(d * 3 - i)})`}}>
          {i === 0 ? '索引' : '新页面'}
        </div>
      ))}
      <div style={{position: 'absolute', right: 110, top: 230, fontFamily: SANS, fontSize: 34, fontWeight: 800, opacity: d, textAlign: 'right'}}>
        <div style={{color: C.olive}}>✓ 9 个链接改指向已有页面</div>
        <div style={{color: C.clay}}>✓ 新增 3 页，其中一个是索引</div>
      </div>
      <Tag kind="figure" text="按原文 Figure 15 的描述示意" />
    </AbsoluteFill>
  );
};

export const GapsScene: React.FC = () => <Gaps />;

// =============== OPEN QUESTIONS ===============
const Dilemma: React.FC = () => {
  const h = useAt(0, 0, 18);
  const a = useAt(1, 0, 18);
  const b = useAt(1, 24, 18);
  const c = useAt(2, 0, 18);
  const d = useAt(3, 0, 18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: SERIF, fontSize: 72, fontWeight: 700, opacity: h}}>AI 的记忆问题，解决了吗？<span style={{color: C.clay, opacity: useAt(1, 0, 14)}}>还没有。</span></div>
      <div style={{position: 'absolute', top: 290, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
        <Card w={560} h={250} e={a}>
          <div style={{fontSize: 30, color: C.sub, fontWeight: 700}}>边干活边记</div>
          <div style={{fontSize: 52, fontWeight: 900, marginTop: 14}}>会分心</div>
        </Card>
        <Card w={560} h={250} e={b}>
          <div style={{fontSize: 30, color: C.sub, fontWeight: 700}}>做梦时再记</div>
          <div style={{fontSize: 52, fontWeight: 900, marginTop: 14}}>有延迟</div>
        </Card>
        <Card w={560} h={250} e={c} dark>
          <div style={{fontSize: 30, color: '#BDB5A8', fontWeight: 700}}>做梦本身</div>
          <div style={{fontSize: 52, fontWeight: 900, marginTop: 14, color: '#F2A486'}}>要花算力</div>
        </Card>
      </div>
      <div style={{position: 'absolute', top: 620, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: d}}>
        <Card w={1300} style={{padding: '34px 48px'}}>
          <div style={{fontSize: 28, color: C.clay, fontWeight: 800}}>原文给的方向</div>
          <div style={{fontSize: 42, fontWeight: 800, marginTop: 12, lineHeight: 1.6}}>· 重点检查容易变的信息<br />· 按使用频率，决定多久整理一次</div>
        </Card>
      </div>
      <Tag kind="article" text="原文的开放问题" />
    </AbsoluteFill>
  );
};

export const Open: React.FC = () => <Dilemma />;

// =============== TAKEAWAYS ===============
const Takeaways: React.FC = () => {
  const h = useAt(0, 0, 18);
  const items: [string, string][] = [
    ['告诉 AI 记忆是干嘛的', '别把规则写死'],
    ['常驻说明要短', '写成目录，细节放下面'],
    ['隔段时间让它整理', '对照记录，修正自己的笔记'],
  ];
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: h}}>
        <div style={{fontFamily: SERIF, fontSize: 70, fontWeight: 700}}>用 AI 工具时，能用上的三点</div>
      </div>
      <Row gap={40} style={{top: 60}}>
        {items.map(([a, b], i) => {
          const e = useAt(i + 1, 0, 18);
          return (
            <Card key={a} w={520} h={380} e={e} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <div style={{fontFamily: SERIF, fontSize: 90, fontWeight: 700, color: C.clay, lineHeight: 1}}>{i + 1}</div>
              <div style={{fontSize: 44, fontWeight: 900, marginTop: 20, lineHeight: 1.3}}>{a}</div>
              <div style={{fontSize: 32, color: C.sub, marginTop: 14}}>{b}</div>
            </Card>
          );
        })}
      </Row>
      <Tag kind="mine" text="不是原文结论" />
    </AbsoluteFill>
  );
};

const CommentAsk: React.FC = () => {
  const f = useCurrentFrame();
  const e = useEnter(0, 18);
  return (
    <Center>
      <div style={{display: 'flex', alignItems: 'center', gap: 50, opacity: e, transform: `translateY(${(1 - e) * 30}px)`}}>
        <Bot size={220} />
        <div>
          <div style={{fontFamily: SERIF, fontSize: 84, fontWeight: 700, lineHeight: 1.3}}>你平时会让 AI<br />记住什么？</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 30, background: C.paper, borderRadius: 999, padding: '16px 30px', outline: `2px solid ${C.line}`, fontFamily: SANS, fontSize: 34, color: C.sub, width: 620}}>
            <span style={{fontSize: 34}}>💬</span>评论区聊聊
            <span style={{width: 3, height: 36, background: C.clay, opacity: Math.floor(f / 15) % 2}} />
          </div>
        </div>
      </div>
    </Center>
  );
};

export const Takeaway: React.FC = () => (
  <Cuts
    plan={[
      [0, <Takeaways key="a" />],
      [4, <CommentAsk key="b" />],
    ]}
  />
);

// =============== OUTRO ===============
const QuoteShot: React.FC = () => {
  const a = useAt(1, 0, 24);
  const b = useAt(2, 0, 24);
  const k = useAt(0, 0, 18);
  return (
    <AbsoluteFill>
      <Pic src="img/lookback.png" w={1920} h={1080} radius={0} shadow={false} zoom={[1.0, 1.08]} origin="80% 60%" />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(36,35,43,0.55) 0%, rgba(36,35,43,0.2) 45%, rgba(36,35,43,0) 65%)'}} />
      <div style={{position: 'absolute', left: 130, top: 230, width: 1000, fontFamily: SERIF, color: '#fff'}}>
        <div style={{fontFamily: SANS, fontSize: 30, color: '#F2D2C2', opacity: k}}>克尔凯郭尔</div>
        <div style={{fontSize: 86, fontWeight: 700, lineHeight: 1.3, marginTop: 16, opacity: a, transform: `translateY(${(1 - a) * 20}px)`, textShadow: '0 4px 24px rgba(0,0,0,0.3)'}}>
          人生只能向后理解，<br />却必须向前生活
        </div>
        <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 700, marginTop: 50, opacity: b, color: '#FBE9DF', textShadow: '0 4px 24px rgba(0,0,0,0.3)'}}>AI 的记忆也一样：白天往前走，晚上回头想</div>
      </div>
      <Tag kind="ai" text="ChatGPT 生成" x={130} y={150} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const a = useEnter(0, 20);
  const b = useAt(4, 0, 20);
  const press = interpolate(f, [30, 38, 46], [1, 0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const done = f > 38;
  return (
    <Center>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, opacity: a}}>
          <Bot size={150} />
          <div style={{fontFamily: SERIF, fontSize: 110, fontWeight: 700}}>感谢观看</div>
        </div>
        <div style={{opacity: a, transform: `scale(${press})`, background: done ? C.ink : C.clay, color: '#fff', fontFamily: SANS, fontSize: 44, fontWeight: 800, padding: '20px 60px', borderRadius: 999, boxShadow: '0 16px 40px rgba(217,119,87,0.35)'}}>
          {done ? '✓ 已关注' : '+ 关注'}
        </div>
        <div style={{fontFamily: SERIF, fontSize: 72, fontWeight: 700, color: C.clay, opacity: b, transform: `translateY(${(1 - b) * 20}px)`}}>我们下期再见</div>
        <div style={{fontFamily: SANS, fontSize: 24, color: C.faint, marginTop: 20, opacity: a}}>原文：anthropic.com/research/components-of-agent-memory</div>
      </div>
    </Center>
  );
};

export const Outro: React.FC = () => (
  <Cuts
    plan={[
      [0, <QuoteShot key="a" />],
      [3, <EndCard key="b" />],
    ]}
  />
);
