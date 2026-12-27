import { bagRule } from './bag.js'

// Art and ability text come straight from the assets The Pandemonium Institute
// hosts for community tools: https://release.botc.app/resources
const base = 'https://release.botc.app/resources'

// `art` is the file name suffix of the team's default token art
export const teams = [
  { id: 'townsfolk', name: 'Townsfolk', plural: 'Townsfolk', art: '_g' },
  { id: 'outsider', name: 'Outsider', plural: 'Outsiders', art: '_g' },
  { id: 'minion', name: 'Minion', plural: 'Minions', art: '_e' },
  { id: 'demon', name: 'Demon', plural: 'Demons', art: '_e' },
  { id: 'traveller', name: 'Traveller', plural: 'Travellers', art: '' },
  { id: 'fabled', name: 'Fabled', plural: 'Fabled', art: '' },
  { id: 'loric', name: 'Loric', plural: 'Loric', art: '' },
]

export const officialScripts = [
  { id: 'tb', name: 'Trouble Brewing' },
  { id: 'bmr', name: 'Bad Moon Rising' },
  { id: 'snv', name: 'Sects & Violets' },
].map((script) => ({ ...script, edition: script.id, logo: `${base}/editions/${script.id}/logo.webp` }))

export const genericArt = (team) => `${base}/characters/generic/${team.id}.webp`
// For homebrew art, which can be missing or offline
export function useGenericArt(event, team) {
  const fallback = genericArt(team)
  if (event.target.src !== fallback) event.target.src = fallback
}
export const communityLogo = `${base}/community/ccc-parchment.png`

async function loadData(name) {
  const response = await fetch(`${base}/data/${name}.json`)
  if (!response.ok) throw new Error(`Could not load ${name} (${response.status})`)
  return response.json()
}

// `roles` has every official character:
// [{ id, name, ability, edition, team, art, bag, firstNightReminder, otherNightReminder }]
// `nightSheet` has the order they wake in: { firstNight: [id], otherNight: [id] }
export async function loadOfficial() {
  const [data, nightSheet] = await Promise.all([loadData('roles'), loadData('nightsheet')])
  const roles = data.flatMap((role) => {
    const team = teams.find((t) => t.id === role.team)
    if (!team) return []
    const { id, name, ability, edition, firstNightReminder, otherNightReminder } = role
    const art = `${base}/characters/${edition}/${id}${team.art}.webp`
    return [{ id, name, ability, edition, team, art, bag: bagRule(role.special), firstNightReminder, otherNightReminder }]
  })
  return { roles, nightSheet }
}
