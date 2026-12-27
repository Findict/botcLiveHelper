import { shallowReactive } from 'vue'

// Copies of images in memory. A new <img> asks the server again once the browser's
// copy expires, which takes 10 minutes on GitHub Pages, so a card opened mid-game
// would wait for the network, or show no art without a connection.
const kept = shallowReactive({})

export const keptUrl = (url) => kept[url]?.src ?? url

export async function keepImage(url) {
  if (kept[url] || !/^https?:|^\//.test(url)) return
  try {
    const response = await fetch(url)
    if (!response.ok) return
    const image = new Image()
    image.src = URL.createObjectURL(await response.blob())
    await image.decode()
    kept[url] = image
  } catch {
    // Offline, or a homebrew site that does not allow copies: the normal address is used
  }
}
