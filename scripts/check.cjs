const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const docs = path.resolve(__dirname, '..', 'docs')
const read = name => fs.readFileSync(path.join(docs, name), 'utf8')
const html = read('index.html')
const css = read('style.css')
const js = read('site.js')
const all = [html,css,js].join('\n')
assert(fs.existsSync(path.join(docs,'.nojekyll')))
assert(!/\b(?:src|href|poster)="\//.test(html),'An HTML path starts at the domain root')
assert(!/url\(["']?\//.test(css),'A CSS path starts at the domain root')
assert(!/["']\/[\w./-]+\.(?:mp4|webp|png|svg|jpg|pdf)["']/.test(js),'A JS media path starts at the domain root')
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1])
for(const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(target),target)
const sections = 'home market demand salary path structure sectors hiring mentor services plans practice resume interview library faq'.split(' ')
let previous = -1
for (const id of sections) {
  const i = ids.indexOf(id)
  assert(i > previous, 'Check section order at ' + id)
  previous = i
}
assert(!html.slice(html.indexOf('id="salary"')).includes('pullFrame'))
for (const variant of ['hero','question','answer','demand']) assert(html.includes('pullFrame pull-'+variant))
for(const key of ['899','定金 ¥400','尾款 ¥499','40<small>%','定金 ¥799','首月工资发放后','正职费用试算']) assert(html.includes(key), key)
const files = new Set(Array.from(all.matchAll(/\.\/assets\/([\w./-]+)/g), m=>m[1]))
for (const rel of files) {
  assert(!rel.includes('..'))
  const file = path.join(docs, 'assets', rel)
  assert(fs.statSync(file).isFile() && fs.statSync(file).size>0,rel)
}
for (const rel of ['intro.mp4','samples.pdf','wechat.png','mark.svg']) assert(files.has(rel),rel)
for (let i=1;i<=20;i++) {
  assert(files.has('notes/p'+i+'.jpg'))
  if(i<=10) {
    assert(files.has('notes/v'+i+'.mp4'))
    assert(files.has('notes/c'+i+'.jpg'))
  }
}
console.log('Passed', sections.length, 'sections and', files.size, 'linked assets')
