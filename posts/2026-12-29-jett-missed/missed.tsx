// Reel: how many rounds can Jett Lawrence miss and still win the 450 SX title (world 2027 pack, AMA rules, seeds 1-100,
// played with him out for the first 0-6 rounds). data/missed.json comes straight from those seasons; the story is seed 19, five missed.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LINES, PcNotice, Row, Scene, f, useIn } from '../components'
import d from '../data/missed.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const ease = (fr: number, a: number, b: number, x: number, y: number) => interpolate(fr, [a, b], [x, y], { ...clamp, easing: Easing.inOut(Easing.cubic) })
const NAMES = ['Anaheim 1', 'San Diego', 'Anaheim 2', 'San Antonio', 'Tampa', 'Glendale', 'Detroit', 'Arlington', 'Daytona', 'Indianapolis', 'Seattle', 'Foxborough', 'Baltimore', 'E. Rutherford', 'Pittsburgh', 'Denver', 'Salt Lake City']
const HONDA = { primary: '#e60012', secondary: '#ffffff' }, SUZUKI = { primary: '#f4d000', secondary: '#1100ff' }

/** The 17 rounds; the first ones get struck out one by one. */
const Calendar: React.FC = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 690, left: 74, width: W, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
    {NAMES.map((n, i) => {
      const at = 14 + i * 13, out = i < 6 ? ease(fr, at, at + 8, 0, 1) : 0
      return <div key={n} style={{ position: 'relative', height: 96, borderRadius: 16, background: C.card, border: `2px solid ${out > 0.5 ? C.bad : C.line}`, padding: '10px 20px', boxSizing: 'border-box' }}>
        <div style={{ ...BA, fontSize: 24, color: C.mut }}>Round {i + 1}</div>
        <div style={{ ...BC, fontSize: 42, lineHeight: 1, whiteSpace: 'nowrap', color: out > 0.5 ? C.mut : C.fg }}>{n}</div>
        <div style={{ position: 'absolute', left: 12, top: 60, height: 6, borderRadius: 3, background: C.bad, width: `${out * 90}%` }} />
      </div>
    })}
  </div>
}

/** Titles in 100 seasons per number of rounds missed. `show` bars are known, `hot` is lit, `at[i]` is when a bar grows. */
const Bars: React.FC<{ at: (number | null)[]; hot: (fr: number) => number }> = ({ at, hot }) => {
  const fr = useCurrentFrame(), H = 480, lit = hot(fr)
  return <div style={{ position: 'absolute', top: 680, left: 74, width: W }}>
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', height: H + 110 }}>
      {d.titles.map((n, i) => {
        const a = at[i], p = a === null ? 0 : ease(fr, a, a + 14, 0, 1), on = lit === i
        return <div key={i} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ ...BC, fontSize: on ? 104 : 68, lineHeight: 1, color: a === null ? C.mut : on ? C.hot : C.fg, opacity: a === null ? 1 : p }}>{a === null ? '?' : Math.round(n * p)}</div>
          <div style={{ height: Math.max(6, (n / d.titles[0]) * H * p), borderRadius: '12px 12px 0 0', background: on ? C.hot : '#3A434F' }} />
        </div>
      })}
    </div>
    <div style={{ display: 'flex', gap: 16, borderTop: `3px solid ${C.line}`, paddingTop: 10 }}>
      {d.titles.map((_, i) => <div key={i} style={{ flex: 1, textAlign: 'center', ...BC, fontSize: 50, color: lit === i ? C.hot : C.mut }}>{i}</div>)}
    </div>
    <div style={{ ...BA, fontSize: 34, color: C.mut, textAlign: 'center' }}>rounds missed</div>
  </div>
}

/** Jett's gap to the leader, round by round, with his results under it. */
const Comeback: React.FC = () => {
  const fr = useCurrentFrame(), H = 380, last = 11
  const up = ease(fr, f(1.7), f(4.4), 4, last), X = (i: number) => 24 + (i / last) * (W - 48), Y = (v: number) => (-v / 125) * H
  const g = d.gap, i0 = Math.floor(up), pts = g.slice(0, i0 + 1).map((v, i) => `${X(i)},${Y(v)}`)
  if (i0 < last) pts.push(`${X(up)},${Y(g[i0] + (g[i0 + 1] - g[i0]) * (up - i0))}`)
  const now = g[Math.round(up)]
  return <div style={{ position: 'absolute', top: 620, left: 74, width: W }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}><div style={{ ...BC, fontSize: 170, lineHeight: 0.9, color: up < 5 ? C.bad : C.hot }}>−{-now}</div><div style={{ ...BA, fontSize: 40, color: C.mut }}>points to the lead<br />after round {Math.round(up) + 1}</div></div>
    <svg width={W} height={H + 20} style={{ marginTop: 26, overflow: 'visible' }}>
      <line x1={0} x2={W} y1={0} y2={0} stroke={C.mut} strokeWidth={3} strokeDasharray="10 10" />
      <text x={W} y={38} textAnchor="end" fill={C.mut} fontFamily="Barlow" fontWeight={600} fontSize={30}>Leader</text>
      <polyline points={pts.join(' ')} fill="none" stroke={up < 5 ? C.bad : C.hot} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(17, 1fr)', gap: 6, marginTop: 24 }}>
      {d.gain.map((p, i) => {
        const on = i < 5 || fr > f(1.7) + (i - 5) * 7, win = p === 25
        return <div key={i} style={{ height: 70, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', ...BC, fontSize: 44, background: !on ? C.card : i < 5 ? 'transparent' : win ? C.hot : '#3A434F', border: `2px solid ${i < 5 ? C.bad : on && win ? C.hot : C.line}`, color: i < 5 ? C.bad : win ? C.bg : C.fg }}>{!on ? '' : i < 5 ? '×' : win ? 1 : 2}</div>
      })}
    </div>
  </div>
}

const Hunter: React.FC = () => {
  const rows = [['Baltimore', 'Crashes in the heat', '3 rounds out', C.bad], ['E. Rutherford', 'Sits out', '', C.mut], ['Pittsburgh', 'Back early, crashes', '5 rounds out', C.bad]] as const
  const at = [0, f(0.35), f(0.8)], fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 700, left: 74, width: W }}>{rows.map(([v, t, s, c], i) => {
    const p = ease(fr, at[i], at[i] + 10, 0, 1)
    return <div key={v} style={{ opacity: p, transform: `translateX(${(1 - p) * 60}px)`, display: 'flex', alignItems: 'center', gap: 28, height: 180, marginBottom: 22, background: C.card, border: `2px solid ${C.line}`, borderLeft: `14px solid ${c}`, borderRadius: 22, padding: '0 32px', boxSizing: 'border-box' }}>
      <div style={{ flex: 1 }}><div style={{ ...BA, fontSize: 32, color: C.mut }}>Round {13 + i} · {v}</div><div style={{ ...BC, fontSize: 62, lineHeight: 1.05, color: C.fg }}>{t}</div></div>
      <div style={{ ...BC, fontSize: 46, lineHeight: 1, color: c, textAlign: 'right', width: 150 }}>{s}</div>
    </div>
  })}</div>
}

const Table: React.FC<{ rows: [string, string, typeof HONDA, number][] }> = ({ rows }) => <>{rows.map(([n, t, c, v], i) =>
  <Row key={n} pos={i + 1} name={n} sub={t} colors={c} value={v} diff={i ? v - rows[0][3] : undefined} y={720 + i * 175} />)}</>

const Final: React.FC = () => {
  const fr = useCurrentFrame(), p = ease(fr, f(2.4), f(3), 0, 1)
  const R = [['Jett Lawrence', 'Honda HRC', HONDA, 269, 294], ['Ken Roczen', 'PMG Suzuki', SUZUKI, 275, 293]] as const
  const j = p > 0.5
  return <>{R.map(([n, t, c, a, b], i) => {
    const y = i ? 175 * p : 175 * (1 - p), pos = i ? (j ? 2 : 1) : (j ? 1 : 2), v = a + (b - a) * p
    const other = R[1 - i][3] + (R[1 - i][4] - R[1 - i][3]) * p
    return <Row key={n} pos={pos} name={n} sub={t} colors={c} value={v} diff={pos === 2 ? v - other : undefined} y={760 + y} />
  })}</>
}

const LEAN3 = f(LINES.lean.dur * 0.68)
export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="How many can Jett miss?" sub="450 Supercross title" /><Calendar /></Scene>
  <Scene k="lean" until="snap"><Head text={'Jett’s titles in 100 seasons'} sub="Simulated, 2027 riders" /><Bars at={[0, 4, LEAN3 - 24, LEAN3, null, null, null]} hot={(fr) => (fr < LEAN3 ? 1 : 3)} /></Scene>
  <Scene k="snap" until="b1"><Head text="Miss five" color={C.bad} sub="Still possible" /><Bars at={[-99, -99, -99, -99, 0, 8, null]} hot={() => 5} /></Scene>
  <Scene k="b1" until="b2"><Head text="119 down" sub="Five rounds missed" /><Comeback /></Scene>
  <Scene k="b2" until="b3"><Head text="Five to go" sub="After round 12" /><Table rows={[['Hunter Lawrence', 'Honda HRC', HONDA, 258], ['Ken Roczen', 'PMG Suzuki', SUZUKI, 198], ['Jett Lawrence', 'Honda HRC', HONDA, 172]]} /></Scene>
  <Scene k="b3" until="b4"><Head text="Hunter rushes back" color={C.bad} sub="The leader" /><Hunter /></Scene>
  <Scene k="b4" until="pay"><Head text="Jett or Roczen" sub="Last round, Salt Lake City" /><Final /></Scene>
  <Scene k="pay" until="end"><Head text="Miss six: never" sub="Jett’s titles in 100 seasons" /><Bars at={[-99, -99, -99, -99, -99, -99, 0]} hot={() => 6} /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
