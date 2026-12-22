// Reel: world 2027 pack, AMA seed 15, 450 SX title, Jett Lawrence vs Hunter Lawrence vs Haiden Deegan. Numbers from the sim (storyfinder).
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Row, Scene, Tween, f } from '../components'
import d from '../data/three.json'

const S = [{ p: d.J as (number | null)[], r: d.rJ }, { p: d.H as (number | null)[], r: d.rH }, { p: d.D as (number | null)[], r: d.rD }]

// Standings of the three at a round (index, 0-based), points tweened to toRound by t.
const Table: React.FC<{ round: number; toRound?: number; t?: number; top?: number }> = ({ round, toRound, t = 0, top = 760 }) => {
  const at = (a: (number | null)[]) => (a[round] ?? 0) + (toRound !== undefined ? ((a[toRound] ?? 0) - (a[round] ?? 0)) * t : 0)
  const rows = S.map((s) => ({ ...s, v: at(s.p) })).sort((a, b) => b.v - a.v)
  return <>{rows.map((s, i) => <Row key={s.r.name} pos={i + 1} name={s.r.name} sub={`${s.r.team} · ${s.r.nat} · ${s.r.age}`} colors={s.r.colors} value={Math.round(s.v)} diff={Math.round(s.v - rows[0].v)} y={top + i * 175} />)}</>
}

const Big: React.FC<{ n: number; label: string }> = ({ n, label }) => <div style={{ position: 'absolute', top: 700, left: 80, display: 'flex', alignItems: 'baseline', gap: 28 }}><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 300, lineHeight: 0.85, color: C.hot }}><Count to={n} dur={18} /></div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 64, color: C.fg }}>{label}</div></div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts />
  <Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Three riders, one title" color={C.hot} sub="450 supercross" /><Table round={11} /></Scene>
  <Scene k="lean" until="snap"><Head text="10 points apart" sub="After 12 of 17 rounds" /><Table round={11} /></Scene>
  <Scene k="snap" until="b1"><Head text="Jett scores nothing" color={C.hot} sub="Two rounds in a row" /><Tween dur={f(3)}>{(t) => <Table round={13} toRound={15} t={t} />}</Tween></Scene>
  <Scene k="b1" until="b2"><Head text="Deegan takes the lead" sub="After round 15" /><Table round={14} /></Scene>
  <Scene k="b2" until="b3"><Head text="8 lead changes" sub="In one season" /><Big n={8} label="lead changes" /></Scene>
  <Scene k="b3" until="close"><Head text="Champion by 34" color={C.hot} sub="Haiden Deegan" /><Table round={16} /></Scene>
  <Scene k="close" until="end"><Head text="One bad night" sub="Two, in fact" /><Big n={34} label="points" /></Scene>
  <Scene k="end"><Head text="Run your own season" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
