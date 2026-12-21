// Reel: data packs + in-game editor (§3.3): the world is JSON, packs merge by id, can remove ids.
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

const Code: React.FC<{ top: number; lines: string[]; height?: number }> = ({ top, lines, height = 420 }) => {
  const p = useIn(0)
  return <div style={{ position: 'absolute', top, left: 70, right: 160, height, opacity: p, background: C.card, border: `2px solid ${C.line}`, borderRadius: 22, padding: '30px 36px', fontFamily: 'monospace', fontWeight: 600, fontSize: 38, color: C.fg, lineHeight: 1.45, whiteSpace: 'pre' }}>
    {lines.map((l, i) => <div key={i} style={{ color: l.trimStart().startsWith('"') && l.includes(':') ? C.fg : C.mut }}>{l}</div>)}
  </div>
}

export const Reel: React.FC = () => <AbsoluteFill style={{ background: C.bg }}>
  <Fonts /><Audio src={staticFile('vo.wav')} />
  <Scene k="hook" until="lean"><Head text="Not built in" sub="The real 2027 world" /><Card i={0} top={700} label="world-2027-v1" sub="Riders, teams, tracks" value="1 file" color={C.hot} /><Code top={930} height={360} lines={['{', '  "id": "world-2027-v1",', '  "data": { ... }', '}']} /></Scene>
  <Scene k="lean" until="snap"><Head text="Everything is data" sub="Open it, read it" /><Card i={0} top={700} label="Riders" value="JSON" /><Card i={1} top={880} label="Teams and tracks" value="JSON" /><Card i={2} top={1060} label="Points tables" value="JSON" /></Scene>
  <Scene k="snap" until="b1"><Head text="Add a class or series" color={C.hot} sub="No rebuild" /><Code top={700} height={420} lines={['"rulesets": [', '  { "id": "my-series",', '    "classes": [ ... ] }', ']']} /></Scene>
  <Scene k="b1" until="b2"><Head text="Only what changes" sub="Merged by id" /><Card i={0} top={700} label="Built-in world" sub="Everything else" value="Base" /><Card i={1} top={900} label="Your pack" sub="Your changes" value="+ yours" color={C.good} /></Scene>
  <Scene k="b2" until="b3"><Head text="The built-in editor" color={C.hot} sub="Make a pack in the game" /><Card i={0} top={700} label="Problems" sub="Listed as you work" value="Live" color={C.warn} /><Card i={1} top={900} label="Undo and redo" sub="Every change saved" value="Yes" color={C.good} /><Card i={2} top={1100} label="Field help" sub="On every value" value="Built in" /></Scene>
  <Scene k="b3" until="close"><Head text="One click install" sub="Draft to pack" /><Card i={0} top={700} label="Draft" sub="Your changes" value="Editor" /><Card i={1} top={900} label="Installed pack" sub="Pick it in a new game" value="Ready" color={C.good} /></Scene>
  <Scene k="close" until="end"><Head text="Build your own world" /><Card i={0} top={700} label="Your series" value="Your rules" color={C.hot} /></Scene>
  <Scene k="end"><Head text="Free demo" sub="Make a world" /><EndCard line="Plays best on PC." delay={f(1.2)} /></Scene>
  <PcNotice />
  <Captions endKey="end" />
</AbsoluteFill>
