import { it } from 'vitest'
import { writeFileSync, appendFileSync, readFileSync } from 'node:fs'
import { gameData, builtInPacksOf, parsePack, combinePacks } from '@/data'
import { testGame, raceRound } from '@/test/helpers'
import { playerSeason, findRuleset, riderStandings, isSeasonComplete } from '@/game/core'
it('x', () => {
  const mode = process.env.WHATIF!, series = mode.startsWith('mxgp') ? 'world' : 'ama'
  const builtIns = builtInPacksOf(gameData)
  const raw = JSON.parse(readFileSync('packs/world-2027-v1.json', 'utf8')), G = raw.data.grid
  const rider = (s: string, id: string) => G[s].riders.find((r: any) => r.id === id)
  const seats = (s: string, t: string) => G[s].teams.find((x: any) => x.id === t).riders['450'] as string[]
  if (mode === 'mxgp-jett') {
    // Jett and Tom Vialle trade places: Jett next to Herlings on the factory Honda.
    const h = seats('ama', 'honda-hrc-ama'), m = seats('world', 'honda-hrc-mxgp')
    h[h.indexOf('jett-lawrence')] = 'tom-vialle'; m[m.indexOf('tom-vialle')] = 'jett-lawrence'
    const j = rider('ama', 'jett-lawrence'), v = rider('world', 'tom-vialle')
    G.ama.riders = G.ama.riders.filter((r: any) => r !== j).concat({ ...v, championships: j.championships })
    const { championships: _c, ...jj } = j
    G.world.riders = G.world.riders.filter((r: any) => r !== v).concat(jj)
  }
  if (mode === 'davies') {
    const t = G.ama.teams.find((x: any) => x.id === 'star-yamaha').riders
    t['250'] = t['250'].filter((r: string) => r !== 'cole-davies'); t['450'].push('cole-davies')
    rider('ama', 'cole-davies').classId = '450'
  }
  if (mode === 'davies') G.ama.champions = G.ama.champions.filter((c: any) => c.riderId !== 'cole-davies')
  const parsed = parsePack(JSON.stringify(raw), builtIns)
  if ('problems' in parsed) throw new Error(parsed.problems.join('; '))
  const comb = combinePacks([parsed.pack.id], [...builtIns, parsed.pack])
  if ('problems' in comb) throw new Error(comb.problems.join('; '))
  const data = comb.data, packs = [{ id: parsed.pack.id, version: parsed.pack.version } as never]
  const mfr = findRuleset(series, data).manufacturerIds?.[0]
  writeFileSync(process.env.OUT!, '')
  for (let seed = Number(process.env.FROM); seed <= Number(process.env.TO); seed += 4) {
    let g: any = testGame({ seed, rulesetId: series, ...(mfr && { manufacturerId: mfr }), packs }, data)
    if (mode === 'nolaw') g = { ...g, riders: Object.fromEntries(Object.entries(g.riders).map(([k, r]: any) => [k, /^(Jett|Hunter) Lawrence$/.test(r.name) ? { ...r, injury: { roundsOut: 17, asked: true } } : r])) }
    const cal = playerSeason(g).calendar, champ = cal[0].championshipId, n = cal.filter((c) => c.championshipId === champ).length
    const rounds: any[] = []
    while (!isSeasonComplete(playerSeason(g)) && playerSeason(g).rounds.length < n) {
      g = raceRound(g, data)
      const s = playerSeason(g), x = s.rounds.at(-1)!, c: any = x.classes.find((q) => q.classId === '450')
      const nm = (id: string) => g.riders[id]?.name ?? id
      if (seed <= 4 && rounds.length === 0) console.log(JSON.stringify(c.races.at(-1).rows[0]), c.races.map((q: any) => q.sessionId), g.teams[c.entries.find((e: any) => nm(e.riderId) === 'Cole Davies' || nm(e.riderId) === 'Jett Lawrence')?.teamId]?.baseName)
      rounds.push({ v: s.calendar[s.rounds.length - 1].venueId, top: riderStandings(s, '450', champ).slice(0, 12).map((q) => [nm(q.id), q.points]),
        races: c.races.filter((q: any) => q.overall !== false).map((q: any) => [q.sessionId, q.rows.slice(0, 22).map((w: any) => nm(w.riderId))]),
        inj: Object.values(g.riders).filter((r: any) => r.injury && /Lawrence|Davies|Deegan|Herlings|Roczen|Webb|Sexton|Prado|Gajser|Febvre|Coenen/.test(r.name)).map((r: any) => [r.name, r.injury.roundsOut]) })
    }
    appendFileSync(process.env.OUT!, JSON.stringify({ seed, rounds }) + '\n')
  }
}, 30000000)
