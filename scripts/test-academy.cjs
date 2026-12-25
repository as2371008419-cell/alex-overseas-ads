// Run from any working directory with node scripts/test-academy.cjs.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { Script } = require('node:vm')
const { buildSync } = require('esbuild')

const academy = path.resolve(__dirname, '../academy')
const questions = path.join(academy, 'questions')
const chapterCodes = { basics:'B', channels:'P', creative:'C', metrics:'M', tracking:'T', optimize:'O' }

// Use the actual engine, without writing a build or changing the process-wide RNG.
const compiled = buildSync({
  entryPoints: [path.join(academy, 'engine.ts')],
  bundle: true, write: false, format: 'cjs', platform: 'node', target: 'node22'
}).outputFiles[0].text
let seed = 20261225
const math = Object.create(Math)
math.random = () => {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
const engine = {exports:{}}
const load = new Script('(function(module,exports,Math){' + compiled + '\n})', {filename:'academy-engine.cjs'})
load.runInThisContext()(engine, engine.exports, math)
const e = engine.exports

const ids = run => run.items.map(item => item.id)
const persist = state => e.restore(JSON.stringify(state))
const wrongIds = state => e.pool.filter(q => state.last[q.id] === -1).map(q => q.id)
const normalize = value => value.normalize('NFKC').replace(/\s+/gu,'').toLowerCase()
function checkText(value, key) {
  assert.equal(typeof value, 'string', key)
  assert(value.trim().length > 0, key + ' is blank')
}

// Cross-check on-disk content against all six chapter selectors and the bundled index.
const files = fs.readdirSync(questions).filter(name => name.endsWith('.json')).sort()
assert.deepEqual(files, Object.keys(chapterCodes).map(name => name + '.json').sort())
const stems = new Map()
for (const [name, code] of Object.entries(chapterCodes)) {
  const rows = JSON.parse(fs.readFileSync(path.join(questions, name + '.json'), 'utf8'))
  assert.equal(rows.length, 50, name)
  assert.deepEqual(e.chapterItems(code), rows, name + ' chapter order')
  rows.forEach((q, index) => {
    const key = code + String(index + 1).padStart(2,'0')
    assert.equal(q.id, key, name)
    assert.deepEqual(e.byId[key], q, key)
    for (const field of ['q','topic','why']) checkText(q[field], key + '.' + field)
    const stem = normalize(q.q).replace(/[。?!.]+$/u,'')
    assert(!stems.has(stem), 'Duplicate question ' + key + ' / ' + stems.get(stem))
    stems.set(stem, key)
    assert(Array.isArray(q.options) && q.options.length === 4, key + ' option count')
    q.options.forEach(opt => checkText(opt, key + ' option'))
    assert.equal(new Set(q.options.map(normalize)).size, 4, key + ' duplicate options')
    assert(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4, key + ' answer index')
    assert(!q.options.map(normalize).includes(normalize(q.why)), key + ' missing explanation')
  })
}
assert.equal(e.pool.length, 300)
assert.equal(Object.keys(e.byId).length, 300)
assert.equal(e.COUNT, 50)
assert.equal(e.PASS, 95)
assert.throws(() => e.makeRun('Empty', [], 1))
assert.throws(() => e.makeRun('Empty', e.pool, 0))

const bank = JSON.stringify(e.pool)
const draws = new Set(), used = new Set(), layouts = new Set()
for (let i = 0; i < 100; i++) {
  const exam = e.makeExam()
  assert(exam.exam && !exam.end && !e.passes(exam))
  assert.equal(exam.items.length, 50)
  assert.equal(new Set(ids(exam)).size, 50)
  draws.add(ids(exam).sort().join(','))
  for (const item of exam.items) {
    assert(e.byId[item.id] && !e.answered(item))
    assert.deepEqual([...item.order].sort(), [0,1,2,3])
    used.add(item.id)
    layouts.add(item.order.join(''))
  }
}
assert.equal(draws.size, 100, 'The same paper was reused')
assert.equal(used.size, 300, 'Some questions were never drawn')
assert.equal(layouts.size, 24, 'Option orders are not shuffled')
assert.equal(JSON.stringify(e.pool), bank, 'Sampling changed the source questions')

// Choose from the displayed options, preserving the original option index.
function choose(state, slot, index, correct) {
  const run = {...state[slot], i:index}
  const item = run.items[index]
  const option = item.order.find(n => (n === e.byId[item.id].correct) === correct)
  return e.answer({...state, [slot]:run}, run, option)
}
function submitExam(state, count) {
  const prior = JSON.stringify([state.last, state.history])
  for (let i = 0; i < 50; i++) state = choose(state, 'exam', i, i < count)
  assert.equal(JSON.stringify([state.last, state.history]), prior, 'Exam updated results before submission')
  assert(!e.passes(state.exam), 'Unsubmitted exam qualified for a certificate')
  for (const item of state.exam.items) {
    assert(Object.keys(item).every(k => ['id','a','flag','order'].includes(k)), 'Feedback in pending answers')
  }
  const result = e.finish(state, state.exam)
  assert.equal(result.exam, undefined)
  const done = result.history[0]
  assert.equal(done.id, state.exam.id)
  assert(done.end)
  assert.equal(e.correctCount(done), count)
  assert.equal(e.points(done), count * 2)
  assert.equal(e.passes(done), count >= 48)
  done.items.forEach((item, i) => assert.equal(result.last[item.id], i < count ? 1 : -1))
  assert.equal(e.finish(result, done), result, 'Double submit duplicated history')
  return result
}

// An in-progress exam, flags and a partially completed practice can coexist.
assert.deepEqual(e.restore(null), e.clean())
const pack = e.chapterItems('M').slice(0,10)
let s = {...e.clean(), read:['M'], practice:e.makeRun('Practice', pack, 10, 'M'), exam:e.makeExam()}
s = choose(s, 'practice', 0, false)
const missed = s.practice.items[0].id
assert.deepEqual(wrongIds(s), [missed])
assert.equal(e.finish(s, s.practice), s, 'Practice accepted missing answers')
assert.equal(e.answer(s, s.practice, e.byId[missed].correct), s, 'Practice answer changed after feedback')
s = choose(s, 'exam', 7, false)
s.exam.items[7].flag = true
const saved = JSON.stringify(s)
s = persist(s)
assert.deepEqual(s, JSON.parse(saved), 'Resume changed questions, order or answers')
assert.equal(s.exam.i, 7)
assert.equal(s.exam.items[7].flag, true)
assert(e.answered(s.exam.items[7]) && !e.right(s.exam.items[7]))
assert.equal(e.answer(s, s.exam, 4), s)
s = choose(s, 'exam', 7, true)
assert(e.right(s.exam.items[7]) && s.exam.items[7].flag)
assert.deepEqual(wrongIds(s), [missed])
assert.equal(s.history.length, 0)
assert.deepEqual(persist(s), s)

for (let i = 1; i < 10; i++) s = choose(s, 'practice', i, true)
s = e.finish(s, s.practice)
assert.equal(s.practice, undefined)
assert.equal(e.correctCount(s.history[0]), 9)
assert(!e.passes(s.history[0]))
s.practice = e.makeRun('Retry', wrongIds(s).map(id => e.byId[id]), 1)
assert(!e.answered(s.practice.items[0]))
s = choose(s, 'practice', 0, true)
s = persist(e.finish(s, s.practice))
assert.deepEqual(wrongIds(s), [])
assert.equal(s.last[missed], 1)
assert.equal(e.correctCount(s.history[1]), 9, 'Corrections rewrote prior practice')
assert.equal(s.exam.i, 7)
assert.deepEqual(s.read, ['M'])

// Submission with skipped questions counts only correct answers.
const partial = choose({...e.clean(), exam:e.makeExam()}, 'exam', 0, true)
const skipped = e.finish(partial, partial.exam)
assert.equal(e.points(skipped.history[0]), 2)
assert.equal(wrongIds(skipped).length, 49)
assert(!e.passes(skipped.history[0]))
for (const n of [0,47,48,50]) {
  const result = persist(submitExam({...e.clean(), exam:e.makeExam()}, n))
  assert.equal(wrongIds(result).length, 50 - n)
  assert.equal(e.passes(result.history[0]), n >= 48)
  assert(!e.passes({...result.history[0], exam:false}), 'Practice granted a certificate')
}
const first = submitExam(s, 48)
const passed = first.history[0]
const next = e.makeExam()
assert.notEqual(next.id, passed.id)
assert.notDeepEqual(ids(next).sort(), ids(passed).sort())
assert.equal(next.items.filter(e.answered).length, 0)
assert(!next.items.some(item => item.flag))
const repeat = persist(submitExam({...first, exam:next}, 47))
assert.deepEqual(repeat.history.filter(e.passes), [passed], 'Retake removed a previous certificate')

// Ignore an invalid saved paper rather than restoring duplicate or malformed items.
for (const mutate of [
  r => r.items.pop(),
  r => { r.items[0].id = r.items[1].id },
  r => { r.items[0].order = [0,0,2,3] },
  r => { r.items[0].a = 8 }
]) {
  const exam = e.makeExam()
  mutate(exam)
  assert.equal(persist({...e.clean(), exam}).exam, undefined)
}
console.log('Academy OK | 6 × 50 questions | 100 exam draws | 0 / 94 / 96 / 100 points | resume, corrections and retakes')
