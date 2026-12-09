/** Codex 新手入门 — one component per script scene, keyed to voice lines via useAt/useSince. */
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, SANS, DISPLAY, MONO, RAD, SH, Bubble, Question, Cuts, useAt, useSince, useScene, Center, SceneCtx} from './theme';

/** rebase line indices so that index 0 = line n (for content inside a later cut) */
const Rel: React.FC<{n: number; children: React.ReactNode}> = ({n, children}) => {
  const {lines, dur} = useScene();
  return <SceneCtx.Provider value={{lines: lines.slice(n), dur}}>{children}</SceneCtx.Provider>;
};
import {Shot, Callout, TermCard, Pill, Key, R, FULL} from './kit';
import {DARK, Avatar, Check, Cross, slamP, shake, lin, sp} from './net';
import FR from './frames.json';

const N = FR as Record<string, number>;
const Dark: React.FC<{o?: number}> = ({o = 1}) => <AbsoluteFill style={{background: DARK.bg, opacity: o}} />;
const Grid: React.FC = () => <AbsoluteFill style={{backgroundImage: `radial-gradient(${DARK.line} 2px, transparent 2px)`, backgroundSize: '48px 48px', opacity: 0.7}} />;
const At: React.FC<{x: number; y: number; children: React.ReactNode; s?: number; o?: number; r?: number}> = ({x, y, children, s = 1, o = 1, r = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`, opacity: o}}>{children}</div>
);
const Icon: React.FC<{src: string; size: number; style?: React.CSSProperties}> = ({src, size, style}) => (
  <Img src={staticFile(src)} style={{width: size, height: size, display: 'block', ...style}} />
);
const CODEX = 'logos/codex.png';
const CODEX_D = 'logos/codex_dark.png';
const CLI_W = 2320;
const CLI_H = 1564;

// regions in app-window source pixels (3024 x 1734)
const R_COMPOSER: R = [660, 1150, 1800, 584];
const R_PERM: R = [740, 1180, 1140, 460];
const HL_ASK: R = [790, 1288, 1030, 92];
const HL_AFM: R = [790, 1390, 1030, 92];
const HL_FULL: R = [790, 1492, 1030, 96];
const R_MODELS: R = [1450, 820, 1100, 820];
const HL_SOL: R = [1680, 1040, 600, 72];
const HL_ASTRA: R = [1680, 1108, 600, 70];
const HL_TERRA: R = [1680, 1178, 600, 70];
const HL_LUNA: R = [1680, 1450, 600, 74];
const R_EFFORT: R = [1480, 1240, 1050, 494];
const R_LEFT: R = [100, 150, 1340, 740];
const R_PROMPT: R = [660, 1370, 1820, 364];
const R_LEFT_LOW: R = [100, 994, 1340, 740];
const R_RIGHT: R = [1430, 60, 1594, 880];
const R_BROWSER: R = [1500, 140, 1500, 1320];

// =====================================================================================
// HOOK — pain points, then borrowed proof, then the promise
// =====================================================================================
const Pain: React.FC<{i: number; text: string; x: number; y: number; tone?: string; until?: number}> = ({i, text, x, y, tone = C.red, until}) => {
  const s = useSince(i);
  const u = useSince(until ?? 999);
  const e = slamP(s);
  return (
    <At x={x} y={y + shake(s, 10)} s={1.5 - 0.5 * e} o={s < 0 ? 0 : Math.min(1, s / 3) * (until === undefined ? 1 : 1 - lin(u, 0, 8))}>
      <div style={{padding: '20px 44px', borderRadius: RAD.md, background: DARK.card, border: `3px solid ${tone}`, fontFamily: SANS, fontWeight: 700, fontSize: 56, color: DARK.text, whiteSpace: 'nowrap'}}>{text}</div>
    </At>
  );
};

const HookPain: React.FC = () => {
  const f = useCurrentFrame();
  const e0 = slamP(f - 2);
  const s1 = useSince(1);
  const s2 = useSince(2);
  const s3 = useSince(3);
  const tiles = [
    {src: CODEX, t: 'App'},
    {src: 'logos/ghostty.png', t: '命令行'},
    {src: 'logos/vscode.png', t: 'VS Code'},
    {src: CODEX_D, t: '云端'},
  ];
  const shrink = lin(s1, 0, 14);
  return (
    <AbsoluteFill>
      <Dark />
      <Grid />
      {/* Codex icon slams in, then moves up as the confusion piles on */}
      <At x={960} y={430 - 250 * shrink} s={(1.8 - 0.8 * e0) * (1 - 0.45 * shrink)} o={Math.min(1, f / 3)} r={Math.sin(f / 9) * 3 * (1 - shrink)}>
        <Icon src={CODEX_D} size={300} style={{filter: 'drop-shadow(0 20px 60px rgba(90,75,198,.55))'}} />
      </At>
      <At x={960} y={720 + shake(f - 8, 8)} o={(1 - shrink) * Math.min(1, Math.max(0, (f - 8) / 4))} s={1 + 0.3 * (1 - slamP(f - 8))}>
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 110, color: DARK.text}}>一打开就懵了？</div>
      </At>
      {/* four entries */}
      {tiles.map((t, i) => {
        const e = slamP(s1 - 6 - i * 5);
        return (
          <At key={i} x={420 + i * 360} y={520 + shake(s1 - 6 - i * 5, 8)} s={1.4 - 0.4 * e} o={s1 - 6 - i * 5 < 0 ? 0 : 1}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: 1 - 0.5 * lin(s2, 0, 10) - 0.5 * lin(s3, 0, 8)}}>
              <Icon src={t.src} size={170} />
              <div style={{fontFamily: SANS, fontSize: 40, fontWeight: 600, color: DARK.text}}>{t.t}</div>
            </div>
          </At>
        );
      })}
      <At x={960} y={760} o={sp(s1 - 26, 10) * (1 - lin(s2, 0, 8))}>
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, color: C.brandLight}}>到底装哪个？</div>
      </At>
      {/* approval pop-ups pile up */}
      {[0, 1, 2, 3].map((k) => {
        const s = s2 - k * 7;
        const e = slamP(s);
        return (
          <At key={k} x={620 + k * 90} y={560 + k * 46 + shake(s, 10)} s={1.25 - 0.25 * e} o={s < 0 ? 0 : 1 - lin(s3, 0, 10)} r={(k - 1.5) * 2}>
            <div style={{width: 900, height: 420, borderRadius: RAD.md, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.5)', border: `2px solid ${DARK.strong}`}}>
              <Img src={staticFile('f/approve1/000.jpg')} style={{width: 3024 * 0.62, marginLeft: -100 * 0.62, marginTop: -1090 * 0.62}} />
            </div>
          </At>
        );
      })}
      <Pain i={2} text="点哪个？" x={1520} y={420} until={3} />
      {/* a wall-of-text prompt and the shrug */}
      <At x={760} y={560} o={sp(s3, 12)} s={0.9 + 0.1 * sp(s3, 12)}>
        <div style={{width: 1000, padding: '36px 48px', borderRadius: '40px 40px 8px 40px', background: C.nightBubble, color: DARK.text, fontFamily: SANS, fontSize: 30, lineHeight: 1.55}}>
          帮我做一个网站，要好看，要快，要支持手机，还要有登录、支付、后台、数据统计、多语言、暗黑模式，最好再接上 AI，然后部署上线，顺便把 SEO 也做了……
        </div>
      </At>
      <Pain i={3} text="？？？" x={1480} y={700} tone={C.warn} />
    </AbsoluteFill>
  );
};

const HookProof: React.FC = () => {
  const s4 = useSince(4);
  const s5 = useSince(5);
  const s6 = useSince(6);
  const e4 = slamP(s4);
  const out4 = lin(s5, 0, 12);
  const e5 = slamP(s5);
  const out5 = lin(s6, 0, 12);
  const e6 = sp(s6, 16);
  const cnt = Math.round(300 * lin(s4, 6, 30));
  const hl = lin(s5, 14, 30);
  return (
    <AbsoluteFill>
      <Dark />
      <Grid />
      {/* Sam Altman post */}
      <At x={700} y={470 + shake(s4, 10)} s={(1.3 - 0.3 * e4) * (1 - 0.2 * out4)} o={Math.min(1, Math.max(0, s4 / 3)) * (1 - out4)} r={-2 * (1 - e4)}>
        <div style={{width: 1000, borderRadius: RAD.lg, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.5)', background: '#fff'}}>
          <Img src={staticFile('x/sama_3m.png')} style={{width: 1000, display: 'block'}} />
        </div>
      </At>
      <At x={1530} y={460} o={Math.min(1, Math.max(0, (s4 - 8) / 4)) * (1 - out4)} s={1.3 - 0.3 * slamP(s4 - 8)}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 200, color: C.brandLight, lineHeight: 1}}>{cnt}万</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 48, color: DARK.text, marginTop: 16}}>每周用户</div>
        </div>
      </At>
      {/* OpenAI docs line */}
      <At x={960} y={420 + shake(s5, 10)} s={(1.25 - 0.25 * e5) * (1 - 0.2 * out5)} o={(s5 < 0 ? 0 : Math.min(1, s5 / 3)) * (1 - out5)}>
        <div style={{position: 'relative', width: 1568, borderRadius: RAD.lg, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.5)', background: '#fff', padding: '24px 0'}}>
          <Img src={staticFile('x/openai_100pr.png')} style={{width: 1568, display: 'block'}} />
          <div style={{position: 'absolute', left: 1022, top: 24 + 82, width: 520 * hl, height: 50, background: 'rgba(255,214,0,.38)', borderRadius: 6}} />
          <div style={{position: 'absolute', right: 24, top: 6, fontFamily: SANS, fontSize: 22, color: C.faint}}>learn.chatgpt.com · Best practices</div>
        </div>
      </At>
      <At x={960} y={760} o={sp(s5 - 14, 12) * (1 - out5)} s={1.4 - 0.4 * slamP(s5 - 14)}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, color: C.brandLight, whiteSpace: 'nowrap'}}>100% 的 PR 由 Codex 审查</div>
      </At>
      {/* latest models */}
      <At x={720} y={470} o={e6} s={0.9 + 0.1 * e6}>
        <div style={{width: 820, height: 600, borderRadius: RAD.lg, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.5)', background: '#fff', position: 'relative'}}>
          <Img src={staticFile('f/models/000.jpg')} style={{position: 'absolute', width: 3024 * 0.74, left: -1500 * 0.74, top: -830 * 0.74}} />
        </div>
      </At>
      <div style={{position: 'absolute', left: 1240, top: 300, display: 'flex', flexDirection: 'column', gap: 32}}>
        {['GPT-6.2 Sol', 'GPT-6.2 Astra'].map((t, k) => {
          const e = slamP(s6 - 10 - k * 8);
          return (
            <div key={k} style={{opacity: s6 - 10 - k * 8 < 0 ? 0 : 1, transform: `scale(${1.3 - 0.3 * e})`, transformOrigin: 'left center'}}>
              <Pill size={56} style={{background: DARK.bar, color: C.brandLight}}>{t}</Pill>
            </div>
          );
        })}
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, color: DARK.text, opacity: sp(s6 - 28, 12)}}>2026 年 11 月 17 日上线</div>
      </div>
    </AbsoluteFill>
  );
};

const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  const e = slamP(f);
  const e2 = sp(f - 10, 16);
  const e3 = sp(f - 22, 16);
  return (
    <AbsoluteFill>
      <Dark />
      <AbsoluteFill style={{opacity: 0.22}}>
        <Img src={staticFile('f/final/000.jpg')} style={{width: 1920, height: 1080, objectFit: 'cover', filter: 'blur(3px)'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(18,18,22,.55), rgba(18,18,22,.95) 70%)'}} />
      <Center style={{flexDirection: 'column', gap: 26, marginTop: -90}}>
        <div style={{transform: `scale(${1.6 - 0.6 * e})`, opacity: Math.min(1, f / 3)}}>
          <Icon src={CODEX_D} size={220} style={{filter: 'drop-shadow(0 20px 60px rgba(90,75,198,.6))'}} />
        </div>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 132, color: DARK.text, opacity: e2, transform: `translateY(${(1 - e2) * 30}px)`}}>Codex 新手入门</div>
        <div style={{display: 'flex', gap: 24, opacity: e3, transform: `translateY(${(1 - e3) * 20}px)`}}>
          <Pill size={44} style={{background: C.clay, color: '#fff'}}>2026 年 12 月最新版</Pill>
          <Pill size={44} style={{background: DARK.bar, color: C.brandLight}}>从零做出第一个应用</Pill>
        </div>
      </Center>
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => <Cuts plan={[[0, <HookPain />], [4, <HookProof />], [7, <HookTitle />]]} />;

// =====================================================================================
// WHAT — chat vs agent
// =====================================================================================
const Step: React.FC<{i: number; at: number; d?: number; children: React.ReactNode; tone?: string; dim?: boolean}> = ({at, d = 0, children, tone = C.clay, dim}) => {
  const e = useAt(at, d, 14);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 20, opacity: e * (dim ? 0.55 : 1), transform: `translateX(${(1 - e) * -20}px)`}}>
      <div style={{width: 18, height: 18, borderRadius: 18, background: tone, flex: 'none'}} />
      <div style={{fontFamily: SANS, fontSize: 44, fontWeight: 500, color: C.ink}}>{children}</div>
    </div>
  );
};

const WhatCompare: React.FC = () => {
  const e1 = useAt(1, 0, 18);
  const e2 = useAt(2, 0, 18);
  const e4 = useAt(4, 0, 18);
  const col = (e: number): React.CSSProperties => ({width: 760, padding: '48px 56px', borderRadius: RAD.lg, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md, opacity: e, transform: `translateY(${(1 - e) * 30}px)`, display: 'flex', flexDirection: 'column', gap: 28});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap: 80, marginTop: -100}}>
        <div style={col(e1)}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Icon src="logos/chatgpt_app.png" size={72} style={{borderRadius: 16}} />
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 56}}>聊天</div>
          </div>
          <div style={{fontFamily: MONO, fontSize: 28, background: C.subtle, borderRadius: RAD.sm, padding: '18px 24px', color: C.sub}}>{'function start() {\n  // …一段代码\n}'}</div>
          <Step i={0} at={1} d={10} tone={C.faint}>你复制</Step>
          <Step i={1} at={1} d={18} tone={C.faint}>你粘贴</Step>
          <Step i={2} at={1} d={26} tone={C.faint}>你运行、你排错</Step>
          <div style={{marginTop: 8, opacity: e4}}>
            <Pill tone="gray" size={38}>顾问：只出主意</Pill>
          </div>
        </div>
        <div style={{...col(e2), border: `3px solid ${C.clay}`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Icon src={CODEX} size={72} />
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 56}}>Codex</div>
          </div>
          <Step i={0} at={2} d={8}>读你的文件</Step>
          <Step i={1} at={2} d={16}>直接改代码</Step>
          <Step i={2} at={2} d={24}>自己跑命令</Step>
          <Step i={3} at={3} d={0} tone={C.olive}>打开看一眼，有问题接着改</Step>
          <div style={{marginTop: 8, opacity: e4}}>
            <Pill tone={C.clay} size={38}>同事：上手干活</Pill>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const What: React.FC = () => <Cuts plan={[[0, <Question q="Codex 和 ChatGPT 聊天，有什么区别？" />], [1, <WhatCompare />]]} />;

// =====================================================================================
// ENTRIES — four ways in
// =====================================================================================
const ENTRY = [
  {src: CODEX, t: '桌面 App', d: 'ChatGPT 桌面版里切到 Codex', on: [1, 2, 6]},
  {src: 'logos/ghostty.png', t: '命令行 CLI', d: '在终端里用', on: [3]},
  {src: 'logos/vscode.png', t: 'IDE 插件', d: 'VS Code 等编辑器', on: [4]},
  {src: CODEX_D, t: '云端', d: '任务丢到云上，手机看进度', on: [5]},
];
const EntryPreview: React.FC = () => {
  const {lines} = useScene();
  const f = useCurrentFrame();
  const cur = lines.filter((l) => f >= l - 5).length - 1;
  const pv = (k: number) => {
    const s = f - (lines[k] ?? 0) + 5;
    return s >= 0 && (k === 7 || f < (lines[k + 1] ?? 1e9) - 5) ? sp(s, 12) : 0;
  };
  const show12 = cur >= 1 && cur <= 2 ? 1 : 0;
  return (
    <AbsoluteFill>
      {/* tiles row */}
      <div style={{position: 'absolute', left: 120, top: 90, display: 'flex', gap: 28}}>
        {ENTRY.map((t, i) => {
          const e = useAt(1, i * 4, 14);
          const on = t.on.includes(cur) || (cur === 7);
          const star = cur >= 6 && i === 0;
          return (
            <div key={i} style={{width: 400, padding: '22px 26px', borderRadius: RAD.md, background: C.paper, border: `3px solid ${on ? C.clay : C.line}`, boxShadow: on ? SH.md : 'none', display: 'flex', alignItems: 'center', gap: 20, opacity: e * (on || cur < 1 ? 1 : 0.45), transform: `translateY(${(1 - e) * 20}px) scale(${on ? 1.03 : 1})`, position: 'relative'}}>
              <Icon src={t.src} size={84} />
              <div>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.ink}}>{t.t}</div>
                <div style={{fontFamily: SANS, fontSize: 24, color: C.sub, marginTop: 4}}>{t.d}</div>
              </div>
              {star ? (
                <div style={{position: 'absolute', right: -14, top: -22, transform: `scale(${slamP(f - lines[6])})`}}>
                  <Pill size={28} style={{background: C.clay, color: '#fff', padding: '8px 18px'}}>新手首选</Pill>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {/* previews */}
      <AbsoluteFill style={{top: 120, opacity: show12}}>
        <Shot src="f/switch/000.jpg" keys={[[0, [60, 150, 1000, 420]]]} w={1000} h={420} mb={0} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 850, display: 'flex', justifyContent: 'center', gap: 24, opacity: pv(2)}}>
        {['macOS', 'Windows', 'Linux'].map((o) => (
          <Pill key={o} tone={C.clay} size={40}>{o}</Pill>
        ))}
      </div>
      <AbsoluteFill style={{top: 120, opacity: pv(3)}}>
        <Shot src="f/ver/000.jpg" srcW={CLI_W} srcH={CLI_H} keys={[[0, [0, 430, 804, 300]]]} w={1100} h={410} mb={0} />
      </AbsoluteFill>
      <At x={960} y={560} o={pv(4)} s={0.9 + 0.1 * pv(4)}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
          <Icon src="logos/vscode.png" size={220} />
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 90, color: C.ink}}>+</div>
          <Icon src={CODEX} size={220} />
        </div>
      </At>
      <At x={960} y={560} o={pv(5)} s={0.9 + 0.1 * pv(5)}>
        <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
          <div style={{width: 360, height: 220, borderRadius: 120, background: C.claySoft, border: `3px dashed ${C.clay}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: 64, color: C.clay}}>Cloud</div>
          <div style={{fontFamily: DISPLAY, fontSize: 80, color: C.faint}}>→</div>
          <div style={{width: 200, height: 380, borderRadius: 44, border: `6px solid ${C.ink}`, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
            <Icon src={CODEX} size={90} />
            <div style={{fontFamily: SANS, fontSize: 26, color: C.sub}}>进度 72%</div>
            <div style={{width: 130, height: 12, borderRadius: 12, background: C.muted}}>
              <div style={{width: 94, height: 12, borderRadius: 12, background: C.clay}} />
            </div>
          </div>
        </div>
      </At>
      <At x={960} y={590} o={pv(6)} s={0.9 + 0.1 * pv(6)}>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 96, color: C.ink, textAlign: 'center', lineHeight: 1.3}}>
          先用<span style={{color: C.clay}}>桌面 App</span>
          <br />
          用熟了再上命令行
        </div>
      </At>
      <At x={960} y={600} o={pv(7)}>
        <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
          {[CODEX, 'logos/ghostty.png', 'logos/vscode.png'].map((s, k) => (
            <Icon key={k} src={s} size={130} style={{opacity: sp(f - lines[7] - k * 5, 10)}} />
          ))}
          <div style={{fontFamily: DISPLAY, fontSize: 80, color: C.faint, opacity: sp(f - lines[7] - 18, 10)}}>→</div>
          <div style={{padding: '30px 44px', borderRadius: RAD.md, background: C.term, color: C.termText, fontFamily: MONO, fontSize: 40, opacity: sp(f - lines[7] - 22, 10)}}>~/.codex/config.toml</div>
        </div>
      </At>
    </AbsoluteFill>
  );
};
const Entries: React.FC = () => <Cuts plan={[[0, <Question q="新手该选哪个入口？" />], [1, <EntryPreview />]]} />;

// =====================================================================================
// PRICE
// =====================================================================================
const PlanCard: React.FC<{n: string; p: string; d: string; hot?: boolean; e: number; dim?: number}> = ({n, p, d, hot, e, dim = 0}) => (
  <div style={{position: 'relative', width: 520, padding: '56px 48px', borderRadius: RAD.lg, background: C.paper, border: `${hot ? 5 : 3}px solid ${hot ? C.clay : C.line}`, boxShadow: hot ? SH.lg : SH.md, opacity: e * (1 - 0.55 * dim), transform: `translateY(${(1 - e) * 40}px) scale(${(0.92 + 0.08 * e) * (1 - 0.08 * dim) * (hot ? 1.04 : 1)})`}}>
    {hot && <div style={{position: 'absolute', top: -34, left: 48}}><Pill tone={C.clay} size={40}>入门推荐</Pill></div>}
    <div style={{fontFamily: SANS, fontSize: 48, fontWeight: 600, color: C.sub}}>{n}</div>
    <div style={{fontFamily: DISPLAY, fontSize: 120, fontWeight: 900, color: hot ? C.clay : C.ink, margin: '6px 0 10px', whiteSpace: 'nowrap'}}>{p}</div>
    <div style={{fontFamily: SANS, fontSize: 38, color: C.sub, whiteSpace: 'nowrap'}}>{d}</div>
  </div>
);
const PriceCards: React.FC = () => {
  const e1 = useAt(1, 0, 14);
  const e2 = useAt(2, 0, 14);
  const e3 = useAt(3, 0, 16);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 56, marginTop: -150}}>
        <PlanCard n="Free" p="$0" d="能用，只够体验" e={e1} dim={e2} />
        <div style={{width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: e2, transform: `translateX(${(1 - e2) * -30}px)`}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.ink, whiteSpace: 'nowrap'}}>真正干活</div>
          <div style={{fontFamily: DISPLAY, fontSize: 110, color: C.clay, lineHeight: 1}}>→</div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.clay, whiteSpace: 'nowrap'}}>得充值</div>
        </div>
        <PlanCard n="Plus" p="$20" d="每月 · 入门够用" e={e3} hot />
      </div>
      <div style={{position: 'absolute', right: 40, top: 30, fontFamily: SANS, fontSize: 22, color: C.faint}}>价格来源：learn.chatgpt.com/docs/pricing（2026-12）</div>
    </AbsoluteFill>
  );
};
const Price: React.FC = () => <Cuts plan={[[0, <Question q="用它要花多少钱？" />], [1, <PriceCards />]]} />;

// =====================================================================================
// SETUP — install, switch, create project, trust
// =====================================================================================
const SetupDownload: React.FC = () => {
  const e = useAt(1, 0, 16);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, marginTop: -120}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 40, opacity: e, transform: `scale(${0.9 + 0.1 * e})`}}>
          <Icon src={CODEX} size={200} />
          <div>
            <div style={{fontFamily: SANS, fontSize: 44, color: C.sub}}>去官网下载</div>
            <div style={{fontFamily: DISPLAY, fontSize: 96, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap'}}>ChatGPT 桌面版</div>
          </div>
        </div>
        <div style={{display: 'flex', gap: 24}}>
          {['macOS', 'Windows', 'Linux', '用 ChatGPT 账号登录'].map((o, k) => (
            <Pill key={o} tone={k === 3 ? C.olive : C.clay} size={40} e={useAt(1, 12 + k * 6, 12)}>{o}</Pill>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Setup: React.FC = () => (
  <Cuts
    plan={[
      [0, <Center style={{marginTop: -120}}><div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 140, color: C.ink}}>开始实操 <span style={{color: C.clay}}>→</span></div></Center>],
      [1, <SetupDownload />],
      [2, <Rel n={2}><Shot src="f/switch/000.jpg" keys={[[0, [60, 150, 1000, 420]]]} hl={[[0, [150, 370, 570, 120]]]} w={1200} h={504} /><Callout at={0} x={640} y={790} size={44}>切到 Codex：Build, debug, and ship</Callout></Rel>],
      [3, <Rel n={3}><Shot src="f/create/000.jpg" keys={[[0, FULL], [0, [820, 440, 1380, 840], 20]]} /></Rel>],
      [4, <Rel n={4}><Shot src="f/create2/000.jpg" keys={[[0, [820, 440, 1380, 840]]]} hl={[[0, [940, 815, 1150, 115]]]} /></Rel>],
      [5, <Rel n={5}><Shot src="f/trust/000.jpg" keys={[[0, FULL], [0, [980, 500, 1060, 720], 12]]} /></Rel>],
      [6, <Rel n={6}><Shot src="f/trust/000.jpg" keys={[[0, [980, 500, 1060, 720]]]} hl={[[0, [1085, 770, 860, 160], C.warn]]} /><Callout at={0} x={1250} y={60} tone={C.warn} size={44}>只信任你自己的项目</Callout></Rel>],
    ]}
  />
);

// =====================================================================================
// SETTINGS — permissions and models
// =====================================================================================
const Settings: React.FC = () => (
  <Cuts
    plan={[
      [0, <Shot src="f/projhome/000.jpg" keys={[[0, FULL], [0, R_COMPOSER, 20]]} hl={[[0, [770, 1600, 220, 90]], [0, [1940, 1600, 340, 90], C.olive]]} />],
      [1, <Rel n={1}><Shot src="f/perm/000.jpg" keys={[[0, R_COMPOSER], [0, R_PERM, 8]]} hl={[[1, HL_ASK], [2, HL_AFM, C.warn], [3, HL_FULL, C.olive]]} /><Callout at={1} x={1340} y={336}>越界先问你</Callout><Callout at={2} x={1340} y={478} tone={C.warn}>有风险才问</Callout><Callout at={3} x={1340} y={583} tone={C.olive}>完全放开</Callout></Rel>],
      [5, <Rel n={5}><Shot src="f/perm/000.jpg" keys={[[0, R_PERM]]} hl={[[0, HL_FULL, C.olive]]} /><Callout at={0} x={300} y={110} tone={C.olive} size={48}>我的建议：Full access</Callout></Rel>],
      [6, <Rel n={6}><Shot src="f/models/000.jpg" keys={[[0, R_MODELS]]} w={1000} h={760} dx={-200} hl={[[0, HL_ASTRA, C.olive], [1, HL_SOL, C.clay]]} /><Callout at={0} x={1320} y={340} tone={C.olive}>默认：Astra</Callout><Callout at={1} x={1320} y={250}>浏览器 · 电脑 · 小活：Sol</Callout></Rel>],
      [9, <Rel n={9}><Shot src="f/effort/000.jpg" keys={[[0, R_EFFORT]]} hl={[[0, [1690, 1495, 580, 85]]]} /><Callout at={0} x={300} y={110}>越往右想得越久，也越耗额度</Callout></Rel>],
    ]}
  />
);

// =====================================================================================
// FIRST TASK — the pomodoro, for real
// =====================================================================================
const PromptTags: React.FC = () => {
  const tags: [number, string, string][] = [
    [1, '目标', C.clay],
    [2, '细节', C.clay],
    [3, '约束', C.warn],
    [4, '完成标准', C.olive],
  ];
  return (
    <div style={{position: 'absolute', left: 160, top: 120, display: 'flex', gap: 20}}>
      {tags.map(([at, t, tone]) => (
        <Pill key={t} tone={tone} size={40} e={useAt(at, 4, 12)}>{t}</Pill>
      ))}
    </div>
  );
};
const Timer: React.FC = () => {
  const s = useSince(0);
  const p = lin(s, 0, 40);
  return (
    <div style={{position: 'absolute', right: 120, top: 90, padding: '20px 36px', borderRadius: RAD.md, background: C.term, color: C.termText, fontFamily: MONO, fontSize: 56, fontWeight: 700, boxShadow: SH.lg, opacity: sp(s, 10)}}>
      ⏱ {Math.floor(Math.round(p * 240) / 60)}:{String(Math.round(p * 240) % 60).padStart(2, '0')}
    </div>
  );
};
const First: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="第一个任务，应该怎么说？" />],
      [1, <><Shot src="" seq={{dir: 'prompt', n: N.prompt, a: 1, b: 5, i0: 2, i1: 11}} keys={[[0, R_PROMPT]]} w={1800} h={364} /><PromptTags /></>],
      [5, <Rel n={5}><Shot src="" seq={{dir: 'work', n: N.work, a: 0, b: 2, i0: 0, i1: 40}} keys={[[0, R_LEFT]]} /></Rel>],
      [7, <Rel n={7}><Shot src="f/approve1/000.jpg" keys={[[0, FULL], [0, [100, 1000, 1400, 734], 10]]} hl={[[0, [1070, 1585, 280, 75], C.olive]]} /><Callout at={1} x={1180} y={140} tone={C.olive} size={46}>演示用的是 Ask for approval</Callout></Rel>],
      [9, <Rel n={9}><Shot src="" seq={{dir: 'browser', n: N.browser}} keys={[[0, FULL]]} /></Rel>],
      [10, <Rel n={10}><Shot src="" seq={{dir: 'run', n: N.run, a: 0}} keys={[[0, R_BROWSER]]} w={1000} h={880} dx={-120} /><Timer /></Rel>],
      [11, <Rel n={11}><Shot src="f/done/000.jpg" keys={[[0, [60, 300, 1400, 640]]]} hl={[[0, [150, 640, 1260, 220], C.olive]]} /></Rel>],
    ]}
  />
);

// =====================================================================================
// REVIEW — look at the diff, then keep talking
// =====================================================================================
const Review: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="做完就直接用吗？" />],
      [1, <Rel n={1}><Shot src="" seq={{dir: 'diff', n: N.diff, a: 0, b: 2}} keys={[[0, FULL], [0, R_RIGHT, 30]]} /><Callout at={0} x={1230} y={60} delay={40} tone={C.olive}>+530 行，改了哪些一目了然</Callout><Callout at={1} x={200} y={60}>点某一行，直接留言让它改</Callout></Rel>],
      [3, <Rel n={3}><Shot src="" seq={{dir: 'plan', n: N.plan, a: 0, b: 2, i0: 0, i1: 12}} keys={[[0, [100, 300, 1340, 740]]]} /></Rel>],
    ]}
  />
);

// =====================================================================================
// PROMPT FORMULA
// =====================================================================================
const FORM = [
  {k: '目标', d: '你要做什么', ex: '做一个番茄钟网页', tone: C.clay, at: 2},
  {k: '上下文', d: '文件 · 报错 · 参考，可以 @ 文件', ex: '@index.html  截图  报错信息', tone: C.clay, at: 3},
  {k: '约束', d: '要遵守什么', ex: '纯 HTML/CSS/JS，不要装依赖', tone: C.warn, at: 4},
  {k: '完成标准', d: '做到什么程度才算完', ex: '自己在浏览器里检查一遍', tone: C.olive, at: 5},
];
const Formula: React.FC = () => {
  const s6 = useSince(6);
  const foc = lin(s6, 0, 14);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'grid', gridTemplateColumns: '760px 760px', gap: 36, marginTop: -110}}>
        {FORM.map((c, i) => {
          const e = useAt(c.at, 0, 14);
          const dim = foc * (i === 3 ? 0 : 0.6);
          return (
            <div key={i} style={{padding: '34px 40px', borderRadius: RAD.lg, background: C.paper, border: `3px solid ${i === 3 && foc > 0 ? c.tone : C.line}`, boxShadow: SH.md, opacity: e * (1 - dim), transform: `translateY(${(1 - e) * 24}px) scale(${i === 3 ? 1 + 0.05 * foc : 1})`}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 20}}>
                <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: c.tone}}>{i + 1}</div>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.ink}}>{c.k}</div>
                <div style={{fontFamily: SANS, fontSize: 30, color: C.sub}}>{c.d}</div>
              </div>
              <div style={{marginTop: 18, fontFamily: MONO, fontSize: 30, color: C.ink, background: C.subtle, borderRadius: RAD.sm, padding: '14px 22px'}}>{c.ex}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 40, top: 30, fontFamily: SANS, fontSize: 22, color: C.faint}}>来源：OpenAI Codex 官方 Best practices</div>
    </AbsoluteFill>
  );
};
const Prompt: React.FC = () => <Cuts plan={[[0, <Question q="为什么那句提示词，一次就能跑通？" />], [1, <><Center style={{marginTop: -120}}><div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: C.ink, opacity: useAt(1, 0, 14)}}>官方四要素公式</div></Center></>], [2, <Formula />]]} />;

// =====================================================================================
// HABITS — plan mode, AGENTS.md, /review
// =====================================================================================
const Keys: React.FC<{at: number}> = ({at}) => {
  const e = useAt(at, 0, 14);
  return (
    <div style={{position: 'absolute', left: 1320, top: 260, display: 'flex', flexDirection: 'column', gap: 34, opacity: e, transform: `translateX(${(1 - e) * 30}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <Key k="Shift" />
        <div style={{fontFamily: SANS, fontSize: 48, color: C.sub}}>+</div>
        <Key k="Tab" />
      </div>
      <div style={{fontFamily: SANS, fontSize: 40, color: C.sub}}>或者输入</div>
      <div style={{fontFamily: MONO, fontSize: 64, fontWeight: 700, color: C.clay}}>/plan</div>
    </div>
  );
};
const Habit: React.FC<{n: number; t: string}> = ({n, t}) => (
  <Center style={{marginTop: -120, flexDirection: 'column', gap: 20}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 180, color: C.clay, lineHeight: 1, opacity: useAt(0, 0, 12)}}>{n}</div>
    <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: C.ink, opacity: useAt(0, 6, 12)}}>{t}</div>
  </Center>
);
const AgentsNote: React.FC = () => (
  <div style={{position: 'absolute', left: 1180, top: 300, opacity: useAt(1, 0, 14)}}>
    <div style={{fontFamily: MONO, fontSize: 80, fontWeight: 700, color: C.clay}}>AGENTS.md</div>
    <div style={{fontFamily: SANS, fontSize: 44, color: C.ink, marginTop: 20}}>写给 AI 看的项目说明书</div>
    <div style={{fontFamily: SANS, fontSize: 36, color: C.sub, marginTop: 14}}>每次开工自动读取</div>
  </div>
);
const Habits: React.FC = () => (
  <Cuts
    plan={[
      [0, <Question q="怎么让它越用越顺手？" />],
      [1, <Rel n={1}><Habit n={1} t="难任务先计划" /></Rel>],
      [2, <Rel n={2}><Shot src="" seq={{dir: 'plan', n: N.plan, a: 0, b: 2, i0: 6, i1: 24}} keys={[[0, R_LEFT_LOW], [1, R_LEFT]]} w={1150} h={880} dx={-280} /><Keys at={0} /></Rel>],
      [4, <Rel n={4}><Shot src="" seq={{dir: 'init', n: N.init, a: 0, b: 2}} keys={[[0, R_LEFT_LOW], [1, [100, 560, 1340, 740]]]} w={1000} h={880} dx={-330} /><AgentsNote /></Rel>],
      [6, <Rel n={6}><Shot src="f/agents/000.jpg" keys={[[0, [1440, 100, 1584, 1000]]]} w={1220} h={880} dx={320} /><Callout at={0} x={50} y={200} size={40}>/init → 自动生成第一版</Callout><Callout at={1} x={50} y={300} size={40} tone={C.warn}>同一个错犯两次，就写进去</Callout></Rel>],
      [8, <Rel n={8}><Shot src="" seq={{dir: 'review', n: N.review, a: 0, b: 1}} keys={[[0, [100, 180, 1340, 740]]]} /></Rel>],
      [9, <Rel n={9}><Shot src="f/review/022.jpg" keys={[[0, [100, 180, 1340, 1000]]]} w={1200} h={880} dx={-200} hl={[[0, [170, 775, 1230, 330], C.red]]} /><Callout at={0} x={1400} y={300} tone={C.red}>真挑出了 2 个问题</Callout></Rel>],
    ]}
  />
);

// =====================================================================================
// CLI — 30 seconds
// =====================================================================================
const CliInstall: React.FC = () => (
  <Center style={{marginTop: -120}}>
    <TermCard
      title="Terminal"
      w={1400}
      font={44}
      rows={[
        {t: '# macOS（Homebrew）', c: C.termDim, at: 1},
        {t: '$ brew install --cask codex', at: 1, d: 6, b: true},
        {t: '# 或者', c: C.termDim, at: 1, d: 24},
        {t: '$ npm install -g @openai/codex', at: 1, d: 30},
        {t: '$ codex --version', at: 1, d: 46},
        {t: 'codex-cli 0.174.0', c: C.termOk, at: 1, d: 56},
      ]}
    />
  </Center>
);
const Cli: React.FC = () => (
  <Cuts
    plan={[
      [0, <Center style={{marginTop: -120, gap: 40}}><Icon src="logos/ghostty.png" size={200} /><div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: C.ink}}>命令行版 · 三步</div></Center>],
      [1, <CliInstall />],
      [2, <Rel n={2}><Shot src="" seq={{dir: 'cli', n: N.cli, a: 0, b: 2, i0: 0, i1: 40}} srcW={CLI_W} srcH={CLI_H} keys={[[0, [0, 60, CLI_W, 928]]]} w={1500} h={600} /></Rel>],
      [4, <Rel n={4}><Shot src="" seq={{dir: 'cli', n: N.cli, a: 0, i0: 140, i1: 168}} srcW={CLI_W} srcH={CLI_H} keys={[[0, [0, 560, CLI_W, 1004]]]} w={1500} h={650} /></Rel>],
    ]}
  />
);

// =====================================================================================
// PITFALLS
// =====================================================================================
const PITS = [
  {bad: '不写完成标准', good: '说清做到什么程度才算完', at: 1, fix: 1},
  {bad: '开 Full access 不用 Git', good: '任务前后存个档，随时退回', at: 2, fix: 3},
  {bad: '一句话塞十个需求', good: '拆小，或先让它出计划', at: 4, fix: 5},
  {bad: '额度不够用', good: '小活换 Sol，推理强度调低', at: 6, fix: 7},
];
const Pitfalls: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', flexDirection: 'column', gap: 26, marginTop: -110}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 76, color: C.ink, opacity: useAt(0, 0, 12), marginBottom: 10}}>新手最容易踩的 4 个坑</div>
      {PITS.map((p, i) => {
        const e = useAt(p.at, 0, 14);
        const g = useAt(p.fix, 4, 14);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28, opacity: e, transform: `translateX(${(1 - e) * -30}px)`}}>
            <div style={{width: 640, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 30px', borderRadius: RAD.md, background: C.redSoft}}>
              <Cross size={44} e={e} />
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.redText}}>{p.bad}</div>
            </div>
            <div style={{fontFamily: DISPLAY, fontSize: 54, color: C.faint, opacity: g}}>→</div>
            <div style={{width: 700, display: 'flex', alignItems: 'center', gap: 18, padding: '22px 30px', borderRadius: RAD.md, background: C.oliveSoft, opacity: g, transform: `translateX(${(1 - g) * 20}px)`}}>
              <Check size={44} e={g} />
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.oliveText}}>{p.good}</div>
            </div>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

// =====================================================================================
// OUTRO
// =====================================================================================
const RECAP = [
  {q: '装哪个？', a: '新手先用桌面 App', at: 1},
  {q: '点哪个？', a: 'Full access + Git 存档', at: 2},
  {q: '怎么说？', a: '目标 · 上下文 · 约束 · 完成标准', at: 3},
];
const OutroRecap: React.FC = () => {
  const e4 = useAt(4, 0, 16);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 30, marginTop: -120}}>
        {RECAP.map((r, i) => {
          const e = useAt(r.at, 0, 14);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 36, opacity: e, transform: `translateY(${(1 - e) * 20}px)`}}>
              <div style={{width: 300, fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, color: C.clay, textAlign: 'right'}}>{r.q}</div>
              <div style={{padding: '22px 40px', borderRadius: RAD.md, background: C.paper, border: `2px solid ${C.line}`, boxShadow: SH.md, fontFamily: SANS, fontWeight: 600, fontSize: 52, color: C.ink}}>{r.a}</div>
            </div>
          );
        })}
        <div style={{display: 'flex', alignItems: 'center', gap: 30, justifyContent: 'center', marginTop: 20, opacity: e4, transform: `scale(${0.9 + 0.1 * e4})`}}>
          <Icon src={CODEX} size={110} />
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: C.ink}}>剩下的，交给 Codex 动手</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const OutroEnd: React.FC = () => {
  const f = useCurrentFrame();
  const e = useAt(0, 0, 16);
  const s1 = useSince(0) - 14;
  const icons = ['👍', '⭐', '↗'];
  return (
    <AbsoluteFill>
      <Dark />
      <Grid />
      <Center style={{flexDirection: 'column', gap: 50, marginTop: -100}}>
        <div style={{opacity: e, transform: `scale(${0.9 + 0.1 * e})`}}>
          <Bubble dark size={64} align="center" pad="40px 64px">觉得有用，点赞收藏，下次用得上</Bubble>
        </div>
        <div style={{display: 'flex', gap: 60}}>
          {icons.map((ic, k) => {
            const p = slamP(s1 - k * 6);
            return (
              <div key={k} style={{width: 170, height: 170, borderRadius: 170, background: DARK.card, border: `3px solid ${C.brandLight}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, color: C.brandLight, opacity: s1 - k * 6 < 0 ? 0 : 1, transform: `scale(${1.5 - 0.5 * p}) rotate(${Math.sin((f + k * 20) / 14) * 4}deg)`}}>
                {ic}
              </div>
            );
          })}
        </div>
      </Center>
    </AbsoluteFill>
  );
};
const Outro: React.FC = () => <Cuts plan={[[0, <Question q="回到开头的问题" />], [1, <OutroRecap />], [5, <Rel n={5}><OutroEnd /></Rel>]]} />;

export const SCENES: Record<string, React.FC> = {
  hook: Hook,
  what: What,
  entries: Entries,
  price: Price,
  setup: Setup,
  settings: Settings,
  first: First,
  review: Review,
  prompt: Prompt,
  habits: Habits,
  cli: Cli,
  pitfalls: Pitfalls,
  outro: Outro,
};
