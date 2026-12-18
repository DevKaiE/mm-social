// Reel: last in his heat, first in the main. World 2027 pack, AMA ruleset, seed 1, round 6 Glendale, 450.
// Data: data/lcq-glendale-seed1.json from the story finder; every number is from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Row, Scene, Tween, f, useIn } from '../components'
import d from '../data/lcq-glendale-seed1.json'

type Rider = { name: string; nat: string; team: string; colors: { primary: string; secondary: string } }
const R = d.riders as Record<string, Rider>
const SUB = `AMA Supercross · 450 · Round ${d.round}, ${d.venue}`

/** Hunter's night, session by session; `upTo` = how many sessions are shown with their result. */
type Step = { s: string; r: string; c: string }
const NIGHT: Step[] = [
  { s: 'Heat 1', r: `Crash lap ${d.heat1.lapsCompleted} · ${d.heat1.position}th`, c: C.bad },
  { s: 'LCQ', r: `Won`, c: C.good },
  { s: 'Main event', r: `Won`, c: C.hot },
]
const Night: React.FC<{ upTo: number; top?: number }> = ({ upTo, top = 760 }) => <>{NIGHT.map((st, i) => {
  const p = useIn(6 + i * 6)
  const shown = i < upTo
  return <div key={st.s} style={{ position: 'absolute', left: 70, right: 160, top: top + i * 150, height: 120, opacity: p, background: C.card, border: `2px solid ${shown ? st.c : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', padding: '0 34px', justifyContent: 'space-between' }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 50, color: shown ? C.fg : C.mut }}>{st.s}</div>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 52, color: shown ? st.c : C.mut, textTransform: 'uppercase' }}>{shown ? st.r : '?'}</div>
  </div>
})}</>

const Big: React.FC<{ a: string; b: string; ca: string; cb: string }> = ({ a, b, ca, cb }) => {
  const p = useIn(), q = useIn(12)
  return <div style={{ position: 'absolute', top: 560, left: 70, right: 160, fontFamily: 'BC', fontWeight: 800, fontSize: 190, lineHeight: 0.95, textTransform: 'uppercase' }}>
    <div style={{ color: ca, opacity: p }}>{a}</div><div style={{ color: cb, opacity: q }}>{b}</div>
  </div>
}

/** The main-event gate: 22 picks; heat qualifiers pick first, Hunter gets pick 19. */
const Gate = () => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 640, left: 70, right: 160, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
    {Array.from({ length: d.main.field }, (_, i) => {
      const n = i + 1, on = fr > 6 + i * 2, me = n === d.main.gatePick
      return <div key={n} style={{ width: 128, height: 120, borderRadius: 16, background: me ? C.hot : C.card, border: `2px solid ${me ? C.hot : C.line}`, opacity: on ? 1 : 0.15, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 800, fontSize: 56, color: me ? C.bg : n < d.main.gatePick ? C.mut : C.line }}>{n}</div>
    })}
    <div style={{ width: '100%', marginTop: 20, fontFamily: 'Barlow', fontWeight: 600, fontSize: 40, color: C.mut }}>Picks 1-18: the heat qualifiers</div>
  </div>
}

const Podium = () => <>{d.main.podium.map((id, i) => {
  const p = useIn(i * 6)
  return <div key={id} style={{ position: 'absolute', left: 70, right: 160, top: 640 + i * 130, height: 110, opacity: p, background: C.card, border: `2px solid ${i === 0 ? C.hot : C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px' }}>
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: 60, color: i === 0 ? C.hot : C.mut, width: 50 }}>{i + 1}</div>
    <div style={{ width: 18, height: 70, borderRadius: 6, background: `linear-gradient(${R[id].colors.primary} 50%, ${R[id].colors.secondary} 50%)` }} />
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 48, color: C.fg }}>{R[id].name}</div>
  </div>
})}</>

const Table: React.FC<{ t: number }> = ({ t }) => {
  const B = d.standings.before as Record<string, number>, A = d.standings.after as Record<string, number>
  const pts = (id: string) => B[id] + (A[id] - B[id]) * t
  const row = (id: string, pos: number, other: string, y: number) =>
    <Row pos={pos} name={R[id].name} sub={`${R[id].team} · ${R[id].nat}`} colors={R[id].colors} value={pts(id)} diff={pts(id) - pts(other)} y={y} />
  return <>{row('r8', 1, 'r7', 1080)}{row('r7', 2, 'r8', 1250)}</>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Glendale Supercross" sub="AMA Supercross · 450" /><Big a="Heat: 20th" b="Main: 1st" ca={C.bad} cb={C.hot} /></Scene>
  <Scene k="lean" until="snap"><Head text="Crash on lap 1" color={C.bad} sub={SUB} /><Night upTo={1} /></Scene>
  <Scene k="snap" until="b1"><Head text="No main ticket" color={C.bad} sub="Heat 1 · only the top 9 go through" /><Night upTo={1} /></Scene>
  <Scene k="b1" until="b2"><Head text="Wins the LCQ" color={C.good} sub="Last chance qualifier" /><Night upTo={2} /></Scene>
  <Scene k="b2" until="b3"><Head text="Gate pick 19" color={C.warn} sub={`Main event · ${d.main.field} riders`} /><Gate /></Scene>
  <Scene k="b3" until="pay"><Head text="Main event" sub={`${d.venue} · 450`} /><Big a={`Start: P${d.main.startPosition}`} b={`Flag: P${d.main.position}`} ca={C.warn} cb={C.hot} /></Scene>
  <Scene k="pay" until="end"><Head text="Lead: +7" color={C.hot} sub={`450 points after round ${d.round}`} /><Podium /><Tween dur={f(2.5)}>{(t) => <Table t={t} />}</Tween></Scene>
  <Scene k="end" until="pc"><Head text="Nobody scripted it" sub={SUB} /><Night upTo={3} /></Scene>
  <Scene k="pc"><EndCard line="Every heat is a real race." /></Scene>
  <Captions endKey="pc" />
  <PcNotice />
</AbsoluteFill>
