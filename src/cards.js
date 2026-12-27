// Cards the Storyteller can hold up to a player, styled after the box set.
// `*word*` is printed larger and `\n` starts a new line. Colours and drawings are in the art folder:
// run `npm run art` after using a new combination of the two.
export const cards = [
  { text: 'This is\nyour\n*Demon*', colour: 'red', drawing: 'blood' },
  { text: 'These are\nyour\n*Demons*', colour: 'red', drawing: 'blood' },
  { text: 'These are\nyour\n*Minions*', colour: 'red', drawing: 'masks' },
  { text: 'These\ncharacters\nare *not*\n*in play*', colour: 'blue', drawing: 'narrowed' },
  { text: '*You*\nare', colour: 'purple', drawing: 'token' },
  { text: 'This\n*player*\nis', colour: 'purple', drawing: 'eye' },
  { text: 'This\n*character*\nselected you', colour: 'purple', drawing: 'claw' },
  { text: 'You are\n*good*', colour: 'blue', drawing: 'sun' },
  { text: 'You are\n*evil*', colour: 'red', drawing: 'moon' },
  { text: 'Do you want\nto use your\n*ability?*', colour: 'orange', drawing: 'spark' },
  { text: 'Did you\n*nominate*\ntoday?', colour: 'orange', drawing: 'bell' },
  { text: 'Did you\n*vote*\ntoday?', colour: 'orange', drawing: 'flower' },
]

// Cards with a number to choose: "Select N ..."
export const selectCards = ['player', 'character']
export const selectCounts = [1, 2, 3, 4, 5]

export const selectCard = (count, noun) => ({
  text: `Select\n*${count}*\n${noun}${count === 1 ? '' : 's'}`,
  colour: 'purple',
  drawing: 'hand',
})

export const plainText = (card) => card.text.replaceAll('*', '').replaceAll('\n', ' ')
