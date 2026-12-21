// Reel: contract clause 'championships' (D-394): ask x (0.5 + 0.5 x share of rounds), parts and travel only for rounds raced, better riders refuse.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, LineChart, PcNotice, Row, Scene, Tween, f, useIn } from '../components'

const Card: React.FC<{ i: number; top: number; label: string; value: string; color?: string; sub?: string }> = ({ i, top, label, value, color = C.fg, sub }) => {
  const p = useIn(i * 6)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, height: 160, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px' }}>
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 48, color: C.fg }}>{label}</div>
      {sub && <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 32, color: C.mut }}>{sub}</div>}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 70, color }}>{value}</div>
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Half the rounds" sub="Half the salary?" /><Card i={0} top={700} label="Rider asks" sub="One championship only" value="Less" color={C.good} /><Card i={1} top={900} label="Good riders" value="Say no" color={C.bad} /></Scene>
  <Scene k="lean" until="snap"><Head text="Never under half" sub="Championship clause" /><Card i={0} top={700} label="Supercross only" sub="Fewer rounds raced" value="×0.5–1" color={C.warn} /><Card i={1} top={900} label="Asking salary" sub="Lowest it goes" value="50%" /></Scene>
  <Scene k="snap" until="b1"><Head text="Paid every round" color={C.hot} sub="Full season salary" /><Card i={0} top={700} label="Salary" sub="Whatever he races" value="Full" color={C.warn} /><Card i={1} top={900} label="Better riders" value="Refuse" color={C.bad} /></Scene>
  <Scene k="b1" until="b2"><Head text="Skipped rounds cost nothing" sub="Parts and travel" /><Card i={0} top={700} label="Parts" sub="Only rounds raced" value="Saved" color={C.good} /><Card i={1} top={900} label="Travel" sub="Only rounds raced" value="Saved" color={C.good} /></Scene>
  <Scene k="b2" until="b3"><Head text="Ambition costs you" sub="Offer score" /><Card i={0} top={700} label="Ambitious rider" value="High" color={C.warn} /><Card i={1} top={900} label="Your offer" value="Scores lower" color={C.bad} /></Scene>
  <Scene k="b3" until="close"><Head text="One seat, two riders" color={C.hot} sub="Same bike, different championships" /><Card i={0} top={700} label="Seat" sub="Supercross only" value="Rider A" /><Card i={1} top={900} label="Seat" sub="Outdoors only" value="Rider B" /></Scene>
  <Scene k="close" until="end"><Head text="Seat. Salary. Clauses." sub="A contract" /><Card i={0} top={700} label="Seat" value="450" /><Card i={1} top={900} label="Salary" value="Full" /><Card i={2} top={1100} label="Clause" value="Added" color={C.hot} /></Scene>
  <Scene k="end"><Head text="Make the offer" sub="Free demo" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
