// Reel: Anaheim 1 prediction, 100 simulated nights, world 2027 pack, AMA ruleset. Counts from src/data/anaheim.json.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, Count, EndCard, Fonts, Head, PcNotice, Scene, Tween, f } from '../components'
import d from '../data/anaheim.json'

const Wins: React.FC<{ rows: [string, number][]; n: number; hot?: number[] }> = ({ rows, n, hot = [0] }) => <div style={{ position: 'absolute', top: 700, left: 80, right: 140 }}>
  {rows.slice(0, n).map(([name, v], i) => <div key={name} style={{ marginBottom: 46 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Barlow', fontWeight: 600, fontSize: 52, color: C.fg, marginBottom: 12 }}>
      <div>{name}</div><div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 78, color: hot.includes(i) ? C.hot : C.mut }}><Count to={v} dur={20} /></div></div>
    <div style={{ height: 40, borderRadius: 20, background: C.card, border: `2px solid ${C.line}` }}><Tween dur={f(1)}>{(t) => <div style={{ height: '100%', width: `${v * 2 * t}%`, borderRadius: 20, background: hot.includes(i) ? C.hot : C.mut }} />}</Tween></div></div>)}
</div>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Anaheim 1, 100 times" sub="Wins per rider · world 2027 pack" /><Wins rows={d['450'] as [string, number][]} n={0} /></Scene>
  <Scene k="lean" until="snap"><Head text="450 main event" sub="Wins out of 100" /><Wins rows={d['450'] as [string, number][]} n={2} /></Scene>
  <Scene k="snap" until="b1"><Head text="Favourite loses 65" color={C.hot} sub="Jett wins 35 of 100" /><Wins rows={d['450'] as [string, number][]} n={2} /></Scene>
  <Scene k="b1" until="b2"><Head text="450 main event" sub="Wins out of 100" /><Wins rows={d['450'] as [string, number][]} n={4} hot={[0, 2]} /></Scene>
  <Scene k="b2" until="pay"><Head text="250 main event" sub="Wins out of 100" /><Wins rows={d['250'] as [string, number][]} n={3} hot={[0]} /></Scene>
  <Scene k="pay" until="end"><Head text="My call" color={C.hot} sub="Right about a third of the time" /><Wins rows={[d['450'][0], d['250'][0]] as [string, number][]} n={2} hot={[0, 1]} /></Scene>
  <Scene k="end"><Head text="Who wins Anaheim 1?" sub="Tell me below" /><EndCard line="Who are you picking?" delay={f(1.4)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
