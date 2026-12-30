import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Row, Scene, Tween, f } from '../components'
import d from '../data/nolaw.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
type Col = { primary: string; secondary: string }
// Reel: 450 Supercross without Jett and Hunter Lawrence (world 2027 pack, AMA rules, seeds 1-100, both out all 17 rounds).
// The tie is seed 50, straight from the sim; the tie-break is race wins (Triple Crown races count).
const YAM: Col = { primary: '#1239a0', secondary: '#000000' }, SUZ: Col = { primary: '#f4d000', secondary: '#1100ff' }, HUS: Col = { primary: '#1239a0', secondary: '#ffffff' }

const FIELD = [['18', 'Jett Lawrence'], ['96', 'Hunter Lawrence'], ['38', 'Haiden Deegan'], ['94', 'Ken Roczen'], ['2', 'Cooper Webb']]
const Gone = () => {
  const fr = useCurrentFrame()
  return <>{FIELD.map(([n, name], i) => {
    const p = i < 2 ? ease(fr, 8 + i * 9, 18 + i * 9) : 0, q = ease(fr, f(1.9) + i * 3, f(1.9) + i * 3 + 14)
    return <div key={n} style={{ position: 'absolute', left: 70, top: 590 + i * 152, width: W, height: 134, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `2px solid ${i > 1 && q > 0.5 ? C.hot : C.line}`, opacity: 1 - 0.65 * p, display: 'flex', alignItems: 'center', gap: 34, padding: '0 34px' }}>
      <div style={{ ...BC, fontSize: 92, width: 120, color: i > 1 ? C.hot : C.mut }}>{n}</div>
      <div style={{ ...BC, fontSize: 76, color: C.fg }}>{name}</div>
      <div style={{ position: 'absolute', left: 24, top: 62, height: 10, width: (W - 48) * p, background: C.bad, borderRadius: 5 }} />
    </div>
  })}</>
}
const COLS = [['Roczen', 35, SUZ], ['Deegan', 48, YAM], ['Webb', 14, HUS]] as const
const Podium = () => {
  const fr = useCurrentFrame(), D = LINES.lean.dur, at = [f(D * 0.42), f(D * 0.08), f(D * 0.64)]
  return <>{COLS.map(([n, v, c], i) => { const p = ease(fr, at[i], at[i] + 16), h = 11.5 * v * p + 8
    return <div key={n} style={{ position: 'absolute', left: 70 + i * 290, bottom: 1920 - 1350, width: 270, textAlign: 'center' }}>
      <div style={{ ...BC, fontSize: 130, lineHeight: 1, color: i === 1 ? C.hot : C.fg, opacity: p }}>{Math.round(v * p)}</div>
      <div style={{ height: h, background: c.primary, borderTop: `12px solid ${i === 1 ? C.hot : c.secondary}`, borderRadius: '16px 16px 0 0' }} />
      <div style={{ ...BC, fontSize: 62, color: C.fg, background: C.card, padding: '10px 0' }}>{n}</div>
    </div> })}</>
}
const Tie = () => {
  const p = ease(useCurrentFrame(), 8, 20)
  return <div style={{ position: 'absolute', top: 700, left: 70, width: W, textAlign: 'center' }}>
    <div style={{ ...BC, fontSize: 460, lineHeight: 0.9, color: C.warn, transform: `scale(${0.7 + 0.3 * p})`, opacity: p }}>2×</div>
    <div style={{ ...BA, fontSize: 50, color: C.mut, marginTop: 20 }}>level on points after 17 rounds</div>
  </div>
}
const Three: React.FC<{ after?: boolean }> = ({ after }) => {
  const fr = useCurrentFrame(), t = after ? ease(fr, f(0.9), f(2.6)) : 0
  const rows = [{ n: 'Haiden Deegan', s: 'Yamaha Star Racing', c: YAM, a: d.before.deegan, b: d.after.deegan, y0: 0, y1: 1 }, { n: 'Cooper Webb', s: 'Team Tedder Husqvarna', c: HUS, a: d.before.webb, b: d.after.webb, y0: 1, y1: 0 }, { n: 'Ken Roczen', s: 'PMG Suzuki', c: SUZ, a: d.before.roczen, b: d.after.roczen, y0: 2, y1: 2 }]
  return <>{rows.map((r) => <Row key={r.n} pos={Math.round(r.y0 + (r.y1 - r.y0) * t) + 1} name={r.n} sub={r.s} colors={r.c} value={r.a + (r.b - r.a) * t} y={680 + (r.y0 + (r.y1 - r.y0) * t) * 185} />)}</>
}
const Wins = () => {
  const fr = useCurrentFrame(), D = LINES.b3.dur
  return <>{([['Deegan', 3, D * 0.42], ['Webb', 7, D * 0.7]] as const).map(([n, w, at], j) => <div key={n} style={{ position: 'absolute', left: 70, top: 690 + j * 300, width: W }}>
    <div style={{ ...BC, fontSize: 84, color: C.fg, marginBottom: 14 }}>{n}</div>
    <div style={{ display: 'flex', gap: 13 }}>{Array.from({ length: 7 }, (_, i) => { const p = i < w ? ease(fr, f(at) + i * 3, f(at) + i * 3 + 5) : 0; return <div key={i} style={{ width: 110, height: 130, borderRadius: 16, boxSizing: 'border-box', border: `3px solid ${p > 0.5 ? 'transparent' : C.line}`, background: p > 0.5 ? (j ? C.hot : C.fg) : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 90, color: C.bg }}>{p > 0.5 ? 1 : ''}</div> })}</div>
  </div>)}</>
}
const Champ = () => {
  const p = ease(useCurrentFrame(), 0, 12)
  return <div style={{ position: 'absolute', left: 245, top: 660, width: 500, height: 560, borderRadius: 40, background: '#C8102E', border: `12px solid ${C.fg}`, boxSizing: 'border-box', transform: `scale(${0.8 + 0.2 * p})`, opacity: p, textAlign: 'center' }}>
    <div style={{ ...BC, fontSize: 430, lineHeight: 0.98, color: '#fff' }}>1</div><div style={{ ...BC, fontSize: 84, lineHeight: 0.9, color: '#fff' }}>WEBB</div>
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="No Lawrences" sub="450 Supercross 2027" /><Gone /></Scene>
  <Scene k="lean" until="snap"><Head text="Who takes the title?" sub="Titles in 100 seasons" /><Podium /></Scene>
  <Scene k="snap" until="b1"><Head text="A dead tie" color={C.warn} sub="Twice in 100 seasons" /><Tie /></Scene>
  <Scene k="b1" until="b2"><Head text="Three in five points" sub="Before Salt Lake City" /><Three /></Scene>
  <Scene k="b2" until="b3"><Head text="327 each" color={C.warn} sub="Final round" /><Three after /></Scene>
  <Scene k="b3" until="pay"><Head text="Race wins decide" sub="The tie-break" /><Wins /></Scene>
  <Scene k="pay" until="end"><Head text="Webb’s champion" color={C.hot} sub="Who’s your pick?" /><Champ /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
