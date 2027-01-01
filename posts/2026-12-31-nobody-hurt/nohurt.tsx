import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Row, Scene, f } from '../components'
import d from '../data/nohurt.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const ease = (fr: number, a: number, b: number, x = 0, y = 1) => interpolate(fr, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
type Col = { primary: string; secondary: string }
// Reel: 450 Supercross with injuries switched off (world 2027 pack, AMA rules, seeds 1-200, each played with and without injuries).
const HON: Col = { primary: '#e60012', secondary: '#ffffff' }, YAM: Col = { primary: '#1239a0', secondary: '#000000' }

const NAMES = ['Jett Lawrence', 'Hunter Lawrence', 'Haiden Deegan', 'Ken Roczen', 'Cooper Webb']
const Fit = () => {
  const fr = useCurrentFrame()
  return <>{NAMES.map((n, i) => { const p = ease(fr, 24 + i * 7, 34 + i * 7), out = p < 0.5
    return <div key={n} style={{ position: 'absolute', left: 70, top: 600 + i * 150, width: W, height: 132, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px 0 36px' }}>
      <div style={{ ...BC, fontSize: 74, color: C.fg }}>{n}</div>
      <div style={{ ...BC, fontSize: 56, width: 170, textAlign: 'center', padding: '8px 0', borderRadius: 14, color: C.bg, background: out ? C.bad : C.good, transform: `scaleY(${Math.abs(1 - 2 * p)})` }}>{out ? 'HURT' : 'FIT'}</div>
    </div> })}</>
}
const Bars = () => {
  const fr = useCurrentFrame(), D = f(LINES.lean.dur)
  return <>{([['With injuries', d.normal.jett, 0.35, C.mut], ['Nobody hurt', d.healthy.jett, 0.72, C.hot]] as const).map(([n, v, at, col], i) => { const p = ease(fr, D * at - 10, D * at + 8)
    return <div key={n} style={{ position: 'absolute', left: 70 + i * 440, bottom: 1920 - 1350, width: 410, textAlign: 'center' }}>
      <div style={{ ...BC, fontSize: 170, lineHeight: 1, color: i ? C.hot : C.fg, opacity: p }}>{Math.round(v * p)}</div>
      <div style={{ height: 3.4 * v * p + 6, background: col, borderRadius: '16px 16px 0 0' }} />
      <div style={{ ...BC, fontSize: 54, color: C.fg, background: C.card, padding: '12px 0' }}>{n}</div>
    </div> })}</>
}
const plate = (i: number): React.CSSProperties => ({ position: 'absolute', left: 70 + (i % 6) * 143, top: 640 + Math.floor(i / 6) * 215, width: 131, height: 195, borderRadius: 20, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...BC })
const Ten = () => {
  const fr = useCurrentFrame(), D = f(LINES.snap.dur), n = d.normal.roczen
  return <>{Array.from({ length: n }, (_, i) => { const p = i >= d.healthy.roczen ? ease(fr, D * 0.62 + (n - 1 - i) * 1.5, D * 0.62 + (n - 1 - i) * 1.5 + 8) : 0
    return <div key={i} style={{ ...plate(i), background: p > 0.5 ? C.card : '#f4d000', border: `4px solid ${p > 0.5 ? C.line : '#1100ff'}`, transform: `scale(${1 - 0.12 * p})`, fontSize: 130, color: p > 0.5 ? C.line : '#1100ff' }}>1</div> })}</>
}
// Roczen's titles with injuries on: which Lawrence had been hurt before the last round of that season.
const Hurt = () => {
  const fr = useCurrentFrame(), D = f(LINES.b1.dur)
  return <>{d.roczenTitles.map((t, i) => { const p = ease(fr, D * 0.15 + i * 2, D * 0.15 + i * 2 + 7), h = t.jett || t.hunter, on = p > 0.5
    return <div key={t.seed} style={{ ...plate(i), background: on && h ? C.bad : on ? C.good : '#f4d000', border: `4px solid ${C.line}`, color: C.bg, transform: `scaleX(${Math.max(0.05, Math.abs(1 - 2 * p))})`, fontSize: on ? 36 : 130, lineHeight: 1.05 }}>
      {on ? <>{t.jett && <div>JETT</div>}{t.hunter && <div>HUNTER</div>}{!h && <div>BOTH</div>}<div>{h ? 'HURT' : 'FIT'}</div></> : 1}</div> })}</>
}
const KEYS = [['jett', 'Jett', C.hot], ['hunter', 'Hunter', C.fg], ['deegan', 'Deegan', '#5B8CFF']] as const
const Race = () => {
  const fr = useCurrentFrame(), D = f(LINES.b2.dur), up = ease(fr, f(0.9), D * 0.86, 0, 15), H = 560, X = (i: number) => (i / 15) * 690, R = d.rounds.slice(0, 16)
  const gap = (i: number, k: 'jett' | 'hunter' | 'deegan') => Math.max(R[i].jett, R[i].hunter, R[i].deegan) - R[i][k]
  const Y = (g: number) => 44 + (g / 32) * (H - 64), i0 = Math.floor(up), t = up - i0
  return <svg style={{ position: 'absolute', left: 70, top: 640 }} width={900} height={H + 80}>
    {[0, 10, 20, 30].map((g) => <g key={g}><line x1={0} x2={690} y1={Y(g)} y2={Y(g)} stroke={C.line} strokeWidth={3} /><text x={4} y={Y(g) - 10} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={26}>{g ? `−${g}` : 'Leader'}</text></g>)}
    {KEYS.map(([k, , col]) => { const v = i0 < 15 ? gap(i0, k) + (gap(i0 + 1, k) - gap(i0, k)) * t : gap(15, k)
      const pts = [...R.slice(0, i0 + 1).map((_, i) => `${X(i)},${Y(gap(i, k))}`), `${X(up)},${Y(v)}`]
      return <g key={k}><polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={9} strokeLinejoin="round" /><circle cx={X(up)} cy={Y(v)} r={14} fill={col} /></g> })}
    {KEYS.map(([k, n, col], i) => <text key={k} x={712} y={60 + i * 62} fill={col} fontFamily="BC" fontWeight={800} fontSize={56}>{n}</text>)}
    <text x={0} y={H + 50} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={32}>Round 1</text><text x={690} y={H + 50} fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={32} textAnchor="end">Round 16</text>
  </svg>
}
const Final = () => {
  const t = ease(useCurrentFrame(), f(0.9), f(2.2)), a = d.rounds[15], b = d.rounds[16]
  const rows = [{ n: 'Haiden Deegan', s: 'Yamaha Star Racing', c: YAM, a: a.deegan, b: b.deegan, y0: 2, y1: 0 }, { n: 'Hunter Lawrence', s: 'Honda HRC', c: HON, a: a.hunter, b: b.hunter, y0: 0, y1: 1 }, { n: 'Jett Lawrence', s: 'Honda HRC', c: HON, a: a.jett, b: b.jett, y0: 1, y1: 2 }]
  return <>{rows.map((r) => { const y = r.y0 + (r.y1 - r.y0) * t; return <Row key={r.n} pos={Math.round(y) + 1} name={r.n} sub={r.s} colors={r.c} value={r.a + (r.b - r.a) * t} y={660 + y * 185} /> })}</>
}
const Sum = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', left: 70, top: 600, width: W }}>
    <div style={{ display: 'flex', ...BA, fontSize: 36, color: C.mut, marginBottom: 14 }}><div style={{ width: 400 }}>Titles in 200</div><div style={{ width: 225, textAlign: 'center' }}>With injuries</div><div style={{ width: 225, textAlign: 'center' }}>Nobody hurt</div></div>
    {([['Jett', 'jett'], ['Hunter', 'hunter'], ['Deegan', 'deegan'], ['Roczen', 'roczen']] as const).map(([n, k], i) => { const x = d.normal[k], y = d.healthy[k], p = ease(fr, i * 4, i * 4 + 10)
      return <div key={k} style={{ display: 'flex', alignItems: 'center', height: 150, marginBottom: 16, background: C.card, borderRadius: 22, opacity: p }}>
        <div style={{ width: 400, paddingLeft: 34, boxSizing: 'border-box', ...BC, fontSize: 80, color: C.fg }}>{n}</div><div style={{ width: 225, textAlign: 'center', ...BC, fontSize: 90, color: C.mut }}>{x}</div><div style={{ width: 225, textAlign: 'center', ...BC, fontSize: 90, color: y > x ? C.good : y < x ? C.bad : C.fg }}>{y}</div>
      </div> })}
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Nobody gets hurt" sub="450 Supercross 2027" /><Fit /></Scene>
  <Scene k="lean" until="snap"><Head text="Jett Lawrence" sub="Titles in 200 seasons" /><Bars /></Scene>
  <Scene k="snap" until="b1"><Head text="Roczen: 17 to 4" color={C.warn} sub="Titles in 200 seasons" /><Ten /></Scene>
  <Scene k="b1" until="b2"><Head text="His 17 titles" sub="When riders do get hurt" /><Hurt /></Scene>
  <Scene k="b2" until="b3"><Head text="Three in one point" sub="Nobody hurt, one season" /><Race /></Scene>
  <Scene k="b3" until="pay"><Head text="Deegan by one" color={C.hot} sub="Salt Lake City, last round" /><Final /></Scene>
  <Scene k="pay" until="end"><Head text="Who needs it most?" sub="Everyone healthy" /><Sum /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
