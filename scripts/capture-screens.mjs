// Takes the pictures in public/workflows/<service>/screens from the workflows themselves. Run it again after a workflow screen changes.
// It needs a running site, Chrome, and the tools puppeteer-core and sharp in the folder TOOLS:
//   TOOLS=<folder with node_modules> SITE=http://localhost:3100 node scripts/capture-screens.mjs [slug ...]
// ONLY=why takes just the cards of "Why Carezens", ONLY=screens just the full screens.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const need = createRequire(path.join(process.env.TOOLS ?? process.cwd(), 'package.json'))
const puppeteer = need('puppeteer-core')
const sharp = need('sharp')
const site = process.env.SITE ?? 'http://localhost:3000'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// For each part of the story: how many steps into the workflow. Two numbers when the two sides are taken at different times.
const picks = {
  'video-consultation': ['patient', [1, 4, [9, 7], 9, 11]],
  'clinic-visit': ['patient', [1, 4, 6, 8, 14]],
  'doctor-home-visit': ['patient', [1, 3, 6, 7, 11]],
  'ambulance-booking': ['family', [1, 3, 7, 8, 9]],
  blood: ['family', [1, 2, 3, 4, 10]],
  medicines: ['patient', [1, 6, 9, 11, 13]],
}
// The cards for "Why Carezens" are taken when they first appear. These are taken after the choice was made.
const late = { 'video-consultation': [2], 'clinic-visit': [1, 2], 'ambulance-booking': [3] }
const wanted = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(picks)
const calm = `nextjs-portal, section[aria-label="Cookie choices"] { display: none !important }
  [data-next] { outline: none !important; box-shadow: none !important; animation: none !important }
  [data-next]::after, [data-next]::before, [data-workflow-stage] p[class*=packet] { display: none !important }
  [data-workflow-stage] * { animation: none !important; transition: none !important }
  [data-workflow-stage] footer { height: 104px !important; overflow: hidden }`

// One browser for each story, because Chrome does not always draw a page that is not in front.
const launch = () => puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', protocolTimeout: 120_000 })

/** How many steps are done, or null at the end of the workflow. */
const done = (page) => page.evaluate(() => {
  const text = document.querySelector('[data-workflow-stage] footer').innerText
  return text.includes('Workflow complete') ? null : Number(text.match(/Step (\d+) of/)[1]) - 1
})
/** Chooses the marked button and waits until the next step is on the screen. */
async function next(page, i) {
  for (let n = 0; n < 60 && (await done(page)) === i; n += 1) {
    if (n % 10 === 0) await page.evaluate(() => document.querySelector('[data-next]')?.click())
    await wait(200)
  }
  await wait(1500)
}

/** Plays one story and keeps a picture of every phone or every computer after each press. */
async function play(slug, kind) {
  const shots = new Map()
  const browser = await launch()
  const page = await browser.newPage()
  await page.setViewport({ width: 1500, height: kind === 'phone' ? 960 : 826, deviceScaleFactor: 2 })
  await page.goto(`${site}/${slug}/launch#all`, { waitUntil: 'load' })
  await page.addStyleTag({ content: calm })
  await page.waitForSelector('[data-workflow-stage]', { timeout: 40_000 })
  await wait(2100)
  for (let i = 0; i !== null; i = await done(page)) {
    for (const holder of await page.$$('[data-workflow-stage] div[data-role]')) {
      const { role, phone, clip } = await holder.evaluate((e) => {
        const phone = e.querySelector('[class*="rounded-[2.45rem]"]')
        const { x, y, width, height } = (phone ?? [...e.querySelectorAll('div')].find((d) => d.className.includes('rounded-2xl') && d.className.includes('shadow-['))).getBoundingClientRect()
        return { role: e.dataset.role, phone: Boolean(phone), clip: { x, y, width, height } }
      })
      if (phone === (kind === 'phone') && clip.width) shots.set(`${i}-${role}`, { phone, data: await page.screenshot({ clip, captureBeyondViewport: false }) })
    }
    await next(page, i)
  }
  await browser.close()
  return shots
}

/** Keeps a picture of every card with why={n}, on a phone screen. */
async function cards(slug) {
  const shots = {}
  const browser = await launch()
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 1500, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await page.goto(`${site}/${slug}/launch#all`, { waitUntil: 'load' })
  await page.addStyleTag({ content: `${calm} [data-why] { box-shadow: none !important }` })
  await page.waitForSelector('[data-workflow-stage]', { timeout: 40_000 })
  await wait(2100)
  for (let i = 0; i !== null; i = await done(page)) {
    for (const card of await page.$$('[data-workflow-stage] [data-why]')) {
      await card.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await wait(250)
      const { n, ready, clip } = await card.evaluate((e) => {
        const { x, y, width, height } = e.getBoundingClientRect()
        return { n: Number(e.dataset.why), ready: !e.querySelector(':disabled'), clip: { x, y, width, height } }
      })
      if (ready && clip.width && (!shots[n] || late[slug]?.includes(n))) shots[n] = await page.screenshot({ clip, captureBeyondViewport: false })
    }
    await next(page, i)
  }
  await browser.close()
  return shots
}

/** Runs three at a time. */
async function each(list, work) {
  const queue = [...list]
  const results = []
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) results.push(await work(queue.shift())) }))
  return results
}

const sizes = JSON.parse(fs.readFileSync('services/shared/why-sizes.json', 'utf8'))
const whys = await each(process.env.ONLY === 'screens' ? [] : wanted, async (slug) => [slug, await cards(slug)])
for (const [slug, shots] of whys) {
  const folder = `${process.env.OUT ?? 'public/workflows'}/${slug}/screens`
  fs.mkdirSync(folder, { recursive: true })
  sizes[slug] = []
  for (const n of [1, 2, 3]) {
    if (!shots[n]) throw new Error(`${slug}: no card with why={${n}}`)
    const { width, height } = await sharp(shots[n]).webp({ quality: 88, smartSubsample: true }).toFile(`${folder}/why-${n}.webp`)
    sizes[slug].push([width, height])
  }
}
fs.writeFileSync('services/shared/why-sizes.json', `${JSON.stringify(sizes)}\n`)
if (process.env.ONLY === 'why') process.exit()

const all = {}
await each(['phone', 'computer'].flatMap((kind) => wanted.map((slug) => [slug, kind])), async ([slug, kind]) => {
  const shots = await play(slug, kind)
  all[slug] = new Map([...(all[slug] ?? []), ...shots])
})

for (const slug of wanted) {
  const [me, parts] = picks[slug]
  const folder = `${process.env.OUT ?? 'public/workflows'}/${slug}/screens`
  fs.mkdirSync(folder, { recursive: true })
  for (const [n, part] of parts.entries()) {
    const [a, b] = Array.isArray(part) ? part : [part, part]
    const other = [...all[slug].keys()].find((key) => key.startsWith(`${b}-`) && key !== `${b}-${me}`)
    for (const [side, key] of [['a', `${a}-${me}`], ['b', other]]) {
      const { phone, data } = all[slug].get(key)
      await sharp(data).resize(...(phone ? [664, 1484] : [1720, 1052]), { fit: 'fill' }).webp({ quality: 82, smartSubsample: true }).toFile(`${folder}/${n + 1}-${side}.webp`)
    }
  }
  console.log(slug, 'done')
}
