// Reel: a junior outgrows the class (design §4.4 move-up drive, D-406). Illustrative rider card, no invented stats.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, Scene, useIn, f } from '../components'

const Chip: React.FC<{ text: string; color: string; y: number; delay?: number }> = ({ text, color, y, delay = 0 }) => {
  const p = useIn(delay)
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 120, borderRadius: 20, background: C.card, border: `2px solid ${color}`, display: 'flex', alignItems: 'center', padding: '0 36px', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, fontFamily: 'BC', fontWeight: 800, fontSize: 70, color, textTransform: 'uppercase' }}>{text}</div>
}
const Card: React.FC<{ chips: [string, string][] }> = ({ chips }) => <>
  <div style={{ position: 'absolute', left: 70, right: 160, top: 740, height: 190, borderRadius: 22, background: C.card, border: `2px solid ${C.hot}`, padding: '28px 40px' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 60, color: C.fg }}>Your junior champion</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 40, color: C.mut }}>Junior class · contract runs on</div>
  </div>
  {chips.map(([t, c], i) => <Chip key={t} text={t} color={c} y={970 + i * 150} delay={i * 8} />)}
</>

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Outgrown your team" sub="Rider ambition" /><Card chips={[]} /></Scene>
  <Scene k="lean" until="snap"><Head text="Signed cheap, long deal" sub="Last season" /><Card chips={[['Title winner', C.good]]} /></Scene>
  <Scene k="snap" until="b1"><Head text="Now he wants out" color={C.bad} sub="Wants the class above" /><Card chips={[['Title winner', C.good], ['Ready to move up', C.warn]]} /></Scene>
  <Scene k="b1" until="b2"><Head text="Same class again?" sub="Your offer" /><Card chips={[['Asks for more', C.warn], ['Or refuses', C.bad]]} /></Scene>
  <Scene k="b2" until="pay"><Head text="Force him to stay" color={C.warn} sub="Your other option" /><Card chips={[['Morale drops', C.bad]]} /></Scene>
  <Scene k="pay" until="end"><Head text="Open the seat above" color={C.hot} sub="Third option" /><Card chips={[['New seat, bigger class', C.good]]} /></Scene>
  <Scene k="end"><EndCard line="Every rider has a drive." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
</AbsoluteFill>
