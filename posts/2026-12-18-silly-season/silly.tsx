// Reel: silly season pre-contracts (design §5.6, D-386). Illustrative card, no invented stats.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'

const Chip: React.FC<{ text: string; color: string; y: number; delay?: number }> = ({ text, color, y, delay = 0 }) => {
  const p = useIn(delay)
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 110, borderRadius: 20, background: C.card, border: `2px solid ${color}`, display: 'flex', alignItems: 'center', padding: '0 36px', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, fontFamily: 'BC', fontWeight: 800, fontSize: 64, color, textTransform: 'uppercase' }}>{text}</div>
}
const Card: React.FC<{ sub: string; chips: [string, string][] }> = ({ sub, chips }) => <>
  <div style={{ position: 'absolute', left: 70, right: 160, top: 720, height: 190, borderRadius: 22, background: C.card, border: `2px solid ${C.hot}`, padding: '28px 40px' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 60, color: C.fg }}>Your best rider</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 40, color: C.mut }}>{sub}</div>
  </div>
  {chips.map(([t, c], i) => <Chip key={t} text={t} color={c} y={950 + i * 140} delay={i * 8} />)}
</>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Last year of his deal" sub="Silly season" /><Card sub="Contract ends this season" chips={[]} /></Scene>
  <Scene k="lean" until="snap"><Head text="Rivals can offer" sub="From mid-season" /><Card sub="Contract ends this season" chips={[['Rival offer', C.warn], ['Rival offer', C.warn], ['Rival offer', C.warn]]} /></Scene>
  <Scene k="snap" until="b1"><Head text="No poaching. You answer." color={C.bad} sub="Nobody is bought out" /><Card sub="Contract ends this season" chips={[['Rival offer', C.warn], ['Rival offer', C.warn], ['Rival offer', C.warn]]} /></Scene>
  <Scene k="b1" until="b2"><Head text="Best offer wins" sub="Yours included" /><Card sub="Contract ends this season" chips={[['Best offer', C.good], ['Other offers lost', C.mut]]} /></Scene>
  <Scene k="b2" until="b3"><Head text="One chance to match" color={C.hot} sub="Before the next round" /><Card sub="Contract ends this season" chips={[['Best offer', C.good], ['Your match', C.hot]]} /></Scene>
  <Scene k="b3" until="end"><Head text="Not only money" sub="What he weighs" /><Card sub="Contract ends this season" chips={[['Morale', C.warn], ['His seat', C.warn], ['Bond with your team', C.good]]} /></Scene>
  <Scene k="end"><EndCard line="A negotiation all season." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
  <PcNotice />
</AbsoluteFill>
