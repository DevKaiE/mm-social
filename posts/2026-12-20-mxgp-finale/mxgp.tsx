// Reel: MXGP title decided in the last round (world 2027 pack, FIM world ruleset, seed 4, 450). All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f } from '../components'
import season from '../data/mxgp-seed4.json'

type Rider = { name: string; age: number; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = season.riders as Record<string, Rider>
const P = season.points as Record<string, number[]>
const A = 'r7', B = 'r21' // Herlings, Febvre
const venue = (i: number) => season.venues[i].split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')
const gaps = P[A].map((v, i) => v - P[B][i])

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const pts = (id: string) => P[id][round] + (toRound !== undefined ? (P[id][toRound] - P[id][round]) * t : 0)
  const a = pts(A), b = pts(B), aFirst = a >= b
  const row = (id: string, first: boolean, diff: number) =>
    <Row pos={first ? 1 : 2} name={R[id].name} sub={`${R[id].team} · ${R[id].nat} · ${R[id].age}`} colors={R[id].colors} value={pts(id)} diff={diff} y={first ? top : top + 175} />
  return <>{row(A, aFirst, a - b)}{row(B, !aFirst, b - a)}</>
}
const Big: React.FC<{ text: React.ReactNode; label: string; top: number; color?: string }> = ({ text, label, top, color = C.fg }) =>
  <div style={{ position: 'absolute', top, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 260, lineHeight: 0.85, color }}>{text}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 54, color: C.fg, maxWidth: 480 }}>{label}</div>
  </div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="30 points clear" sub="MXGP · 450 · one round left" /><Table round={18} top={760} /></Scene>
  <Scene k="lean" until="snap"><Head text="68 back, once" sub="Herlings after Lommel" /><Tween from={13} to={18} dur={f(2.6)}>{(u) => <LineChart values={gaps} from={13} upTo={u} min={-80} max={80} top={640} zeroLabel="level on points" />}</Tween></Scene>
  <Scene k="snap" until="b1"><Head text="Febvre crashes" color={C.bad} sub={`Round 19 · ${venue(18)}`} /><Big text="OUT" label="misses the final round" top={760} color={C.bad} /><Big text="0" label="points at Payerne" top={1080} /></Scene>
  <Scene k="b1" until="b2"><Head text="31 needed" color={C.warn} sub="Herlings, final round" /><Table round={18} top={760} /></Scene>
  <Scene k="b2" until="b3"><Head text="Wet in Payerne" sub="Final round · Herlings starts 12th" /><Big text="P12" label="on the gate" top={760} color={C.warn} /></Scene>
  <Scene k="b3" until="close"><Head text="Champion by 4" color={C.hot} sub={`Round 20 · ${venue(19)}`} /><Tween dur={f(1.8)}>{(t) => <Table round={18} toRound={19} t={t} />}</Tween></Scene>
  <Scene k="close" until="end"><Head text="Nobody scripted it" sub="Whole season · gap in points" /><Tween from={0} to={19} dur={f(2)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-80} max={80} top={640} zeroLabel="level on points" color={() => C.hot} />}</Tween></Scene>
  <Scene k="end"><Head text="One simulated season" sub="MXGP · world 2027 pack" /><EndCard line="Could you hold the lead?" delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
