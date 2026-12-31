// browser.mjs for the plays: every screenshot is also a check of the page. It fails when a text can't be read on what is behind it, when a photo is missing, or when the page is wider than the window.
// Lost property was red for a day (2026-12-30) although two scripts had pictures of it: nobody looked at them.
import { basename } from 'node:path'
import { open as plain } from '../browser.mjs'

const LOOK = `(() => {
  const rgb = (c) => c.match(/[\\d.]+/g).map(Number), light = (c) => rgb(c).slice(0, 3).map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0)
  const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 1
  // The first solid color behind it. null: a picture, nobody knows.
  const behind = (e) => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = rgb(s.backgroundColor); if (c.length < 4 || c[3] === 1) return s.backgroundColor } return 'rgb(255,255,255)' }
  // .stripe: the grey name on the side of the Start menu, only decoration.
  const texts = [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg, script, style, .stripe, :disabled') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && seen(e))
  const pale = texts.filter((e) => { const b = behind(e); if (!b) return false; const [x, y] = [light(getComputedStyle(e).color), light(b)].sort((a, b) => b - a); return (x + .05) / (y + .05) < 3 })
  const gone = [...document.images].filter((i) => i.complete && !i.naturalWidth && seen(i))
  const wide = document.documentElement.scrollWidth - innerWidth
  return [...pale.map((e) => 'can\\'t be read: ' + e.textContent.trim().slice(0, 40)), ...gone.map((i) => 'missing picture: ' + i.src), ...(wide > 0 ? ['wider than the window by ' + wide] : [])]
})()`

export async function open(...args) {
  const p = await plain(...args), shot = p.shot
  p.shot = async (file) => {
    await shot(file)
    // The last picture of a play that has already failed.
    if (/fail/.test(basename(file))) return
    const wrong = await p.eval(LOOK); if (wrong.length) throw new Error(`${basename(file)}: ${wrong.join(' | ')}`)
  }
  return p
}
