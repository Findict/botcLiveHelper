// Art and ability text come straight from the assets The Pandemonium Institute
// hosts for community tools: https://release.botc.app/resources
const base = 'https://release.botc.app/resources'

export const scripts = [
  { id: 'tb', name: 'Trouble Brewing' },
  { id: 'bmr', name: 'Bad Moon Rising' },
  { id: 'snv', name: 'Sects & Violets' },
].map((script) => ({ ...script, logo: `${base}/editions/${script.id}/logo.webp` }))

export const teams = [
  { id: 'townsfolk', name: 'Townsfolk', plural: 'Townsfolk', alignment: 'g' },
  { id: 'outsider', name: 'Outsider', plural: 'Outsiders', alignment: 'g' },
  { id: 'minion', name: 'Minion', plural: 'Minions', alignment: 'e' },
  { id: 'demon', name: 'Demon', plural: 'Demons', alignment: 'e' },
]

export const genericArt = (name) => `${base}/characters/generic/${name}.webp`
export const communityLogo = `${base}/community/ccc-parchment.png`

// Resolves to { tb: [{ ...team, characters }], bmr: [...], snv: [...] }
export async function loadCharacters() {
  const response = await fetch(`${base}/data/roles.json`)
  if (!response.ok) throw new Error(`Could not load characters (${response.status})`)
  const roles = await response.json()

  return Object.fromEntries(
    scripts.map((script) => [
      script.id,
      teams.map((team) => ({
        ...team,
        characters: roles
          .filter((role) => role.edition === script.id && role.team === team.id)
          .map((role) => ({
            id: role.id,
            name: role.name,
            ability: role.ability,
            team,
            art: `${base}/characters/${script.id}/${role.id}_${team.alignment}.webp`,
          })),
      })),
    ]),
  )
}
