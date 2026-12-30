import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, LineChart, PcNotice, Scene, f } from '../components'
import d from '../data/samebike.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
// Reel: the whole AMA 450 class on the Honda HRC factory bike (world 2027 pack, seeds 1-100, the bike copied from HRC before every round).
// "Races" counts every main event, Triple Crown mains included (23 a season). The Sexton title is seed 69.
const RED = '#e60012'
const FIELD: [number, string, string, string][] = [
  [18, 'Lawrence', RED, '#fff'], [38, 'Deegan', '#1239a0', '#fff'], [94, 'Roczen', '#f4d000', '#1100ff'],
  [2, 'Webb', '#1239a0', '#fff'], [79, 'Coenen', '#ff6600', '#1e2a5a'], [27, 'Stewart', '#54b948', '#111'],
  [7, 'Plessinger', '#33373d', '#fff'], [24, 'Hampshire', '#cc0000', '#fff700'], [91, 'Moranz', '#0999d7', '#fff'],
]
const Grid = () => {
  const fr = useCurrentFrame()
  return <>{FIELD.map(([n, name, a, b], i) => {
    const t = i ? ease(fr, 10 + i * 5, 24 + i * 5) : 1, front = t < 0.5
    return <div key={n} style={{ position: 'absolute', left: 70 + (i % 3) * 290, top: 600 + Math.floor(i / 3) * 252, width: 270, height: 232, borderRadius: 26, overflow: 'hidden', boxSizing: 'border-box', border: `5px solid ${i ? C.line : C.fg}`, background: front ? a : RED, transform: `scaleX(${Math.max(0.03, Math.abs(1 - 2 * t))})`, textAlign: 'center' }}>
      <div style={{ ...BC, fontSize: 150, lineHeight: 1.05, color: front ? b : '#fff' }}>{n}</div>
      <div style={{ ...BC, fontSize: 48, lineHeight: 1.2, color: '#fff', background: 'rgba(0,0,0,.45)', position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 6 }}>{name}</div>
    </div>
  })}</>
}
const Dots = () => {
  const n = 57 * ease(useCurrentFrame(), 8, f(LINES.lean.dur * 0.75))
  return <>
    {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 70 + (i % 10) * 51, top: 700 + Math.floor(i / 10) * 58, width: 42, height: 46, borderRadius: 10, background: i < n ? RED : C.card, border: `2px solid ${i < n ? RED : C.line}`, boxSizing: 'border-box' }} />)}
    <div style={{ position: 'absolute', left: 610, top: 780, width: 310, textAlign: 'center' }}>
      <div style={{ ...BC, fontSize: 280, lineHeight: 0.9, color: C.hot }}>{Math.round(n)}</div>
      <div style={{ ...BA, fontSize: 42, color: C.mut, marginTop: 24 }}>titles for Jett in 100 seasons</div>
    </div>
  </>
}
const Bars: React.FC<{ rows: [string, number, string, number][]; max: number; top: number }> = ({ rows, max, top }) => {
  const fr = useCurrentFrame()
  return <>{rows.map(([label, v, col, at], i) => { const p = ease(fr, at, at + 18)
    return <div key={label} style={{ position: 'absolute', left: 70, top: top + i * 290, width: W }}>
      <div style={{ ...BA, fontSize: 48, color: C.fg, marginBottom: 14 }}>{label}</div>
      <div style={{ height: 160, borderRadius: 22, background: C.card, border: `2px solid ${C.line}`, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, width: `${(100 * v * p) / max}%`, background: col }} />
        <div style={{ ...BC, position: 'absolute', right: 30, top: 8, fontSize: 136, lineHeight: 1.05, color: '#fff', opacity: p }}>{Math.round(v * p)}</div>
      </div>
    </div> })}</>
}
const Bikes = () => {
  const fr = useCurrentFrame(), D = LINES.b1.dur
  return <>{([['4', 'Chase Sexton', 'Satellite Honda', d.bikes.satellite, '#2261ae', 4], ['18', 'Jett Lawrence', 'Factory Honda', d.bikes.factory, RED, f(D * 0.62)]] as const).map(([no, name, bike, st, col, at], j) => { const p = ease(fr, at, at + 14)
    return <div key={no} style={{ position: 'absolute', left: 70 + j * 435, top: 640, width: 415, height: 690, borderRadius: 30, background: C.card, border: `3px solid ${j ? C.line : C.hot}`, boxSizing: 'border-box', padding: 30, opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}><div style={{ ...BC, fontSize: 130, lineHeight: 0.9, color: C.fg }}>{no}</div><div style={{ width: 70, height: 70, borderRadius: 16, background: col }} /></div>
      <div style={{ ...BC, fontSize: 58, color: C.fg, marginTop: 14 }}>{name}</div>
      <div style={{ ...BA, fontSize: 38, color: C.mut, marginBottom: 22 }}>{bike}</div>
      {['Engine', 'Chassis', 'Suspension'].map((k, i) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${C.line}`, height: 104 }}>
        <span style={{ ...BA, fontSize: 40, color: C.mut }}>{k}</span><span style={{ ...BC, fontSize: 80, color: j ? C.good : C.fg }}>{st[i]}</span></div>)}
    </div> })}</>
}
const Gap = () => {
  const fr = useCurrentFrame(), D = LINES.b3.dur, up = ease(fr, 6, f(D * 0.9), 0, 16)
  return <>
    <LineChart values={d.gap} from={0} upTo={up} min={-34} max={16} top={720} zeroLabel="Points lead" />
    <div style={{ position: 'absolute', left: 70, width: W, top: 590, textAlign: 'right', ...BC, fontSize: 120, lineHeight: 1, color: d.gap[Math.round(up)] > 0 ? C.hot : C.bad }}>{d.gap[Math.round(up)] > 0 ? '+' : '−'}{Math.abs(d.gap[Math.round(up)])}</div>
  </>
}
const Choice = () => {
  const fr = useCurrentFrame(), D = LINES.pay.dur
  return <>{([['Rider', '#4', 0.5, C.hot], ['Bike', '450', 0.8, RED]] as const).map(([t, s, at, col], j) => { const p = ease(fr, f(D * at) - 4, f(D * at) + 8)
    return <div key={t} style={{ position: 'absolute', left: 70 + j * 435, top: 700, width: 415, height: 520, borderRadius: 34, background: C.card, border: `6px solid ${p > 0.5 ? col : C.line}`, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${0.95 + 0.05 * p})` }}>
      <div style={{ ...BC, fontSize: 210, lineHeight: 1, marginTop: 80, color: p > 0.5 ? col : C.mut }}>{s}</div>
      <div style={{ ...BC, fontSize: 110, color: C.fg, textTransform: 'uppercase' }}>{t}</div>
    </div> })}</>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Everyone gets Jett’s bike" sub="450 Supercross 2027" /><Grid /></Scene>
  <Scene k="lean" until="snap"><Head text="Jett still wins" sub="Whole class on his Honda" /><Dots /></Scene>
  <Scene k="snap" until="b1"><Head text="Mostly the rider" color={C.warn} sub="Jett’s titles in 100 seasons" /><Bars top={660} max={100} rows={[['Everyone on Jett’s bike', d.titles.same, RED, -20], ['Everyone on their own bike', d.titles.own, '#4B5563', 14]]} /></Scene>
  <Scene k="b1" until="b2"><Head text="But then Sexton" sub="Same brand, lower deal" /><Bikes /></Scene>
  <Scene k="b2" until="b3"><Head text="44 wins to 119" color={C.hot} sub="Sexton, 100 seasons" /><Bars top={660} max={119} rows={[['On the satellite Honda', d.sextonRaces.own, '#2261ae', 4], ['On the factory Honda', d.sextonRaces.same, RED, f(LINES.b2.dur * 0.5)]]} /></Scene>
  <Scene k="b3" until="pay"><Head text="Champion by 11" sub="Sexton, season 69" /><Gap /></Scene>
  <Scene k="pay" until="end"><Head text="Where does your money go?" sub="Your team" /><Choice /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
