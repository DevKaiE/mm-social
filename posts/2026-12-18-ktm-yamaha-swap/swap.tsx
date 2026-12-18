// Reel: three 250 teams swap riders in one off-season. World 2027 pack, AMA ruleset, seed 4, pre-contracts.
// Data: data/swap-seed4.json from the story finder; every name and team is from the sim.
import React from 'react'
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Scene, useIn } from '../components'
import d from '../data/swap-seed4.json'

type Colors = { primary: string; secondary: string }
const R = d.riders as Record<string, { name: string; age: number; nat: string }>
const COL = d.colors as Record<string, Colors>
const KTM = 'Red Bull KTM Factory Racing', YAM = 'Monster Energy Yamaha Star Racing', PC = 'Monster Energy Pro Circuit Kawasaki'
const SHORT: Record<string, string> = { [KTM]: 'KTM', [YAM]: 'Yamaha', [PC]: 'Pro Circuit' }
const move = (id: string) => d.moves.find((m) => m.riderId === id)!
const DIF = 'r11', BEN = 'r12', GOR = 'r20', WOOD = 'r21', KIT = 'r42'

const Swatch: React.FC<{ c: Colors; h?: number }> = ({ c, h = 96 }) =>
  <div style={{ width: 22, height: h, borderRadius: 8, background: `linear-gradient(${c.primary} 50%, ${c.secondary} 50%)`, border: `2px solid ${C.line}` }} />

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

// Three teams in a triangle; one arrow per direction between two teams, drawn when its voice line starts.
const POS: Record<string, [number, number]> = { [KTM]: [435, 90], [YAM]: [170, 640], [PC]: [700, 640] }
const EDGES: { from: string; to: string; label: string; s: number; ox: number }[] = [
  { from: KTM, to: YAM, label: 'DiFrancesco+Bennick', s: 1, ox: 150 }, { from: YAM, to: KTM, label: 'Gordon', s: 1, ox: 0 },
  { from: PC, to: KTM, label: 'Kitchen', s: 1, ox: 0 }, { from: YAM, to: PC, label: 'Wood', s: 1, ox: 0 },
]
const Triangle: React.FC<{ top: number; shown: number }> = ({ top, shown }) => {
  const fr = useCurrentFrame()
  return <svg style={{ position: 'absolute', left: 70, top }} width={870} height={900} overflow="visible">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.hot} /></marker></defs>
    {EDGES.map((e, i) => {
      if (i >= shown) return null
      const [ax, ay] = POS[e.from], [bx, by] = POS[e.to], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy)
      const [x1, y1, x2, y2] = [ax + dx * 0.3, ay + dy * 0.3, bx - dx * 0.3, by - dy * 0.3]
      const cx = (x1 + x2) / 2 - (dy / L) * 110 * e.s, cy = (y1 + y2) / 2 + (dx / L) * 110 * e.s
      const on = i === shown - 1 ? Math.max(0, Math.min(1, fr / 12)) : 1
      return <g key={i}>
        <path d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`} fill="none" stroke={C.hot} strokeWidth={10} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - on)} markerEnd={on > 0.95 ? 'url(#ah)' : undefined} />
        <text x={(x1 + 2 * cx + x2) / 4 - (dy / L) * 150} y={(y1 + 2 * cy + y2) / 4 + (dx / L) * 130 * e.s + 14} opacity={on} textAnchor="middle" fill={C.fg} fontFamily="Barlow" fontWeight={600} fontSize={38} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{e.label}</text>
      </g>
    })}
    {Object.entries(POS).map(([t, [x, y]]) => <g key={t}>
      <rect x={x - 148} y={y - 50} width={296} height={100} rx={20} fill={C.card} stroke={C.line} strokeWidth={3} />
      <rect x={x - 128} y={y - 30} width={14} height={60} rx={5} fill={COL[t].primary} />
      <text x={x + 12} y={y + 17} textAnchor="middle" fill={C.fg} fontFamily="BC" fontWeight={800} fontSize={46}>{SHORT[t].toUpperCase()}</text>
    </g>)}
  </svg>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="3 teams, 5 riders" sub="AMA · 250 class" /><Triangle top={540} shown={0} /></Scene>
  <Scene k="lean" until="snap"><Head text="KTM loses two" sub="Pre-contracts · next year" /><Triangle top={540} shown={1} /></Scene>
  <Scene k="snap" until="b1"><Head text="Yamaha sends one back" color={C.warn} sub="Gordon, 19" /><Triangle top={540} shown={2} /></Scene>
  <Scene k="b1" until="b2"><Head text="Kitchen leaves" sub={`Age ${R[KIT].age}`} /><Triangle top={540} shown={3} /></Scene>
  <Scene k="b2" until="pay"><Head text="Pro Circuit refills" sub="From Yamaha" /><Triangle top={540} shown={4} /></Scene>
  <Scene k="pay" until="end"><Head text="Nobody planned it" color={C.hot} sub="Five riders · three teams" />
    {[DIF, BEN, GOR, KIT, WOOD].map((id, i) => <Transfer key={id} id={id} y={560 + i * 140} delay={i * 3} />)}</Scene>
  <Scene k="end"><EndCard line="Every team shops for next year." delay={10} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
