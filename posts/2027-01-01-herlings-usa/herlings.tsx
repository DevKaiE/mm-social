import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Scene, f } from '../components'
import d from '../data/herlings.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850, SAND = '#E2B66B'
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: Jeffrey Herlings as a third Honda HRC rider in the 2027 450 Pro Motocross season, outdoors only (world 2027 pack,
// AMA rules, seeds 1-200). Southwick 1-1 is seed 89. The 2017 Ironman 1-1 is real life.
const HONDA = { primary: '#e60012', secondary: '#ffffff' }

const Bib: React.FC<{ n: string; name: string; x: number; at: number; dir: number }> = ({ n, name, x, at, dir }) => {
  const p = ease(useCurrentFrame(), at, at + 12)
  return <div style={{ position: 'absolute', left: x, top: 660, width: 412, height: 600, borderRadius: 32, overflow: 'hidden', background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box', transform: `translateX(${(1 - p) * 300 * dir}px)`, opacity: p, textAlign: 'center' }}>
    <div style={{ height: 420, background: HONDA.primary, borderBottom: `12px solid ${HONDA.secondary}`, ...BC, fontSize: 310, lineHeight: '410px', color: '#fff' }}>{n}</div>
    <div style={{ ...BC, fontSize: 84, lineHeight: '165px', color: C.fg }}>{name}</div>
  </div>
}
const Real = () => {
  const fr = useCurrentFrame(), D = LINES.lean.dur
  return <div style={{ position: 'absolute', left: 70, top: 640, width: W, height: 620, borderRadius: 32, background: C.card, border: `3px solid ${C.line}`, boxSizing: 'border-box', padding: '44px 48px' }}>
    <div style={{ ...BA, fontSize: 40, color: C.mut }}>Real life · August 2017</div>
    <div style={{ ...BC, fontSize: 112, lineHeight: 1.1, whiteSpace: 'nowrap', color: C.fg }}>Ironman National</div>
    <div style={{ display: 'flex', gap: 28, marginTop: 40 }}>{[0, 1].map((i) => { const a = f(D * (0.68 + i * 0.12)), p = ease(fr, a, a + 7); return <div key={i} style={{ flex: 1, height: 290, borderRadius: 24, background: p > 0.5 ? C.hot : C.bg, textAlign: 'center' }}><div style={{ ...BA, fontSize: 36, color: p > 0.5 ? C.bg : C.mut, paddingTop: 18 }}>Moto {i + 1}</div><div style={{ ...BC, fontSize: 220, lineHeight: '210px', color: C.bg, opacity: p }}>1</div></div> })}</div>
  </div>
}
const Zero = () => { const fr = useCurrentFrame(), p = ease(fr, f(LINES.snap.dur * 0.35), f(LINES.snap.dur * 0.35) + 14); return <div style={{ position: 'absolute', left: 70, top: 600, width: W, textAlign: 'center' }}>
  <div style={{ ...BC, fontSize: 620, lineHeight: 0.95, color: C.bad, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>0</div><div style={{ ...BA, fontSize: 46, color: C.mut }}>titles for Herlings in 200 seasons</div></div> }
const Bars: React.FC<{ rows: [string, number][]; max: number; hi: string; color: string; at: (i: number) => number }> = ({ rows, max, hi, color, at }) => {
  const fr = useCurrentFrame()
  return <>{rows.map(([n, v], i) => { const p = ease(fr, at(i), at(i) + 16), on = n === hi; return <div key={n} style={{ position: 'absolute', left: 70, top: 610 + i * 124, width: W }}>
    <div style={{ ...BA, fontSize: 36, color: on ? color : C.mut }}>{n}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 68 }}><div style={{ height: 50, borderRadius: 10, width: Math.max(8, 690 * (v / max) * p), background: on ? color : C.fg, opacity: on ? 1 : 0.75 }} /><div style={{ ...BC, fontSize: 66, color: on ? color : C.fg }}>{Math.round(v * p)}</div></div>
  </div> })}</>
}
const Wick = () => {
  const fr = useCurrentFrame(), D = LINES.b3.dur
  return <>{d.southwick.map((m, j) => <div key={j} style={{ position: 'absolute', left: 70 + j * 438, top: 620, width: 412 }}>
    <div style={{ ...BA, fontSize: 42, color: C.mut, marginBottom: 16 }}>Moto {j + 1}</div>
    {m.map((n, i) => { const a = f(i === 0 ? D * (0.2 + j * 0.12) : D * 0.5) + i * 4, p = ease(fr, a, a + 8), h = n === 'Jeffrey Herlings', jt = n === 'Jett Lawrence'; return <div key={n} style={{ height: 190, marginBottom: 18, borderRadius: 24, background: h ? SAND : C.card, border: `3px solid ${h ? SAND : jt ? C.hot : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 26, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ ...BC, fontSize: 130, width: 62, color: h ? C.bg : C.mut }}>{i + 1}</div><div style={{ ...BC, fontSize: 64, lineHeight: 0.95, color: h ? C.bg : C.fg }}>{n.split(' ').map((w) => <div key={w}>{w}</div>)}</div></div> })}
  </div>)}</>
}
export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Herlings vs Jett" sub="US Pro Motocross 2027" /><Bib n="84" name="Herlings" x={70} at={0} dir={-1} /><Bib n="18" name="Jett" x={508} at={6} dir={1} /></Scene>
  <Scene k="lean" until="snap"><Head text="Raced it once" sub="His US record" /><Real /></Scene>
  <Scene k="snap" until="b1"><Head text="Never champion" color={C.bad} sub="450 outdoors" /><Zero /></Scene>
  <Scene k="b1" until="b2"><Head text="Who wins it?" sub="Titles in 200 seasons" /><Bars rows={d.titles as [string, number][]} max={102} hi="Jeffrey Herlings" color={C.bad} at={(i) => i < 2 ? f(LINES.b1.dur * [0.08, 0.4][i]) : f(LINES.b1.dur * 0.55) + i * 3} /></Scene>
  <Scene k="b2" until="b3"><Head text="Then the sand" color={SAND} sub="Herlings’ best tracks, moto wins" /><Bars rows={d.motoWins as [string, number][]} max={50} hi="Southwick" color={SAND} at={(i) => i ? 4 + i * 3 : f(LINES.b2.dur * 0.5)} /></Scene>
  <Scene k="b3" until="pay"><Head text="Southwick, 1–1" color={SAND} sub="One of those seasons" /><Wick /></Scene>
  <Scene k="pay" until="end"><Head text="Should he go?" sub="Herlings in America" /><Bib n="84" name="Herlings" x={70} at={0} dir={-1} /><Bib n="18" name="Jett" x={508} at={0} dir={1} /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
