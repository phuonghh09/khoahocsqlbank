// Kiểm thử E2E đầy đủ: mở trực tiếp dist/index.html (file://) bằng Chrome trên máy và thao tác như người học.
// Bao gồm: chấm toàn bộ bài tập qua giao diện, mọi quiz/kiểm tra cấp độ/cuối khóa, mọi bài học,
// Playground (truy vấn mẫu, cấu trúc bảng, xác nhận lệnh sửa dữ liệu, reset, clear, lịch sử, timeout),
// Thuật ngữ, Bài tập (bộ lọc), Tiến độ, Dashboard, Cài đặt (tên, chế độ tối, cỡ chữ, reset).
// Dùng: npm run build && npm run e2e
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import puppeteer from 'puppeteer-core'

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const FILE = new URL('../dist/index.html', import.meta.url)
// E2E_URL=https://… để kiểm thử trang đã deploy thay vì file dist/index.html trên máy.
const REMOTE = process.env.E2E_URL?.replace(/[#/]+$/, '')
if (!REMOTE && !existsSync(FILE)) throw new Error('Chưa có dist/index.html – hãy chạy npm run build trước.')
const BASE = REMOTE ? REMOTE + '/#' : pathToFileURL(FILE.pathname).href + '#'
// Quy mô khóa học: đọc trực tiếp từ src/data/outline.ts để không phải sửa tay khi thêm chương / cấp độ.
const OUTLINE = readFileSync(new URL('../src/data/outline.ts', import.meta.url), 'utf8')
const CHAPTER_IDS = [...OUTLINE.matchAll(/^\s*c\((\d+),\s*'L\d+'/gm)].map((m) => `ch${m[1].padStart(2, '0')}`)
const LEVEL_IDS = [...OUTLINE.matchAll(/^\s*id: '(L\d+)'/gm)].map((m) => m[1])
const N_CH = CHAPTER_IDS.length
const N_EX = N_CH * 3 // 3 bài tập mỗi chương
const N_FINAL = LEVEL_IDS.length * 6 // 2 câu tổng hợp + 4 câu chương mỗi cấp độ
const N_SAMPLES = 14

const errors = []
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1366, height: 900 })
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console @ ${page.url().split('#')[1]}] ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`[pageerror @ ${page.url().split('#')[1]}] ${e.message}`))

const results = []
const check = async (name, fn) => {
  const t0 = Date.now()
  try {
    const note = await fn()
    results.push(`✓ ${name}${note ? ` – ${note}` : ''} (${((Date.now() - t0) / 1000).toFixed(1)}s)`)
  } catch (e) {
    results.push(`✗ ${name}: ${e.message.split('\n')[0]}`)
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg) }

/* ------------------------------- Helpers ------------------------------- */
/** Tải lại trang hoàn toàn (worker SQLite khởi tạo lại). */
const open = async (path) => {
  await page.goto('about:blank')
  await page.goto(BASE + path, { waitUntil: 'networkidle0' })
}
/** Điều hướng trong app (giữ nguyên worker SQLite và trạng thái bộ nhớ). */
const go = async (path) => {
  await page.evaluate((h) => { location.hash = h }, path)
  await new Promise((r) => setTimeout(r, 300))
}
// innerText trả chữ đã qua CSS (có tiêu đề in hoa) → so khớp không phân biệt hoa thường.
const text = () => page.evaluate(() => document.body.innerText)
const waitText = (s, timeout = 15000) => page.waitForFunction((n) => document.body.innerText.toLowerCase().includes(n.toLowerCase()), { timeout }, s)
const waitNoText = (s, timeout = 15000) => page.waitForFunction((n) => !document.body.innerText.includes(n), { timeout }, s)
const clickBtn = async (label, { exact = false, within } = {}) => {
  const ok = await page.evaluate(
    (label, exact, within) => {
      const root = within ? document.querySelector(within) : document
      const b = [...root.querySelectorAll('button')].find((b) => !b.disabled && (exact ? b.textContent.trim() === label : b.textContent.includes(label)))
      if (!b) return false
      b.click()
      return true
    },
    label,
    exact,
    within,
  )
  assert(ok, `Không tìm thấy nút "${label}"`)
}
const waitBtnEnabled = (label, timeout = 25000) =>
  page.waitForFunction((l) => [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === l && !b.disabled), { timeout }, label)
/** Ghi nội dung vào trình soạn CodeMirror (tránh tự đóng ngoặc/tự gợi ý khi gõ phím). */
// Lấy EditorView của CodeMirror từ DOM (tên thuộc tính nội bộ khác nhau giữa các phiên bản).
const VIEW = `(() => { const el = document.querySelector('.cm-content'); return (el.cmView ?? el.cmTile)?.view ?? (el.closest('.cm-editor').cmView ?? {}).view })()`
const setEditor = async (sql) => {
  await page.waitForSelector('.cm-content', { timeout: 20000 })
  await page.evaluate((sql, VIEW) => {
    const v = eval(VIEW)
    if (!v) throw new Error('Không truy cập được trình soạn SQL')
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: sql } })
  }, sql, VIEW)
}
const editorText = () => page.evaluate((VIEW) => eval(VIEW).state.doc.toString(), VIEW)
/** Chờ nội dung trình soạn thỏa điều kiện (React cập nhật trình soạn sau một nhịp render). */
const waitEditor = async (pred, msg, timeout = 5000) => {
  try {
    await page.waitForFunction((VIEW, src) => { const v = eval(VIEW); return v && new Function('t', 'return ' + src)(v.state.doc.toString()) }, { timeout }, VIEW, pred)
  } catch { throw new Error(msg) }
}
/** Chờ trang ngừng cuộn (scrollY không đổi trong 300ms). */
const waitScrollStop = async () => {
  let last = -1
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 150))
    const y = await page.evaluate(() => scrollY)
    if (y === last) return
    last = y
  }
}
const countLinks = (prefix) => page.evaluate((p) => document.querySelectorAll(`a[href^="${p}"]`).length, prefix)

/** Làm quiz đang hiển thị: lần 1 chọn đáp án đầu để lấy đáp án đúng, lần 2 làm đúng hết. Trả về số câu. */
async function solveQuizPerfectly() {
  await page.waitForSelector('ol > li fieldset input[type=radio]', { timeout: 20000 })
  await page.evaluate(() => document.querySelectorAll('ol > li fieldset').forEach((f) => f.querySelector('input[type=radio]').click()))
  await clickBtn('Nộp bài')
  await waitText('câu đúng (')
  const correct = await page.evaluate(() =>
    [...document.querySelectorAll('ol > li fieldset')].map((f) => [...f.querySelectorAll('label')].findIndex((l) => l.querySelector('svg[aria-label="Đáp án đúng"]'))),
  )
  assert(correct.length > 0 && !correct.includes(-1), `Không xác định được đáp án đúng: ${JSON.stringify(correct)}`)
  await clickBtn('Làm lại')
  await page.waitForFunction(() => document.body.innerText.includes('Nộp bài'), { timeout: 5000 })
  await page.evaluate((c) => [...document.querySelectorAll('ol > li fieldset')].forEach((f, i) => f.querySelectorAll('input[type=radio]')[c[i]].click()), correct)
  await clickBtn('Nộp bài')
  await waitText(`${correct.length}/${correct.length} câu đúng (100%)`)
  return correct.length
}

try {
  /* ------------------------------ Bài tập ------------------------------ */
  await check('Bài tập – bộ lọc cấp độ/độ khó/trạng thái (trước khi làm)', async () => {
    await open('/exercises')
    await waitText('Chương 20')
    const all = await countLinks('#/exercises/ch')
    assert(all === N_EX, `Tổng số bài tập hiển thị = ${all}, kỳ vọng ${N_EX}`)
    await page.select('#ex-level', 'L04')
    await new Promise((r) => setTimeout(r, 300))
    const l4 = await page.evaluate(() => [...document.querySelectorAll('a[href^="#/exercises/ch"]')].map((a) => a.getAttribute('href').slice(13, 17)))
    assert(l4.length === 15 && l4.every((c) => c >= 'ch16'), `Level 04 hiển thị ${l4.length} bài: ${[...new Set(l4)].join(',')}`)
    await page.select('#ex-level', 'all')
    await clickBtn('Thử thách', { within: '[aria-label="Lọc theo độ khó"]' })
    await new Promise((r) => setTimeout(r, 300))
    const ch = await countLinks('#/exercises/ch')
    assert(ch === N_CH, `Lọc "Thử thách" ra ${ch} bài, kỳ vọng ${N_CH}`)
    await clickBtn('Mọi độ khó')
    await clickBtn('Đã đạt', { within: '[aria-label="Lọc theo trạng thái"]' })
    await new Promise((r) => setTimeout(r, 300))
    const passed = await countLinks('#/exercises/ch')
    assert(passed === 0, `Lọc "Đã đạt" khi chưa làm ra ${passed} bài`)
    return `${N_EX} bài; Level 04 = 15; Thử thách = ${N_CH}; Đã đạt = 0`
  })

  await check('Bài tập – Chạy thử, Gợi ý, trả lời sai, lỗi cú pháp, Làm lại (ch07-e1)', async () => {
    await open('/exercises/ch07-e1')
    await page.waitForSelector('.cm-content', { timeout: 20000 })
    await clickBtn('Gợi ý')
    await waitText('Ẩn gợi ý')
    await setEditor('SELECT loan_no FROM LOANS LIMIT 3')
    await clickBtn('Chạy thử')
    await waitText('Thành công')
    await clickBtn('Kiểm tra kết quả')
    await waitText('Chưa đạt')
    await waitText('Xem kết quả kỳ vọng để so sánh')
    await setEditor('SELEC loan_no FROM LOANS')
    await clickBtn('Kiểm tra kết quả')
    await waitText('Câu lệnh bị lỗi')
    await clickBtn('Làm lại')
    await waitEditor("t.startsWith('-- Viết câu SQL của bạn tại đây')", 'Làm lại không đưa trình soạn về mẫu ban đầu')
  })

  const exFails = []
  await check(`Bài tập – chấm đạt cả ${N_EX} bài qua giao diện (dùng lời giải hiển thị trên trang)`, async () => {
    let n = 0
    for (const ch of CHAPTER_IDS) {
      for (const e of [1, 2, 3]) {
        const id = `${ch}-e${e}`
        try {
          await open(`/exercises/${id}`)
          await page.waitForSelector('.cm-content, textarea[aria-label="Câu trả lời của bạn"]', { timeout: 20000 })
          const isSelf = await page.evaluate(() => !!document.querySelector('textarea[aria-label="Câu trả lời của bạn"]'))
          if (isSelf) {
            await page.type('textarea[aria-label="Câu trả lời của bạn"]', 'Câu trả lời thử')
            await clickBtn('Nộp & so sánh đáp án mẫu')
            await waitText('Đáp án mẫu')
          } else {
            await clickBtn('Xem lời giải')
            await waitText('Lời giải tham khảo')
            const sol = await page.evaluate(() => {
              const fig = [...document.querySelectorAll('figure')].find((f) => f.textContent.includes('Lời giải tham khảo'))
              return fig.querySelector('pre code').textContent
            })
            await setEditor(sol)
            await waitBtnEnabled('Kiểm tra kết quả')
            await clickBtn('Kiểm tra kết quả')
            await page.waitForFunction(() => /Chính xác|Chưa đạt|Câu lệnh bị lỗi/.test(document.body.innerText), { timeout: 20000 })
            const t = await text()
            if (!t.includes('Chính xác')) throw new Error(t.includes('Câu lệnh bị lỗi') ? 'lời giải bị lỗi khi chạy' : 'chấm "Chưa đạt"')
          }
          n++
        } catch (err) {
          exFails.push(`${id}: ${err.message.split('\n')[0]}`)
        }
      }
    }
    assert(exFails.length === 0, exFails.join(' | '))
    return `${n}/${N_EX} bài đạt`
  })

  await check('Bài tập – bộ lọc trạng thái sau khi làm', async () => {
    await open('/exercises')
    await waitText('Chương 20')
    await clickBtn('Đã đạt', { within: '[aria-label="Lọc theo trạng thái"]' })
    await new Promise((r) => setTimeout(r, 300))
    const passed = await countLinks('#/exercises/ch')
    await clickBtn('Chưa đạt', { within: '[aria-label="Lọc theo trạng thái"]' })
    await new Promise((r) => setTimeout(r, 300))
    const todo = await countLinks('#/exercises/ch')
    assert(passed === N_EX && todo === 0, `Đã đạt = ${passed}, Chưa đạt = ${todo}`)
    return `Đã đạt = ${N_EX}, Chưa đạt = 0`
  })

  /* -------------------------------- Quiz -------------------------------- */
  await check(`Quiz – làm đúng 100% cả ${N_CH} bài kiểm tra nhanh của chương`, async () => {
    let total = 0
    for (const ch of CHAPTER_IDS) {
      await open(`/quiz/${ch}`)
      total += await solveQuizPerfectly()
    }
    return `${total} câu`
  })

  await check('Kiểm tra cấp độ – nút "Đề khác" đổi bộ câu hỏi; làm thiếu thì "Chưa đạt"', async () => {
    await open('/quiz/level-L01')
    await page.waitForSelector('ol > li fieldset legend', { timeout: 20000 })
    const before = await page.evaluate(() => [...document.querySelectorAll('ol > li fieldset legend')].map((l) => l.textContent).join('|'))
    await clickBtn('Đề khác')
    await new Promise((r) => setTimeout(r, 500))
    const after = await page.evaluate(() => [...document.querySelectorAll('ol > li fieldset legend')].map((l) => l.textContent).join('|'))
    assert(before !== after, 'Bộ câu hỏi không đổi')
    await page.evaluate(() => document.querySelector('ol > li fieldset input[type=radio]').click())
    await clickBtn('Nộp bài')
    await waitText('Chưa đạt ngưỡng 70%')
  })

  await check(`Kiểm tra cấp độ – đạt 100% cả ${LEVEL_IDS.length} level`, async () => {
    const sizes = []
    for (const l of LEVEL_IDS) {
      await open(`/quiz/level-${l}`)
      sizes.push(await solveQuizPerfectly())
      await waitText('Chúc mừng, bạn đã đạt!')
    }
    return `số câu: ${sizes.join(', ')}`
  })

  await check(`Bài đánh giá cuối khóa – ${N_FINAL} câu, đạt 100%`, async () => {
    await open('/quiz/final-exam')
    const n = await solveQuizPerfectly()
    assert(n === N_FINAL, `Bài cuối khóa có ${n} câu, kỳ vọng ${N_FINAL}`)
    await waitText('Chúc mừng, bạn đã đạt!')
  })

  /* ------------------------------- Bài học ------------------------------ */
  const lessonFails = []
  await check(`Bài học – ${N_CH} chương: mọi ví dụ tự chạy không lỗi, đánh dấu hoàn thành`, async () => {
    let examples = 0
    for (const ch of CHAPTER_IDS) {
      try {
        await open(`/lessons/${ch}`)
        await waitText('12. Tóm tắt', 20000)
        await page.waitForFunction(() => !document.body.innerText.includes('Đang chạy trên BANK_DEMO'), { timeout: 30000 })
        const t = await text()
        if (/Lỗi SQL|Không chạy được truy vấn/.test(t)) throw new Error('có ví dụ báo lỗi')
        examples += (t.match(/Thành công/g) ?? []).length
        await clickBtn('Đánh dấu hoàn thành')
        await waitText('Bạn đã hoàn thành chương này')
      } catch (err) {
        lessonFails.push(`${ch}: ${err.message.split('\n')[0]}`)
      }
    }
    assert(lessonFails.length === 0, lessonFails.join(' | '))
    return `${examples} ví dụ chạy thành công`
  })

  /* ----------------------- Tiến độ / Dashboard / Giáo trình ----------------------- */
  await check('Bài học – mục lục: bấm cuộn tới đúng phần (không ra 404), highlight theo vị trí cuộn', async () => {
    await open('/lessons/ch07')
    await page.waitForSelector('nav[aria-label="Mục lục bài học"] a', { timeout: 20000 })
    const active = () => page.evaluate(() => document.querySelector('nav[aria-label="Mục lục bài học"] a[aria-current]')?.getAttribute('href'))
    assert((await active()) === '#muc-tieu', `Đầu trang highlight ${await active()}`)
    const ids = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label="Mục lục bài học"] a')].map((a) => a.getAttribute('href').slice(1)))
    assert(ids.length === 11, `Mục lục có ${ids.length} mục`)
    for (const id of ids) {
      await page.click(`nav[aria-label="Mục lục bài học"] a[href="#${id}"]`)
      await new Promise((r) => setTimeout(r, 50))
      assert((await active()) === '#' + id, `Bấm "${id}" nhưng mục lục không sáng ngay mục đó (đang sáng ${await active()})`)
      await waitScrollStop()
      const st = await page.evaluate((id) => ({ hash: location.hash, top: Math.round(document.getElementById(id).getBoundingClientRect().top), notFound: document.body.innerText.includes('Không tìm thấy trang') }), id)
      assert(st.hash === '#/lessons/ch07' && !st.notFound, `Bấm "${id}" đổi trang thành ${st.hash}`)
      const atBottom = await page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
      assert(atBottom || Math.abs(st.top - 96) < 30, `Bấm "${id}": phần đích ở ${st.top}px, không ở đầu màn hình`)
      if (!atBottom) assert((await active()) === '#' + id, `Bấm "${id}" nhưng highlight ${await active()}`)
    }
    // Cuộn tay: highlight đổi theo
    await page.evaluate(() => window.scrollTo({ top: document.getElementById('cu-phap').offsetTop + 200 - 0, behavior: 'instant' }))
    await page.evaluate(() => { const el = document.getElementById('cu-phap'); window.scrollBy({ top: el.getBoundingClientRect().top - 100, behavior: 'instant' }) })
    await new Promise((r) => setTimeout(r, 300))
    assert((await active()) === '#cu-phap', `Cuộn tới Cú pháp nhưng highlight ${await active()}`)
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await new Promise((r) => setTimeout(r, 300))
    assert((await active()) === '#tom-tat', `Cuối trang nhưng highlight ${await active()}`)
    // Khung "Tiến độ bài học": link Bài 1 và Kiểm tra nhanh
    await page.evaluate(() => [...document.querySelectorAll('aside a')].find((a) => a.textContent.trim() === 'Bài 1').click())
    await waitScrollStop()
    assert((await page.evaluate(() => location.hash)) === '#/lessons/ch07', 'Link "Bài 1" làm đổi trang')
    return `${ids.length} mục`
  })

  await check(`Tiến độ – điểm tổng hợp 100/100, ${N_CH}/${N_CH} chương`, async () => {
    await open('/progress')
    await waitText('Điểm tổng hợp')
    const t = await text()
    assert(/Điểm tổng hợp\s*100\s*\/100/i.test(t), 'Điểm tổng hợp không phải 100: ' + (t.match(/Điểm tổng hợp[\s\S]{0,30}/i) ?? [''])[0].replace(/\s+/g, ' '))
    assert(new RegExp(`Hoàn thành chương\\s*${N_CH}\\/${N_CH}`, 'i').test(t), `Không hiển thị ${N_CH}/${N_CH} chương`)
  })

  await check(`Dashboard – hoàn thành ${N_CH} chương, quiz TB 100%, ${N_EX} bài tập đạt`, async () => {
    await open('/')
    await waitText(`Bạn đã hoàn thành toàn bộ ${N_CH} chương!`)
    const t = await text()
    assert(/Điểm quiz TB\s*100%/i.test(t), 'Điểm quiz TB không phải 100%')
    assert(new RegExp(`Bài tập đạt\\s*${N_EX}`, 'i').test(t), `Bài tập đạt không phải ${N_EX}`)
    assert(t.includes(`trên tổng số ${N_EX} bài tập chương`), 'Sai tổng số bài tập')
  })

  await check('Giáo trình – trạng thái hoàn thành và điểm kiểm tra cấp độ', async () => {
    await open('/curriculum')
    await waitText('Level 04')
    await clickBtn('Mở tất cả')
    await new Promise((r) => setTimeout(r, 300))
    const t = await text()
    const best = (t.match(/Cao nhất/g) ?? []).length
    assert(best >= 4, `Chỉ thấy ${best} điểm "Cao nhất" của kiểm tra cấp độ`)
    assert(t.includes(`Điểm cao nhất ${N_FINAL}/${N_FINAL}`), `Không thấy điểm bài cuối khóa ${N_FINAL}/${N_FINAL}`)
  })

  /* ------------------------------ Thuật ngữ ----------------------------- */
  await check('Thuật ngữ – tìm không dấu, lọc nhóm, không có kết quả', async () => {
    await open('/glossary')
    await page.waitForSelector('#glossary-search')
    await page.type('#glossary-search', 'khoa ngoai')
    await waitText('Khóa ngoại (Foreign Key – FK)')
    await page.$eval('#glossary-search', (el) => el.select())
    await page.keyboard.press('Backspace')
    assert((await page.$eval('#glossary-search', (el) => el.value)) === '', 'Không xóa được ô tìm kiếm')
    await clickBtn('Ngân hàng', { within: '[aria-label="Lọc theo nhóm"]' })
    await waitText('DPD')
    assert(!(await text()).includes('Khóa ngoại (Foreign Key'), 'Lọc nhóm Ngân hàng vẫn hiện thuật ngữ Database')
    await clickBtn('Tất cả', { within: '[aria-label="Lọc theo nhóm"]' })
    await page.type('#glossary-search', 'xyzkhongcotu')
    await waitText('0 kết quả')
  })

  /* ------------------------------ Playground ----------------------------- */
  await check('Playground – tab Cấu trúc: số dòng bảng, mô tả cột, nút "Đếm số dòng"', async () => {
    await open('/playground')
    await waitBtnEnabled('Chạy')
    await page.waitForFunction(() => document.querySelector('#table-select')?.textContent.includes('1.000 dòng'), { timeout: 10000 })
    await page.select('#table-select', 'ACCOUNTS')
    await waitText('account_no')
    await clickBtn('Đếm số dòng')
    await waitEditor("t.includes('FROM ACCOUNTS')", 'Nút Đếm số dòng không điền câu lệnh')
    await clickBtn('Chạy', { exact: true })
    await page.waitForFunction(() => /so_dong[\s\S]*1\.?500/.test(document.body.innerText), { timeout: 10000 })
  })

  await check(`Playground – tab Truy vấn mẫu: chọn và chạy cả ${N_SAMPLES} truy vấn`, async () => {
    await clickBtn('Truy vấn mẫu')
    const titles = await page.evaluate(() => [...document.querySelectorAll('[role=tablist] ~ div ul li button')].map((b) => b.querySelector('div.text-sm')?.textContent ?? ''))
    assert(titles.length === N_SAMPLES, `Có ${titles.length} truy vấn mẫu`)
    for (let i = 0; i < titles.length; i++) {
      await clickBtn('Xóa', { exact: true })
      await waitEditor("t === ''", 'Clear không xóa trình soạn')
      await waitText('Kết quả truy vấn sẽ hiển thị ở đây')
      await page.evaluate((i) => document.querySelectorAll('[role=tablist] ~ div ul li button')[i].click(), i)
      await waitEditor("t.length > 0", `Chọn truy vấn mẫu "${titles[i]}" không nạp câu lệnh`)
      await clickBtn('Chạy', { exact: true })
      await page.waitForFunction(() => /Thành công|Lỗi SQL|Không chạy được/.test(document.body.innerText), { timeout: 10000 })
      const t = await text()
      if (!t.includes('Thành công')) throw new Error(`Truy vấn mẫu "${titles[i]}" lỗi`)
    }
    return `${N_SAMPLES}/${N_SAMPLES} chạy thành công`
  })

  await check('Playground – lệnh sửa dữ liệu: hộp xác nhận (Hủy / Vẫn chạy), cảnh báo, Khôi phục dữ liệu', async () => {
    const q = "SELECT branch_name FROM BRANCHES WHERE branch_id = 1;"
    await setEditor("UPDATE BRANCHES SET branch_name = 'TEN_TAM_THOI' WHERE branch_id = 1;")
    await clickBtn('Chạy', { exact: true })
    await waitText('Câu lệnh sẽ thay đổi dữ liệu')
    await clickBtn('Hủy', { within: 'dialog[open]' })
    await setEditor(q)
    await clickBtn('Chạy', { exact: true })
    await waitText('Chi nhánh Hoàn Kiếm')
    await setEditor("UPDATE BRANCHES SET branch_name = 'TEN_TAM_THOI' WHERE branch_id = 1;")
    await clickBtn('Chạy', { exact: true })
    await waitText('Câu lệnh sẽ thay đổi dữ liệu')
    await clickBtn('Vẫn chạy', { within: 'dialog[open]' })
    await waitText('Database đã bị thay đổi')
    await waitText('1 dòng bị thay đổi')
    await setEditor(q)
    await clickBtn('Chạy', { exact: true })
    await waitText('TEN_TAM_THOI')
    await clickBtn('Khôi phục dữ liệu', { exact: true })
    await waitText('Khôi phục dữ liệu gốc?')
    await clickBtn('Khôi phục', { exact: true, within: 'dialog[open]' })
    await waitText('Đã khôi phục database BANK_DEMO về dữ liệu gốc.')
    await setEditor(q)
    await clickBtn('Chạy', { exact: true })
    await waitText('Chi nhánh Hoàn Kiếm')
    assert(!(await text()).includes('TEN_TAM_THOI'), 'Reset không khôi phục dữ liệu')
  })

  await check('Playground – nút Xóa', async () => {
    await clickBtn('Xóa', { exact: true })
    await waitEditor("t === ''", 'Trình soạn chưa trống')
    await waitText('Kết quả truy vấn sẽ hiển thị ở đây')
  })

  await check('Playground – tab Lịch sử: ghi nhận, nạp lại câu lệnh, Xóa lịch sử', async () => {
    await setEditor('SELECT * FROM KHONG_CO_BANG;')
    await clickBtn('Chạy', { exact: true })
    await waitText('Lỗi SQL')
    await clickBtn('Lịch sử')
    await waitText('Xóa lịch sử')
    const t = await text()
    assert(t.includes('KHONG_CO_BANG') && t.includes('Lỗi') && t.includes('Thành công'), 'Lịch sử thiếu câu lệnh lỗi/thành công')
    await clickBtn('Xóa', { exact: true })
    await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('KHONG_CO_BANG')).click())
    await waitEditor("t.includes('KHONG_CO_BANG')", 'Bấm vào lịch sử không nạp lại câu lệnh')
    await clickBtn('Xóa lịch sử')
    await waitText('Chưa có truy vấn nào')
  })

  await check('Playground – câu lệnh chạy quá lâu bị dừng sau 8 giây, sau đó vẫn chạy tiếp được', async () => {
    await setEditor('WITH RECURSIVE dem(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM dem)\nSELECT COUNT(*) FROM dem;')
    await clickBtn('Chạy', { exact: true })
    await waitText('Truy vấn chạy quá 8 giây', 20000)
    await waitBtnEnabled('Chạy')
    await setEditor('SELECT COUNT(*) AS so_kh FROM CUSTOMERS;')
    await clickBtn('Chạy', { exact: true })
    await page.waitForFunction(() => /so_kh[\s\S]*1\.?000/.test(document.body.innerText), { timeout: 20000 })
  })

  await check('Playground – nút "Playground" trên khối SQL của bài học mở câu lệnh sang Playground', async () => {
    await open('/lessons/ch06')
    await waitText('12. Tóm tắt', 20000)
    const sql = await page.evaluate(() => {
      const b = document.querySelector('button[aria-label="Mở trong SQL Playground"]')
      const code = b.closest('figure').querySelector('pre code').textContent
      b.click()
      return code
    })
    await waitText('Phòng thực hành SQL')
    await page.waitForSelector('.cm-content', { timeout: 20000 })
    assert((await editorText()) === sql, 'Câu lệnh trong Playground khác câu lệnh của bài học')
  })

  /* ------------------------------- Cài đặt ------------------------------ */
  await check('Cài đặt – lưu tên hiển thị, Dashboard chào theo tên', async () => {
    await open('/settings')
    await page.click('#settings-name', { clickCount: 3 })
    await page.type('#settings-name', 'Học viên Test')
    await clickBtn('Lưu', { exact: true })
    await waitText('Đã lưu tên hiển thị.')
    await open('/')
    await waitText(', Học viên Test')
  })

  await check('Cài đặt – chế độ tối và cỡ chữ áp dụng ngay và giữ sau khi tải lại', async () => {
    await open('/settings')
    const base = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))
    await clickBtn('Tối', { exact: true })
    await clickBtn('Lớn', { exact: true })
    await new Promise((r) => setTimeout(r, 300))
    let s = await page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), font: document.documentElement.dataset.font, px: parseFloat(getComputedStyle(document.documentElement).fontSize) }))
    assert(s.dark && s.font === 'lg' && s.px > base, `Sau khi chọn: ${JSON.stringify(s)} (gốc ${base}px)`)
    await page.reload({ waitUntil: 'networkidle0' })
    s = await page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), font: document.documentElement.dataset.font }))
    assert(s.dark && s.font === 'lg', `Sau khi tải lại: ${JSON.stringify(s)}`)
    await clickBtn('Sáng', { exact: true })
    await clickBtn('Vừa', { exact: true })
    await new Promise((r) => setTimeout(r, 300))
    s = await page.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), font: document.documentElement.dataset.font }))
    assert(!s.dark && s.font === 'md', `Không trở về sáng/vừa: ${JSON.stringify(s)}`)
    return `cỡ chữ ${base}px → lớn hơn`
  })

  await check('Cài đặt – tắt cảnh báo lệnh sửa dữ liệu; khôi phục dữ liệu từ trang Cài đặt', async () => {
    await open('/settings')
    await page.evaluate(() => [...document.querySelectorAll('label')].find((l) => l.textContent.includes('Cảnh báo trước khi chạy')).querySelector('input').click())
    await go('/playground')
    await waitBtnEnabled('Chạy')
    await setEditor("UPDATE BRANCHES SET branch_name = 'TEN_TAM_THOI' WHERE branch_id = 1;")
    await clickBtn('Chạy', { exact: true })
    await waitText('1 dòng bị thay đổi')
    assert(!(await text()).includes('Câu lệnh sẽ thay đổi dữ liệu'), 'Vẫn hiện hộp xác nhận dù đã tắt')
    await go('/settings')
    await waitText('Khôi phục dữ liệu Playground')
    await clickBtn('Khôi phục dữ liệu', { exact: true })
    await clickBtn('Khôi phục', { exact: true, within: 'dialog[open]' })
    await waitText('Database BANK_DEMO trong Playground đã được khôi phục về dữ liệu gốc.')
    await page.evaluate(() => [...document.querySelectorAll('label')].find((l) => l.textContent.includes('Cảnh báo trước khi chạy')).querySelector('input').click())
    await go('/playground')
    await waitBtnEnabled('Chạy')
    await setEditor('SELECT branch_name FROM BRANCHES WHERE branch_id = 1;')
    await clickBtn('Chạy', { exact: true })
    await waitText('Chi nhánh Hoàn Kiếm')
  })

  await check('Cài đặt – Xóa toàn bộ tiến độ đưa mọi thứ về 0', async () => {
    await open('/settings')
    await clickBtn('Xóa tiến độ')
    await waitText('Xóa toàn bộ tiến độ?')
    await clickBtn('Xóa vĩnh viễn', { within: 'dialog[open]' })
    await waitText('Đã xóa toàn bộ tiến độ học tập trên thiết bị này.')
    await open('/progress')
    await waitText('Điểm tổng hợp')
    const t = await text()
    assert(/Điểm tổng hợp\s*0\s*\/100/i.test(t) && new RegExp(`Hoàn thành chương\\s*0\\/${N_CH}`, 'i').test(t), 'Tiến độ chưa về 0')
    await open('/')
    await page.waitForSelector('#learner-name', { timeout: 10000 })
    assert((await page.$eval('#learner-name', (el) => el.value)) === '', 'Tên học viên chưa bị xóa')
  })
} finally {
  await browser.close()
}

console.log(results.join('\n'))
console.log(errors.length ? `\nLỗi console (${errors.length}):\n${[...new Set(errors)].slice(0, 15).join('\n')}` : '\nKhông có lỗi console.')
const failed = results.filter((r) => r.startsWith('✗')).length
console.log(`\n${results.length - failed}/${results.length} nhóm kiểm thử đạt.`)
process.exit(failed || errors.length ? 1 : 0)
