import { it } from 'vitest'
import { writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, raceRound } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings, isSeasonComplete } from '@/game/core'
it('x', () => {
  const mode = process.env.WHATIF!, series = 'ama'
  const builtIns = builtInPacksOf(gameData)
  const parsed = parsePack(readFileSync('packs/world-2027-v1.json', 'utf8'), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset(series, data).manufacturerIds?.[0]
  writeFileSync(process.env.OUT!, '')
  for (let seed = Number(process.env.FROM); seed <= Number(process.env.TO); seed += 4) {
    let g: any = testGame({ seed, rulesetId: series, ...(mfr && { manufacturerId: mfr }), packs }, data)
    const cal = playerSeason(g).calendar, champ = cal[0].championshipId, n = cal.filter((c) => c.championshipId === champ).length
    const hid = (Object.values(g.teams).find((t: any) => t.seriesId === 'ama' && t.manufacturerId === 'honda' && t.tier === 'factory' && !t.isPlayer) as any)?.id
    if (!hid) throw new Error(JSON.stringify(Object.values(g.teams).slice(0, 2)).slice(0, 1500))
    const bikes0 = Object.values(g.teams).filter((t: any) => t.seriesId === 'ama' && t.bikes['450']).map((t: any) => [t.name, t.bikes['450']])
    const rounds: any[] = []
    while (!isSeasonComplete(playerSeason(g)) && playerSeason(g).rounds.length < n) {
      if (mode === 'same') g = { ...g, teams: Object.fromEntries(Object.entries(g.teams).map(([k, t]: any) => [k, t.seriesId === 'ama' && t.bikes['450'] ? { ...t, bikes: { ...t.bikes, 450: { ...g.teams[hid].bikes['450'] } } } : t])) }
      if (seed <= 4 && rounds.length < 2) console.log(hid, JSON.stringify(Object.values(g.teams).filter((t: any) => t.seriesId === 'ama' && t.bikes['450']).map((t: any) => [t.name, t.bikes['450']]).slice(0, 14)))
      g = raceRound(g, data)
      const s = playerSeason(g), x = s.rounds.at(-1)!, c: any = x.classes.find((q) => q.classId === '450')
      const nm = (id: string) => g.riders[id]?.name ?? id
      rounds.push({ v: s.calendar[s.rounds.length - 1].venueId, top: riderStandings(s, '450', champ).slice(0, 22).map((q) => [nm(q.id), q.points]),
        races: c.races.filter((q: any) => q.overall !== false).map((q: any) => [q.sessionId, q.rows.slice(0, 22).map((w: any) => nm(w.riderId))]),
        inj: Object.values(g.riders).filter((r: any) => r.injury && /Lawrence|Davies|Deegan|Roczen|Webb|Sexton|Prado|Coenen/.test(r.name)).map((r: any) => [r.name, r.injury.roundsOut]) })
    }
    appendFileSync(process.env.OUT!, JSON.stringify({ seed, bikes0, rounds }) + '\n')
  }
}, 30000000)
