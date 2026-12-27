import { keepImage } from './keptImages'

// Finished card images, by file name. art/render.js makes them.
const files = import.meta.glob('./art/*.webp', { eager: true, import: 'default', query: '?url' })
export const artUrl = (name) => files[`./art/${name}.webp`]

// Load everything at the start, so a card opens at once and without a connection
Object.values(files).forEach(keepImage)
