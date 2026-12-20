// Reel: two Kawasaki teammates, 250 title decided by 7 points. World 2027 pack, world ruleset, seed 4, season 7 (2033). All numbers from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/emx.json'

const H = d.H, B = d.B
const gaps = H.map((v, i) => v - B[i])
const R = d.riders as Record<string, { n: string; age: number; nat: string }>
const hermans = R['r152'], bauer = R['r113']

const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 820 }) => {
  const at = (a: number[]) => a[round] + (toRound !== undefined ? (a[toRound] - a[round]) * t : 0)
  const h = at(H), b = at(B), hFirst = h >= b
  const row = (name: string, sub: string, first: boolean, v: number, diff: number) =>
    <Row pos={first ? 1 : 2} name={name} sub={sub} colors={d.colors} value={v} diff={diff} y={first ? top : top + 175} />
  return <>{row(hermans.n, `Kawasaki Racing Team · ${hermans.nat} · ${hermans.age}`, hFirst, h, h - b)}{row(bauer.n, `Kawasaki Racing Team · ${bauer.nat} · ${bauer.age}`, !hFirst, b, b - h)}</>
}

const Card: React.FC<{ i: number; name: string; line1: string; line2: string; top: number; color: string }> = ({ i, name, line1, line2, top, color }) => {
  const p = useIn(i * 8)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, height: 250, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '28px 36px' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 700, fontSize: 56, color: C.fg }}>{name}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color, marginTop: 14 }}>{line1}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 44, color: C.mut, marginTop: 6 }}>{line2}</div>
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="One crash" color={C.bad} sub="250 title · Kawasaki teammates" /><Table round={20} /></Scene>
  <Scene k="lean" until="snap"><Head text="Led by 56" sub="After round 10 · Kegums" /><Table round={10} /></Scene>
  <Scene k="snap" until="b1"><Head text="Out for two rounds" color={C.bad} sub="Crash in qualifying · Teutschenthal" /><Tween from={0} to={1} dur={f(2.2)}>{(t) => <Table round={10} toRound={12} t={t} />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="Bauer takes over" sub="Gap in points, Hermans vs Bauer" /><Tween from={9} to={19} dur={f(2.2)}>{(u) => <LineChart values={gaps.slice(1)} from={9} upTo={u} min={-70} max={70} zeroLabel="level on points" />}</Tween></Scene>
  <Scene k="b2" until="b3"><Head text="Different roads" sub="Europe's junior series" /><Card i={0} name={hermans.n} line1="EMX125: 3rd" line2="EMX250: champion" top={700} color={C.good} /><Card i={1} name={bauer.n} line1="EMX250: best 2nd" line2="No title" top={990} color={C.warn} /></Scene>
  <Scene k="b3" until="close"><Head text="Won the last round" color={C.hot} sub="Final round · Payerne" /><Tween dur={f(2)}>{(t) => <Table round={19} toRound={20} t={t} />}</Tween></Scene>
  <Scene k="close" until="end"><Head text="20 rounds" sub="One crash" /><div style={{ position: 'absolute', top: 700, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 300, lineHeight: 0.85, color: C.hot }}><Count to={7} dur={18} /></div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 64, color: C.fg }}>points</div></div></Scene>
  <Scene k="end"><Head text="Nobody scripted this" sub="Free demo" /><EndCard line="One simulated season." delay={f(1.4)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
