// Reel: a champion's signature sets off a chain of moves. World 2027 pack, AMA ruleset, seed 3, 450 pre-contracts.
// Data: data/market-seed3.json from the story finder; every name, team and number is from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, Scene, f, useIn } from '../components'
import d from '../data/market-seed3.json'

type Colors = { primary: string; secondary: string }
const R = d.riders as Record<string, { name: string; age: number; nat: string }>
const COL = d.colors as Record<string, Colors>
const SHORT: Record<string, string> = {
  'Honda HRC Progressive': 'Honda', 'AWM Fulfillment PMG Suzuki': 'Suzuki', 'Monster Energy Yamaha Star Racing': 'Yamaha',
  'Rocky Mountain ATV/MC Team Tedder Husqvarna': 'Husqvarna', 'Troy Lee Designs Red Bull Ducati Factory Racing': 'Ducati',
}
const move = (id: string) => d.moves.find((m) => m.riderId === id)!
const JETT = 'r7', DAVIES = 'r15'
const CHAIN = ['r22', 'r26', 'r35', 'r29'] // Deegan, Webb, Anderson, Savatgy: in the order the voice names them

const Swatch: React.FC<{ c: Colors; h?: number }> = ({ c, h = 96 }) =>
  <div style={{ width: 22, height: h, borderRadius: 8, background: `linear-gradient(${c.primary} 50%, ${c.secondary} 50%)`, border: `2px solid ${C.line}` }} />

const Rider: React.FC<{ id: string; sub: string; y: number; team: string }> = ({ id, sub, y, team }) => {
  const p = useIn(4)
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: 170, opacity: p, background: C.card, border: `2px solid ${C.hot}`, borderRadius: 22, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px' }}>
    <Swatch c={COL[team]} h={110} />
    <div><div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: 58, color: C.fg }}>{R[id].name}</div>
      <div style={{ fontFamily: 'Barlow', fontWeight: 500, fontSize: 34, color: C.mut }}>{sub}</div></div>
  </div>
}

/** One transfer: rider, old team crossed out, arrow, new team; slides in after `delay` frames. */
const Transfer: React.FC<{ id: string; y: number; delay?: number; big?: boolean }> = ({ id, y, delay = 0, big }) => {
  const m = move(id), p = useIn(delay), h = big ? 230 : 122
  const team = (t: string, old: boolean) => <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <Swatch c={COL[t]} h={big ? 70 : 50} />
    <div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: big ? 64 : 42, color: old ? C.mut : C.fg, textTransform: 'uppercase', textDecoration: old ? 'line-through' : 'none' }}>{SHORT[t]}</div>
  </div>
  return <div style={{ position: 'absolute', left: 70, right: 160, top: y, height: h, opacity: p, transform: `translateX(${(1 - p) * 80}px)`, background: C.card, border: `2px solid ${big ? C.hot : C.line}`, borderRadius: 22, padding: '0 34px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: big ? 18 : 6 }}>
    <div style={{ fontFamily: 'Barlow', fontWeight: 600, fontSize: big ? 52 : 36, color: C.fg }}>{R[id].name}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>{team(m.fromTeam, true)}<div style={{ fontFamily: 'BC', fontWeight: 800, fontSize: big ? 64 : 48, color: C.hot }}>→</div>{team(m.team, false)}</div>
  </div>
}

/** 17 pips, one per Supercross round; each lights orange when he leads after it. */
const Rounds: React.FC<{ top: number }> = ({ top }) => {
  const fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top, left: 70, right: 160, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
    {d.jettRanks.map((r, i) => <div key={i} style={{ width: 130, height: 90, borderRadius: 14, background: fr > 4 + i * 3 && r === 1 ? C.hot : C.card, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'BC', fontWeight: 800, fontSize: 44, color: fr > 4 + i * 3 ? C.bg : C.mut }}>R{i + 1}</div>)}
  </div>
}

/** The circle: Yamaha -> Husqvarna -> Suzuki -> Ducati -> Yamaha, an arrow per rider, lit in voice order. */
const NODES = ['Monster Energy Yamaha Star Racing', 'Rocky Mountain ATV/MC Team Tedder Husqvarna', 'AWM Fulfillment PMG Suzuki', 'Troy Lee Designs Red Bull Ducati Factory Racing']
const CX = 435, CY = 450, RX = 285, RY = 340
const pos = (i: number) => { const a = -Math.PI / 2 + (i * Math.PI) / 2; return [CX + RX * Math.cos(a), CY + RY * Math.sin(a)] }
const Circle: React.FC<{ top: number; lit: number[] }> = ({ top, lit }) => {
  const fr = useCurrentFrame()
  return <svg style={{ position: 'absolute', left: 70, top }} width={870} height={960}>
    <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.hot} /></marker></defs>
    {CHAIN.map((id, i) => {
      const m = move(id), a = NODES.indexOf(m.fromTeam), b = NODES.indexOf(m.team)
      const [ax, ay] = pos(a), [bx, by] = pos(b), cut = (x: number, y: number, ox: number, oy: number) => [x + (ox - x) * 0.22, y + (oy - y) * 0.22]
      const [x1, y1] = cut(ax, ay, bx, by), [x2, y2] = cut(bx, by, ax, ay), on = Math.max(0, Math.min(1, (fr - lit[i]) / 12))
      const mx = (x1 + x2) / 2 + (CX - (x1 + x2) / 2) * -0.35, my = (y1 + y2) / 2 + (CY - (y1 + y2) / 2) * -0.35
      const len = 600
      return <g key={id}>
        <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={C.line} strokeWidth={8} />
        <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={C.hot} strokeWidth={10} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - on)} markerEnd={on > 0.95 ? 'url(#ah)' : undefined} />
        <text x={mx} y={my + 14} opacity={on} textAnchor="middle" fill={C.fg} fontFamily="Barlow" fontWeight={600} fontSize={40} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{R[id].name.split(' ').at(-1)}</text>
      </g>
    })}
    {NODES.map((t, i) => { const [x, y] = pos(i); return <g key={t}>
      <rect x={x - 148} y={y - 50} width={296} height={100} rx={20} fill={C.card} stroke={C.line} strokeWidth={3} />
      <rect x={x - 128} y={y - 30} width={14} height={60} rx={5} fill={COL[t].primary} />
      <text x={x + 12} y={y + 17} textAnchor="middle" fill={C.fg} fontFamily="BC" fontWeight={800} fontSize={46}>{SHORT[t].toUpperCase()}</text>
    </g> })}
  </svg>
}

// Frame offsets (inside the b2 scene) where the voice names each rider: spread over the line after "the seats kept moving".
const LIT = [f(1.9), f(3.3), f(4.6), f(5.8)]

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Win it. Lose him." sub="AMA Supercross · 450" /><Rider id={JETT} team={move(JETT).fromTeam} sub={`Supercross champion · ${R[JETT].nat} · ${R[JETT].age}`} y={800} /></Scene>
  <Scene k="lean" until="snap"><Head text={`Led all ${d.sxRounds} rounds`} sub={`${R[JETT].name} · Honda`} /><Rounds top={760} /></Scene>
  <Scene k="snap" until="b1"><Head text="Signed for next year" color={C.warn} sub="Pre-contract" /><Transfer id={JETT} y={820} big /></Scene>
  <Scene k="b1" until="b2"><Head text="Honda's answer" sub={`250 class · age ${R[DAVIES].age}`} /><Transfer id={DAVIES} y={820} big /></Scene>
  <Scene k="b2" until="pay"><Head text="The seats move" sub="450 · next year" /><Circle top={560} lit={LIT} /></Scene>
  <Scene k="pay" until="end"><Head text="6 riders, 5 teams" color={C.hot} sub="One off-season" />
    {[JETT, DAVIES, ...CHAIN].map((id, i) => <Transfer key={id} id={id} y={560 + i * 132} delay={i * 3} />)}</Scene>
  <Scene k="end"><EndCard line="Every team shops for next year." delay={f(0.3)} /></Scene>
  <Captions endKey="end" />
</AbsoluteFill>
