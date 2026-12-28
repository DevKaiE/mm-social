import { it } from 'vitest'
import { writeFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, playSeason } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings } from '@/game/core'
it('swap', () => {
  const builtIns = builtInPacksOf(gameData)
  const raw = JSON.parse(readFileSync('packs/world-2027-v1.json', 'utf8'))
  if (process.env.SWAP) {
    const T = raw.data.grid.ama.teams, a = T.find((t: any) => t.id === 'honda-hrc-ama').riders['450'], b = T.find((t: any) => t.id === 'kmr-ktm').riders['450']
    a[a.indexOf('jett-lawrence')] = 'kevin-moranz'; b[b.indexOf('kevin-moranz')] = 'jett-lawrence'
  }
  const parsed = parsePack(JSON.stringify(raw), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset('ama', data).manufacturerIds?.[0]
  const out: any[] = []
  const from = Number(process.env.FROM)
  for (let seed = from; seed < from + Number(process.env.SEEDS); seed++) {
    const g = testGame({ seed, rulesetId: 'ama', ...(mfr && { manufacturerId: mfr }), packs }, data)
    const end = playSeason(g, data), season = playerSeason(end)
    const res: any = {}
    const id = (n: string) => Object.values(end.riders).find((r: any) => r.name === n)!.id
    const J = id('Jett Lawrence'), M = id('Kevin Moranz')
    for (const champ of new Set(season.calendar.map((c) => c.championshipId))) {
      const st = riderStandings(season, '450', champ)
      const w = (r: string) => { const p = st.find((x) => x.id === r); return p ? [p.position, p.points] : null }
      const wins = (r: string) => season.rounds.flatMap((x, i) => season.calendar[i].championshipId === champ ? x.classes.filter((c) => c.classId === '450') : []).map((c) => c.races.filter((s) => s.overall !== undefined || s.sessionId === 'main' || /moto/.test(s.sessionId)).map((s) => [s.sessionId, s.rows.find((q) => q.riderId === r)?.position ?? null, s.rows.find((q) => q.riderId === r)?.startPosition ?? null, (s.rows.find((q) => q.riderId === r) as any)?.dnf ?? (s.rows.find((q) => q.riderId === r) as any)?.status ?? null]))
      res[champ] = { top: st.slice(0, 5).map((r) => [end.riders[r.id]?.name, r.points]), jett: w(J), mor: w(M), jr: wins(J), mr: wins(M), hunter: w(id('Hunter Lawrence')) }
    }
    const entry = (r: string) => season.rounds.map((x) => x.classes.flatMap((c) => c.entries).find((e) => e.riderId === r)?.teamId ?? null)
    if (seed === from) { const row = season.rounds[0].classes.find((c) => c.classId === '450')!.races.at(-1)!.rows[0]; console.log(JSON.stringify(row).slice(0, 1500)) }
    const bikes = Object.fromEntries(Object.values(g.teams).filter((t: any) => t.bikes?.['450']).map((t: any) => [t.baseName, t.bikes['450']]))
    out.push({ seed, res, venues: season.calendar.map((c) => c.venueId), jt: [...new Set(entry(J))].map((t) => (t ? end.teams[t]?.baseName : null)), mt: [...new Set(entry(M))].map((t) => (t ? end.teams[t]?.baseName : null)), ...(seed === from && { bikes }) })
  }
  writeFileSync(process.env.OUT!, JSON.stringify(out))
}, 3000000)
