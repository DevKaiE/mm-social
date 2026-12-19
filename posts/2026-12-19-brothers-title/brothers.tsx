// Reel: two brothers on one team fight for the AMA Supercross 450 title (world 2027 pack, seed 1). Data from the story finder.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/brothers-seed1.json'

type Rider = { name: string; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = d.riders as Record<string, Rider>
const P = d.points as Record<string, number[]>
const POD = d.podium as Record<string, boolean[]>
const W = d.wins as Record<string, number>
const [H, J] = [d.H, d.J]
const gaps = P[H].map((v, i) => v - P[J][i])

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const pts = (id: string) => P[id][round] + (toRound !== undefined ? (P[id][toRound] - P[id][round]) * t : 0)
  const a = pts(H), b = pts(J), hFirst = a >= b
  const row = (id: string, first: boolean, diff: number) =>
    <Row pos={first ? 1 : 2} name={R[id].name} sub={`${R[id].team} · ${R[id].nat}`} colors={R[id].colors} value={pts(id)} diff={diff} y={first ? top : top + 175} />
  return <>{row(H, hFirst, a - b)}{row(J, !hFirst, b - a)}</>
}

const Big: React.FC<{ a: string; b: string; ca: string; cb: string; top?: number }> = ({ a, b, ca, cb, top = 560 }) => {
  const p = useIn(), q = useIn(12)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, fontFamily: 'BC', fontWeight: 800, fontSize: 170, lineHeight: 0.95, textTransform: 'uppercase' }}>
    <div style={{ color: ca, opacity: p }}>{a}</div><div style={{ color: cb, opacity: q }}>{b}</div>
  </div>
}

/** 17 dots per brother: lit = podium, dim = missed. */
const Dots: React.FC = () => <>{[H, J].map((id, r) => {
  const p = useIn(r * 10)
  const miss = POD[id].filter((x) => !x).length
  return <div key={id} style={{ position: 'absolute', left: 70, right: 160, top: 700 + r * 330, opacity: p }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 52, color: C.fg, marginBottom: 20 }}>{R[id].name} · missed the podium <span style={{ color: C.bad }}>{miss}×</span></div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {POD[id].map((on, i) => <div key={i} style={{ width: 46, height: 46, borderRadius: 12, background: on ? C.hot : 'transparent', border: `3px solid ${on ? C.hot : C.bad}` }} />)}
    </div>
  </div>
})}</>

const Gap = ({ upTo, top = 640 }: { upTo: number; top?: number }) =>
  <Tween from={0} to={upTo} dur={f(2.2)}>{(u) => <LineChart values={gaps} from={0} upTo={u} min={-30} max={30} top={top} zeroLabel="level on points" color={() => C.hot} />}</Tween>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="One title" sub="AMA Supercross · 450 · Honda HRC" /><Big a="Brother" b="vs brother" ca={C.fg} cb={C.hot} /><Table round={0} top={1060} /></Scene>
  <Scene k="lean" until="snap"><Head text="Lead changes: 7" sub="Points gap, Hunter vs Jett · 17 rounds" /><Gap upTo={16} /></Scene>
  <Scene k="snap" until="b1"><Head text="Wins" color={C.warn} sub="Round wins over the season" /><Big a={`Jett ${W[J]}`} b={`Hunter ${W[H]}`} ca={C.fg} cb={C.mut} /></Scene>
  <Scene k="b1" until="b2"><Head text="Consistency" color={C.bad} sub="17 rounds · lit = podium" /><Dots /></Scene>
  <Scene k="b2" until="pay"><Head text="2 points. 1 round." color={C.warn} sub="Final round · Salt Lake City" /><Table round={15} /></Scene>
  <Scene k="pay" until="end"><Head text="Champion by 6" color={C.hot} sub="Round 17 · Salt Lake City" /><Tween dur={f(1.8)}>{(t) => <Table round={15} toRound={16} t={t} />}</Tween></Scene>
  <Scene k="end" until="pc"><Head text="Same bike" sub="Whole season · points gap" /><Gap upTo={16} top={640} /></Scene>
  <Scene k="pc"><EndCard line="Plays best on PC." /></Scene>
  <Captions endKey="pc" />
  <PcNotice />
</AbsoluteFill>
