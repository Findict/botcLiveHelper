// Descriptions are paraphrased rules summaries, not the official ability text.
export const troubleBrewing = [
  {
    team: 'Townsfolk',
    characters: [
      { name: 'Washerwoman', description: 'On the first night, learns two players and a Townsfolk character. One of those two players is that Townsfolk.' },
      { name: 'Librarian', description: 'On the first night, learns two players and an Outsider character. One of those two players is that Outsider. If there are no Outsiders in play, learns that instead.' },
      { name: 'Investigator', description: 'On the first night, learns two players and a Minion character. One of those two players is that Minion.' },
      { name: 'Chef', description: 'On the first night, learns how many pairs of evil players are sitting next to each other.' },
      { name: 'Empath', description: 'Every night, learns how many of their two closest living neighbours are evil (0, 1 or 2). Dead players are skipped.' },
      { name: 'Fortune Teller', description: 'Every night, chooses two players and learns whether at least one of them is a Demon. One good player, fixed for the game, wrongly registers as a Demon to them.' },
      { name: 'Undertaker', description: 'Every night except the first, learns the character of the player who died by execution that day, if there was one.' },
      { name: 'Monk', description: 'Every night except the first, chooses another player. The Demon cannot harm that player tonight.' },
      { name: 'Ravenkeeper', description: 'If they die at night, they are woken that night to choose any player and learn that player\'s character.' },
      { name: 'Virgin', description: 'The first time they are nominated, if the nominator is a Townsfolk, the nominator is executed immediately. Only that first nomination counts.' },
      { name: 'Slayer', description: 'Once per game, during the day, publicly chooses a player. If that player is the Demon, they die.' },
      { name: 'Soldier', description: 'Cannot be harmed by the Demon.' },
      { name: 'Mayor', description: 'If only three players are alive and nobody is executed that day, their team wins. If they would die at night, the Storyteller may have another player die instead.' },
    ],
  },
  {
    team: 'Outsiders',
    characters: [
      { name: 'Butler', description: 'Every night, chooses another player as their master. The next day, they may only vote if their master is voting too.' },
      { name: 'Drunk', description: 'Believes they are a particular Townsfolk, but is not. Their apparent ability does not work, and any information they get may be false.' },
      { name: 'Recluse', description: 'May register as evil, and as a Minion or Demon, to other abilities, even while dead. They are actually good.' },
      { name: 'Saint', description: 'If they die by execution, their team loses.' },
    ],
  },
  {
    team: 'Minions',
    characters: [
      { name: 'Poisoner', description: 'Every night, chooses a player. That player is poisoned for the night and the following day: their ability does not work and their information may be false.' },
      { name: 'Spy', description: 'Every night, looks at the Grimoire. May register as good, and as a Townsfolk or Outsider, to other abilities, even while dead.' },
      { name: 'Scarlet Woman', description: 'If the Demon dies while five or more players are alive (not counting Travellers), they become the Demon.' },
      { name: 'Baron', description: 'Changes setup: two extra Outsiders are in play, replacing two Townsfolk.' },
    ],
  },
  {
    team: 'Demon',
    characters: [
      { name: 'Imp', description: 'Every night except the first, chooses a player, who dies. If they choose themself, they die and a living Minion becomes the Imp.' },
    ],
  },
]
