// Smoke test E2E: mở trực tiếp file dist/index.html (file://, không cần máy chủ) bằng Chrome có sẵn trên máy.
// Dùng: npm run build && npm run smoke
import { existsSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const FILE = new URL('../dist/index.html', import.meta.url)
// E2E_URL=https://… để kiểm thử trang đã deploy thay vì file dist/index.html trên máy.
const REMOTE = process.env.E2E_URL?.replace(/[#/]+$/, '')
if (!REMOTE && !existsSync(FILE)) throw new Error('Chưa có dist/index.html – hãy chạy npm run build trước.')
const BASE = REMOTE ? REMOTE + '/#' : pathToFileURL(FILE.pathname).href + '#'

const errors = []
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage()
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`[pageerror @ ${page.url()}] ${e.message}\n${(e.stack ?? '').split('\n').slice(0, 4).join('\n')}`))
page.on('response', (r) => { if (r.status() === 404) errors.push(`[404] ${r.url()}`) })
const results = []
const check = async (name, fn) => {
  try { await fn(); results.push(`✓ ${name}`) } catch (e) { results.push(`✗ ${name}: ${e.message}`) }
}
// Với HashRouter, goto chỉ đổi phần # sẽ không tải lại trang → đi qua about:blank để mỗi bước bắt đầu sạch.
const open = async (path) => {
  await page.goto('about:blank')
  await page.goto(BASE + path, { waitUntil: 'networkidle0' })
}
const textOf = () => page.evaluate(() => document.body.innerText)

try {
  await check('Bản build chỉ gồm 1 file index.html', async () => {
    if (REMOTE) return
    const distFiles = readdirSync(new URL('../dist/', import.meta.url))
    if (distFiles.length !== 1 || distFiles[0] !== 'index.html') throw new Error(`dist có: ${distFiles.join(', ')}`)
  })
  for (const [path, needle] of [['/', 'Lộ trình 6 cấp độ'], ['/curriculum', 'Level 01'], ['/glossary', 'thuật ngữ'], ['/progress', 'Theo cấp độ và chương'], ['/quiz', 'Bài đánh giá cuối khóa'], ['/exercises', 'Chương 1'], ['/settings', 'Cỡ chữ'], ['/workplace', 'Bảng đối chiếu cú pháp'], ['/lessons/ch20', 'Báo cáo kiểm soát'], ['/lessons/ch24', 'Bảo mật dữ liệu'], ['/quiz/level-L05', 'Level 05'], ['/khong-ton-tai', 'Không tìm thấy trang']]) {
    await check(`Trang ${path}`, async () => {
      await open(path)
      await page.waitForFunction((n) => document.body.innerText.includes(n), { timeout: 8000 }, needle)
    })
  }
  await check('Playground khởi tạo SQLite và chạy truy vấn', async () => {
    await open('/playground')
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Chạy' && !b.disabled), { timeout: 20000 })
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chạy').click())
    await page.waitForFunction(() => document.body.innerText.includes('Chi nhánh Phú Quốc') && document.body.innerText.includes('Thành công'), { timeout: 10000 })
  })
  await check('Playground hiển thị lỗi SQL dễ hiểu', async () => {
    await page.evaluate(() => {
      const view = document.querySelector('.cm-content')
      view.focus()
    })
    await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta')
    await page.keyboard.type('SELECT * FROM CUSTOMER')
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Chạy').click())
    await page.waitForFunction(() => document.body.innerText.includes('Không tìm thấy bảng'), { timeout: 10000 })
  })
  await check('Bài học Chương 1: chạy ví dụ, đánh dấu hoàn thành, lưu sau reload', async () => {
    await open('/lessons/ch01')
    await page.waitForFunction(() => document.body.innerText.includes('Cách đọc kết quả') && document.body.innerText.includes('Hạ Long'), { timeout: 20000 })
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Đánh dấu hoàn thành')).click())
    await page.reload({ waitUntil: 'networkidle0' })
    await page.waitForFunction(() => document.body.innerText.includes('Bạn đã hoàn thành chương này'), { timeout: 10000 })
  })
  await check('Chấm bài tập Chương 1 bài 1', async () => {
    await open('/exercises/ch01-e1')
    await page.waitForSelector('.cm-content', { timeout: 15000 })
    await page.focus('.cm-content')
    await page.keyboard.down('Meta'); await page.keyboard.press('a'); await page.keyboard.up('Meta')
    await page.keyboard.type('SELECT * FROM BRANCHES')
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Kiểm tra kết quả')).click())
    await page.waitForFunction(() => document.body.innerText.includes('Chính xác'), { timeout: 15000 })
  })
  await check('Mobile 390px: menu mở được', async () => {
    await page.setViewport({ width: 390, height: 844 })
    await open('/')
    await page.click('button[aria-label="Mở menu"]')
    await page.waitForSelector('[aria-label="Menu điều hướng"]', { timeout: 5000 })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    if (overflow) {
      const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 6).map((el) => `${el.tagName}.${String(el.className).slice(0, 80)} right=${Math.round(el.getBoundingClientRect().right)}`))
      throw new Error('Trang bị tràn ngang trên mobile: ' + wide.join(' | '))
    }
  })
} finally {
  await browser.close()
}
console.log(results.join('\n'))
const serious = errors
console.log(serious.length ? `\nLỗi console:\n${serious.join('\n')}` : '\nKhông có lỗi console nghiêm trọng.')
process.exit(results.some((r) => r.startsWith('✗')) || serious.length ? 1 : 0)
