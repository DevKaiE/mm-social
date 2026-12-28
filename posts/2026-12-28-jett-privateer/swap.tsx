// Reel: Jett Lawrence and privateer Kevin Moranz swap seats (world 2027 pack, AMA rules, seeds 1-100, each season played
// with the real seats and with the swap). data/swap.json comes straight from those 200 seasons; the final is seed 1.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { C, Captions, EndCard, Fonts, Head, PcNotice, Row, Scene, f, useIn } from '../components'
import d from '../data/swap.json'

const BC = { fontFamily: 'BC', fontWeight: 800 } as const
const BA = { fontFamily: 'Barlow', fontWeight: 600 } as const
const W = 850, CARD_W = 410

/** One seat: team colours, the bike, and an empty slot the rider card lands in. */
const Seat: React.FC<{ x: number; team: string; kind: string; colors: string[] }> = ({ x, team, kind, colors }) =>
  <div style={{ position: 'absolute', left: x, top: 0, width: CARD_W, height: 560, background: C.card, border: `2px solid ${C.line}`, borderRadius: 26, overflow: 'hidden' }}>
    <div style={{ height: 26, background: `linear-gradient(90deg, ${colors[0]} 65%, ${colors[1]} 65%)` }} />
    <div style={{ padding: '30px 34px' }}>
      <div style={{ ...BA, fontSize: 34, color: C.mut }}>{kind}</div>
      <div style={{ ...BC, fontSize: 70, lineHeight: 1, whiteSpace: 'nowrap', color: C.fg }}>{team}</div>
    </div>
    <div style={{ position: 'absolute', left: 24, right: 24, bottom: 24, height: 270, borderRadius: 20, border: `3px dashed ${C.line}` }} />
  </div>

const RiderCard: React.FC<{ first: string; last: string; x: number; y: number; hot?: boolean }> = ({ first, last, x, y, hot }) =>
  <div style={{ position: 'absolute', left: x + 24, top: y, width: CARD_W - 48, height: 270, borderRadius: 20, background: hot ? C.hot : '#2B323C', color: hot ? C.bg : C.fg, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 30px', boxSizing: 'border-box', boxShadow: '0 14px 40px rgba(0,0,0,.45)' }}>
    <div style={{ ...BA, fontSize: 40 }}>{first}</div>
    <div style={{ ...BC, fontSize: 82, lineHeight: 0.95 }}>{last}</div>
  </div>

/** The two seats; the riders trade places from frame `at`. */
const Swap: React.FC<{ at: number }> = ({ at }) => {
  const t = interpolate(useCurrentFrame(), [at, at + 26], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
  const far = W - CARD_W, arc = Math.sin(t * Math.PI) * 170
  return <div style={{ position: 'absolute', left: 74, top: 700, width: W }}>
    <Seat x={0} team="Honda HRC" kind="Factory" colors={d.honda.colors} />
    <Seat x={far} team="Moranz’s KTM" kind="Privateer" colors={d.ktm.colors} />
    <RiderCard first="Kevin" last="Moranz" x={far * (1 - t)} y={266 + arc} />
    <RiderCard first="Jett" last="Lawrence" x={far * t} y={266 - arc} hot />
  </div>
}

/** One dot per season, lit where Jett is champion. `was` keeps the outline of the titles he had before. */
const Titles: React.FC<{ n: number; was?: number; label: string }> = ({ n, was = 0, label }) => {
  const fr = useCurrentFrame()
  const lit = was ? Math.round(interpolate(fr, [f(0.9), f(2.1)], [was, n], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })) : Math.min(n, Math.round(fr * 1.3))
  return <div style={{ position: 'absolute', top: 640, left: 74, width: W }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginBottom: 34 }}>
      <div style={{ ...BC, fontSize: 210, lineHeight: 0.85, color: C.hot, minWidth: 180 }}>{lit}</div>
      <div style={{ ...BA, fontSize: 46, lineHeight: 1.15, color: C.fg }}>titles in 100 seasons<br /><span style={{ color: C.mut }}>{label}</span></div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, 1fr)', gap: 13 }}>
      {Array.from({ length: d.seasons }, (_, i) => <div key={i} style={{ height: 44, borderRadius: 22, background: i < lit ? C.hot : 'transparent', border: `3px solid ${i < lit ? C.hot : i < was ? C.bad : C.line}` }} />)}
    </div>
  </div>
}

const Bikes: React.FC<{ breakAt: number }> = ({ breakAt }) => {
  const p = useIn(4), q = useIn(breakAt), fr = useCurrentFrame()
  return <div style={{ position: 'absolute', top: 580, left: 74, width: W }}>
    <div style={{ display: 'flex', gap: 40, ...BA, fontSize: 34, color: C.mut, marginBottom: 22 }}><span><b style={{ color: C.fg }}>■</b> Honda HRC</span><span><b style={{ color: C.hot }}>■</b> Moranz’s KTM</span></div>
    {['Engine', 'Chassis', 'Suspension', 'Reliability'].map((n, i) => <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 22 }}>
      <div style={{ ...BA, fontSize: 38, color: C.fg, width: 210 }}>{n}</div>
      <div style={{ flex: 1 }}>{[[d.honda.bike[i], C.fg], [d.ktm.bike[i], C.hot]].map(([v, c]) => <div key={String(c)} style={{ display: 'flex', alignItems: 'center', gap: 16, height: 42 }}>
        <div style={{ height: 24, borderRadius: 6, width: `${Number(v) * 0.85 * p}%`, background: String(c) }} /><div style={{ ...BC, fontSize: 40, color: String(c) }}>{v}</div></div>)}</div>
    </div>)}
    <div style={{ opacity: q, transform: `translateY(${(1 - q) * 30}px)`, marginTop: 18, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '20px 32px', display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ ...BA, fontSize: 38, lineHeight: 1.15, color: C.fg, flex: 1 }}>Main event breakdowns<br /><span style={{ color: C.mut, fontSize: 32 }}>Jett, 100 seasons</span></div>
      <div style={{ ...BC, fontSize: 110, lineHeight: 1, color: C.fg }}>{d.breakdowns.honda}</div>
      <div style={{ ...BC, fontSize: 110, lineHeight: 1, color: C.hot, minWidth: 150, textAlign: 'right' }}>{Math.round(interpolate(fr, [breakAt + 8, breakAt + 38], [d.breakdowns.honda, d.breakdowns.ktm], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))}</div>
    </div>
  </div>
}

const Moranz: React.FC<{ rankAt: number }> = ({ rankAt }) => {
  const p = useIn(6), q = useIn(rankAt), m = d.moranz
  return <div style={{ position: 'absolute', top: 700, left: 74, width: W }}>
    <div style={{ ...BA, fontSize: 40, color: C.mut, marginBottom: 18 }}>Supercross mains per season</div>
    {([['Own KTM', m.mainsPerSeason.ktm, C.mut], ['Jett’s Honda', m.mainsPerSeason.honda, C.hot]] as const).map(([n, v, c]) => <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 104 }}>
      <div style={{ ...BA, fontSize: 40, color: C.fg, width: 240 }}>{n}</div>
      <div style={{ height: 66, borderRadius: 12, width: (v / m.mainsPerSeason.honda) * 460 * p, background: c }} /><div style={{ ...BC, fontSize: 72, color: C.fg }}>{Math.round(v)}</div>
    </div>)}
    <div style={{ opacity: q, transform: `translateY(${(1 - q) * 30}px)`, marginTop: 46, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '22px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ ...BA, fontSize: 42, lineHeight: 1.2, color: C.fg }}>Best championship finish<br /><span style={{ color: C.mut, fontSize: 34 }}>on the Honda, 100 seasons</span></div>
      <div style={{ ...BC, fontSize: 130, lineHeight: 1, color: C.bad }}>P{m.bestRank.honda}</div>
    </div>
  </div>
}

const Choice: React.FC = () => {
  const a = useIn(4), b = useIn(14)
  return <>{([['The rider', 'Jett on a privateer KTM', d.titles.ktm, a, C.hot], ['The bike', 'Moranz on a factory Honda', 0, b, C.fg]] as const).map(([h, s, n, p, c], i) =>
    <div key={h} style={{ position: 'absolute', left: 74, width: W, top: 720 + i * 310, height: 270, opacity: p, transform: `translateX(${(1 - p) * (i ? 60 : -60)}px)`, background: C.card, border: `3px solid ${c}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px', boxSizing: 'border-box' }}>
      <div><div style={{ ...BC, fontSize: 104, lineHeight: 1, color: c, textTransform: 'uppercase' }}>{h}</div><div style={{ ...BA, fontSize: 36, color: C.mut, marginTop: 8 }}>{s}</div></div>
      <div style={{ textAlign: 'center' }}><div style={{ ...BC, fontSize: 130, lineHeight: 0.9, color: C.fg }}>{n}</div><div style={{ ...BA, fontSize: 32, color: C.mut }}>titles</div></div>
    </div>)}</>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Jett loses his Honda" sub="100 simulated seasons" /><Swap at={f(0.9)} /></Scene>
  <Scene k="lean" until="snap"><Head text="On the Honda" sub="450 Supercross title" /><Titles n={d.titles.honda} label="Jett on Honda HRC" /></Scene>
  <Scene k="snap" until="b1"><Head text="On the KTM" color={C.bad} sub="450 Supercross title" /><Titles n={d.titles.ktm} was={d.titles.honda} label="Jett on Moranz’s KTM" /></Scene>
  <Scene k="b1" until="b2"><Head text="Slower. And it breaks." sub="Season start" /><Bikes breakAt={f(1.9)} /></Scene>
  <Scene k="b2" until="b3"><Head text="Champion by 6" color={C.hot} sub="On the privateer KTM" />{d.final.map((r, i) => <Row key={r.name} pos={i + 1} name={r.name} sub={r.team} colors={r.colors} value={r.pts} diff={i ? r.pts - d.final[0].pts : undefined} y={720 + i * 175} />)}</Scene>
  <Scene k="b3" until="pay"><Head text="Moranz on Jett’s Honda" sub="Same swap, other side" /><Moranz rankAt={f(3)} /></Scene>
  <Scene k="pay" until="end"><Head text="Rider or bike first?" /><Choice /></Scene>
  <Scene k="end"><EndCard line="Plays best on PC." /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
