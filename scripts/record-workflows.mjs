// Records every workflow running by itself into public/workflows/<slug>/video.mp4, plus a WebP poster.
// Run it after changing a workflow, with the same tools and settings as scripts/render-videos.mjs:
//   node scripts/record-workflows.mjs [slug ...]
// Then copy the printed seconds and marks of the wide film to services/<slug>/page.ts.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(process.env.TOOLS ? path.join(process.env.TOOLS, 'x.js') : import.meta.url)
const puppeteer = require('puppeteer-core')
const sharp = require('sharp')
const bundle = path.join(path.dirname(require.resolve('mediabunny')), 'mediabunny.min.cjs')
const mediabunny = fs.existsSync(bundle) ? bundle : path.join(path.dirname(require.resolve('mediabunny')), '../../bundles/mediabunny.min.cjs')

const site = process.env.SITE ?? 'http://localhost:3000'
const out = 'public/workflows'
// The pages are laid out at 1440x810 and drawn larger, so the text is sharp at 1080p.
const fps = 30
// Phones get a tall recording of the phone version, where one screen fills the picture.
const shapes = [
  { file: 'video', width: 1920, height: 1080, window: ['--force-device-scale-factor=1.3333333', '--window-size=1457,905'], poster: [1280, 720], bitrate: 1_700_000 },
  { file: 'video-phone', width: 982, height: 1740, window: ['--force-device-scale-factor=2', '--window-size=500,966'], poster: [650, 1152], bitrate: 1_300_000 },
]
// The step that makes the best still picture.
const posters = { 'video-consultation': 9, 'clinic-visit': 7, 'doctor-home-visit': 7, 'ambulance-booking': 5, blood: 5, medicines: 7 }
// The step where each of the five chapters starts.
const chapters = { 'video-consultation': [1, 4, 6, 9, 11], 'clinic-visit': [1, 4, 6, 8, 14], 'doctor-home-visit': [1, 3, 6, 7, 11], 'ambulance-booking': [1, 3, 7, 8, 10], blood: [1, 2, 3, 5, 10], medicines: [1, 4, 9, 11, 13] }
const wanted = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(posters)
const queue = shapes.filter((shape) => !process.env.ONLY || shape.file === process.env.ONLY).flatMap((shape) => wanted.map((slug) => [slug, shape]))

const launch = (args = [], defaultViewport = null) => puppeteer.launch({ defaultViewport, executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--hide-scrollbars', ...args], protocolTimeout: 120_000 })
const encoders = await launch()

async function record([slug, { file, width, height, window, poster, bitrate }]) {
  // One browser for each demo, so that it is always in front and drawn at full speed.
  const browser = await launch(window)
  const page = await browser.newPage()

  await page.goto(`${site}/${slug}/launch#watch`, { waitUntil: 'load' })
  await page.addStyleTag({ content: 'nextjs-portal,section[aria-label="Cookie choices"]{display:none!important}' })
  await page.waitForFunction(() => /Step 1 of/.test(document.querySelector('[data-workflow-stage] footer')?.innerText ?? ''))
  // The first picture is the workflow, not the page that opened it.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 600)))))
  const frames = []
  let step = 'Step 1 of'
  const cdp = await page.createCDPSession()
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    frames.push({ data, at: metadata.timestamp, step })
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92 })
  for (let i = 0; i < 700; i += 1) {
    step = await page.evaluate(() => document.querySelector('[data-workflow-stage] footer')?.innerText ?? '')
    if (step.includes('Workflow complete')) break
    await new Promise((r) => setTimeout(r, 200))
  }
  await new Promise((r) => setTimeout(r, 4500))
  await cdp.send('Page.stopScreencast')
  await browser.close()

  const still = frames.filter((f) => f.step.includes(`Step ${posters[slug]} of`))
  await sharp(Buffer.from(still[Math.floor(still.length * 0.7)].data, 'base64')).resize(...poster, { fit: 'fill' }).webp({ quality: 80 }).toFile(`${out}/${slug}/${file}.webp`)

  const encoder = await encoders.newPage()
  await encoder.goto(`${site}/robots.txt`)
  await encoder.evaluate((code) => {
    const module = { exports: {} }
    new Function('module', 'exports', code)(module, module.exports)
    window.mb = module.exports
  }, fs.readFileSync(mediabunny, 'utf8'))
  await encoder.evaluate(async (fps, bitrate) => {
    const { Output, Mp4OutputFormat, BufferTarget, VideoSampleSource } = window.mb
    const target = new BufferTarget()
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target })
    const track = new VideoSampleSource({ codec: 'avc', bitrate, keyFrameInterval: 4, latencyMode: 'quality', hardwareAcceleration: 'prefer-hardware' })
    output.addVideoTrack(track, { frameRate: fps })
    await output.start()
    window.rec = { output, target, track }
  }, fps, bitrate)
  // The browser sends a frame only when something changed: repeat the last one to get an even speed.
  const start = frames[0].at
  const seconds = frames.at(-1).at - start
  const marks = chapters[slug].map((n, i) => (i ? Number((frames.find((f) => f.step.includes(`Step ${n} of`)).at - start).toFixed(1)) : 0))
  let next = 0
  let batch = []
  const flush = async () => {
    await encoder.evaluate(async (batch, fps, width, height) => {
      const canvas = new OffscreenCanvas(width, height)
      const pen = canvas.getContext('2d')
      for (const { data, n, count } of batch) {
        const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type: 'image/jpeg' }))
        pen.drawImage(bitmap, 0, 0, width, height)
        const sample = new window.mb.VideoSample(canvas, { timestamp: n / fps, duration: count / fps })
        await window.rec.track.add(sample)
        sample.close()
        bitmap.close()
      }
    }, batch, fps, width, height)
    batch = []
  }
  for (let i = 0; i < frames.length; i += 1) {
    const end = i + 1 < frames.length ? Math.round((frames[i + 1].at - start) * fps) : next + 1
    if (end <= next) continue
    batch.push({ data: frames[i].data, n: next, count: end - next })
    next = end
    if (batch.length === 12) await flush()
  }
  await flush()
  const video = await encoder.evaluate(async () => {
    await window.rec.output.finalize()
    const bytes = new Uint8Array(window.rec.target.buffer)
    let text = ''
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(text)
  })
  fs.writeFileSync(`${out}/${slug}/${file}.mp4`, Buffer.from(video, 'base64'))
  console.log(slug, file, `${seconds.toFixed(1)} s`, JSON.stringify(marks), `${(frames.length / seconds).toFixed(0)} frames a second`, `${(fs.statSync(`${out}/${slug}/${file}.mp4`).size / 1e6).toFixed(1)} MB`)
  await encoder.close()
}

await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) await record(queue.shift())
}))
await encoders.close()
