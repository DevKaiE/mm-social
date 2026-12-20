// Reel: sponsor objectives (§10): 3 slots (3/2/1 targets), targets from reputation rank r (podiums 5-r, top tens 14-r), bonus 25% of base each, miss all = reputation -2 and no renewal.
import React from 'react'
import { AbsoluteFill, Audio, staticFile } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn, f } from '../components'

const Pip: React.FC<{ color: string; on: boolean }> = ({ color, on }) => <div style={{ width: 44, height: 44, borderRadius: 10, marginLeft: 14, background: on ? color : 'transparent', border: `4px solid ${on ? color : C.line}` }} />
const slots: [string, number][] = [['Title sponsor', 3], ['Co sponsor', 2], ['Minor sponsor', 1]]
const Slots: React.FC<{ states: ('idle' | 'hit' | 'miss')[][]; delay?: number }> = ({ states, delay = 0 }) => <>
  {slots.map(([label, n], i) => {
    const p = useIn(delay + i * 6)
    return <div key={label} style={{ position: 'absolute', left: 70, right: 160, top: 620 + i * 190, height: 150, borderRadius: 18, background: C.card, border: `2px solid ${C.line}`, opacity: p, display: 'flex', alignItems: 'center', padding: '0 36px' }}>
      <div style={{ flex: 1, fontFamily: 'BC', fontWeight: 800, fontSize: 56, color: C.fg, textTransform: 'uppercase' }}>{label}</div>
      {Array.from({ length: n }).map((_, k) => { const s = states[i]?.[k] ?? 'idle'; return <Pip key={k} on={s !== 'idle'} color={s === 'hit' ? C.good : s === 'miss' ? C.bad : C.mut} /> })}
    </div>
  })}
</>
const Ask: React.FC<{ rank: string; text: string; top: number; color: string; delay: number }> = ({ rank, text, top, color, delay }) => {
  const p = useIn(delay)
  return <div style={{ position: 'absolute', left: 70, right: 160, top, height: 200, borderRadius: 18, background: C.card, border: `2px solid ${color}`, opacity: p, padding: '28px 36px' }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 44, color: C.mut, textTransform: 'uppercase' }}>{rank}</div>
    <div style={{ fontFamily: 'Barlow', fontWeight: 700, fontSize: 64, color }}>{text}</div>
  </div>
}
const Tag: React.FC<{ text: string; top: number; color: string; delay: number }> = ({ text, top, color, delay }) => {
  const p = useIn(delay)
  return <div style={{ position: 'absolute', left: 70, right: 160, top, opacity: p, fontFamily: 'BC', fontWeight: 800, fontSize: 64, color, textTransform: 'uppercase' }}>{text}</div>
}
const none: ('idle' | 'hit' | 'miss')[][] = [[], [], []]
const miss: ('idle' | 'hit' | 'miss')[][] = [['miss', 'miss', 'miss'], ['miss', 'miss'], ['miss']]

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Six targets" color={C.warn} sub="Three sponsors" /><Slots states={none} /></Scene>
  <Scene k="lean" until="b1"><Head text="Your reputation sets them" sub="Rank among the teams" /><Slots states={none} /></Scene>
  <Scene k="b1" until="b2"><Head text="Higher rank, harder ask" sub="What they want" />
    <Ask rank="Top team" text="4 podiums" top={640} color={C.hot} delay={0} />
    <Ask rank="Weak team" text="6 top tens" top={880} color={C.mut} delay={f(1.6)} /></Scene>
  <Scene k="b2" until="snap"><Head text="See them before you sign" color={C.good} sub="Each hit pays a bonus" />
    <Slots states={[['hit', 'idle', 'idle'], ['idle', 'idle'], ['idle']]} /><Tag text="+ bonus per target" top={1220} color={C.good} delay={f(1.2)} /></Scene>
  <Scene k="snap" until="end"><Head text="Miss them all" color={C.bad} sub="The deal ends badly" />
    <Slots states={miss} /><Tag text="Reputation drops" top={1220} color={C.bad} delay={f(0.8)} /><Tag text="No renewal" top={1310} color={C.bad} delay={f(1.6)} /></Scene>
  <Scene k="end"><EndCard line="Sponsors expect results." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
  <PcNotice />
</AbsoluteFill>
