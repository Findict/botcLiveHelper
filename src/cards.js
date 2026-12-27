// Cards the Storyteller can hold up to a player, styled after the box set.
// `*word*` is printed larger and `\n` starts a new line. Colours are in style.css, drawings in drawings.js.
export const cards = [
  { text: 'This is\nyour\n*Demon*', colour: 'red', drawing: 'horns' },
  { text: 'These are\nyour\n*Demons*', colour: 'red', drawing: 'horns' },
  { text: 'These are\nyour\n*Minions*', colour: 'red', drawing: 'masks' },
  { text: 'These\ncharacters\nare *not*\n*in play*', colour: 'blue', drawing: 'eyes' },
  { text: '*You*\nare', colour: 'purple', drawing: 'token' },
  { text: 'This\n*player*\nis', colour: 'purple', drawing: 'token' },
  { text: 'This\n*character*\nselected you', colour: 'purple', drawing: 'token' },
  { text: 'You are\n*good*', colour: 'blue', drawing: 'sun' },
  { text: 'You are\n*evil*', colour: 'red', drawing: 'moon' },
  { text: 'Do you want\nto use your\n*ability?*', colour: 'orange', drawing: 'spark' },
  { text: 'Did you\n*nominate*\ntoday?', colour: 'orange', drawing: 'hand' },
  { text: 'Did you\n*vote*\ntoday?', colour: 'orange', drawing: 'hand' },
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
