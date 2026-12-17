// Example reel: a title fight from a fixed seed (world ruleset, seed 7, 450). Data: data/title-race-seed7.json from
// scripts/seedfinder.test.ts. Copy this file for a new reel; keep every number from the sim, never invented.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, Row, Scene, Tween, f } from '../components'
import season from '../data/title-race-seed7.json'

type Rider = { name: string; age: number; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = season.riders as Record<string, Rider>
const P = season.points as Record<string, number[]>
const A = 'r27', B = 'r12' // Růžička, Vermeulen
const venue = (i: number) => season.venues[i].split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const gaps = P[A].map((v, i) => v - P[B][i])

/** Two rows that change places when the points cross; points ease from `round` to `toRound` with t. */
const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const pts = (id: string) => P[id][round] + (toRound !== undefined ? (P[id][toRound] - P[id][round]) * t : 0)
  const a = pts(A), b = pts(B), aFirst = a >= b
  const row = (id: string, first: boolean, diff: number) =>
    <Row pos={first ? 1 : 2} name={R[id].name} sub={`${R[id].team} · ${R[id].nat} · ${R[id].age}`} colors={R[id].colors} value={pts(id)} diff={diff} y={first ? top : top + 175} />
  return <>{row(A, aFirst, a - b)}{row(B, !aFirst, b - a)}</>
}

const Hook = () => {
  const fr = useCurrentFrame()
  return <>
    <div style={{ position: 'absolute', top: 300, left: 70, fontFamily: 'BC', fontWeight: 800, color: C.hot, fontSize: 300, lineHeight: 0.85 }}>+<Count to={gaps[12]} dur={20} /></div>
    <div style={{ position: 'absolute', top: 560, left: 80, fontFamily: 'BC', fontWeight: 800, fontSize: 100, color: C.fg, textTransform: 'uppercase' }}>points clear</div>
    <div style={{ position: 'absolute', top: 690, left: 80, display: 'flex', gap: 18 }}>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ width: 90, height: 24, borderRadius: 12, background: fr > 30 + i * 4 ? C.warn : C.line }} />)}
      <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.warn, marginLeft: 12, marginTop: -12 }}>6 rounds left</div>
    </div>
    <Table round={12} top={880} />
  </>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Hook /></Scene>
  <Scene k="lean" until="snap"><Head text="His title to lose" sub={`After round 13 · ${venue(12)}`} /><Table round={12} /></Scene>
  <Scene k="snap" until="b1"><Head text="3 rounds later" color={C.bad} sub="Gap in points, Růžička vs Vermeulen" /><Tween from={12} to={15} dur={f(1.8)}>{(u) => <LineChart values={gaps} from={12} upTo={u} min={-40} max={80} zeroLabel="level on points" />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="New leader" sub={`Round 16 · ${venue(15)}`} /><Tween dur={f(1.6)}>{(t) => <Table round={14} toRound={15} t={t} />}</Tween></Scene>
  <Scene k="b2" until="pay"><Head text="4 points. 1 race." color={C.warn} sub={`Final round · ${venue(18)}`} /><Table round={17} /></Scene>
  <Scene k="pay" until="end"><Head text="Champion by 9" color={C.hot} sub={`Round 19 · ${venue(18)}`} /><Tween dur={f(1.8)}>{(t) => <Table round={17} toRound={18} t={t} />}</Tween></Scene>
  <Scene k="end">
    <Head text="Nobody scripted this" sub="The whole season · gap in points" />
    <Tween from={0} to={18} dur={f(2)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-40} max={80} top={640} zeroLabel="level on points" color={() => C.hot} />}</Tween>
    <EndCard line="One simulated season." delay={f(2.2)} />
  </Scene>
  <Captions endKey="end" />
</AbsoluteFill>
