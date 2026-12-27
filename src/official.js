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
  { id: 'fabled', name: 'Fabled', plural: 'Fabled', art: '', storyteller: true },
  { id: 'loric', name: 'Loric', plural: 'Loric', art: '', storyteller: true },
]

export const officialScripts = [
  { id: 'tb', name: 'Trouble Brewing' },
  { id: 'bmr', name: 'Bad Moon Rising' },
  { id: 'snv', name: 'Sects & Violets' },
].map((script) => ({ ...script, edition: script.id, logo: `${base}/editions/${script.id}/logo.webp` }))

export const genericArt = (team) => `${base}/characters/generic/${team.id}.webp`
export const communityLogo = `${base}/community/ccc-parchment.png`

// Every official character: [{ id, name, ability, edition, team, art }]
export async function loadRoles() {
  const response = await fetch(`${base}/data/roles.json`)
  if (!response.ok) throw new Error(`Could not load characters (${response.status})`)
  const roles = await response.json()

  return roles.flatMap(({ id, name, ability, edition, team: teamId }) => {
    const team = teams.find((t) => t.id === teamId)
    return team ? [{ id, name, ability, edition, team, art: `${base}/characters/${edition}/${id}${team.art}.webp` }] : []
  })
}
