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
const sections = 'home market demand sectors creative path salary hiring structure services plans'.split(' ')
let previous = -1
for (const id of sections) {
  const i = ids.indexOf(id)
  assert(i > previous, 'Check section order at ' + id)
  previous = i
}
assert(!html.slice(html.indexOf('id="sectors"')).includes('pullFrame'))
for (const variant of ['hero','question','answer','demand']) assert(html.includes('pullFrame pull-'+variant))
for(const key of ['899','定金 ¥400','尾款 ¥499','40<small>%','定金 ¥799','首月工资发放后','正职费用试算']) assert(html.includes(key), key)
const files = new Set(Array.from(all.matchAll(/\.\/assets\/([\w./-]+)/g), m=>m[1]))
for (const rel of files) {
  assert(!rel.includes('..'))
  const file = path.join(docs, 'assets', rel)
  assert(fs.statSync(file).isFile() && fs.statSync(file).size>0,rel)
}
for(const name of ['intro.mp4','samples.pdf','wechat.png','mark.svg','jobs.xlsx','stride.webp','dawn.webp'])assert(files.has(name),name)
for(const id of ['practice','resume','interview','faq','library'])assert(!ids.includes(id),id)
assert(!html.includes('想先试一遍'))
assert.equal((html.match(/class="spot"/g)||[]).length,5)
assert.equal((html.match(/class="kindGroup"/g)||[]).length,4)
assert.equal((html.match(/<div class="sectorOptions"[^>]+>(.*?)<\/button><\/div>/g)||[]).length,4)
const jobs=require('../app/jobs.json')
assert.equal(jobs.length,86)
assert.equal(new Set(jobs.map(r=>r.url)).size,jobs.length)
assert.equal(new Set(jobs.map(r=>r.city)).size,14)
assert.equal(new Set(jobs.map(r=>r.category)).size,16)
for(const [track,count] of Object.entries({'校招':15,'社招':39,'实习':32})){
  assert.equal(jobs.filter(r=>r.track===track).length,count)
}
const interns=jobs.filter(r=>r.track==='实习')
assert(html.includes('href="#internships"')&&html.includes('href="./assets/jobs.xlsx?v=boss32"'))
assert.equal(new Set(interns.map(r=>r.city)).size,6)
assert.equal(new Set(interns.map(r=>r.company)).size,21)
assert.equal(new Set(interns.map(r=>[r.company,r.city,r.role].join('/'))).size,interns.length)
assert.equal(interns.filter(r=>r.url.includes('/job_detail/')).length,20)
for(const [kind,count] of Object.entries({'直接投放':14,'数据与运营':9,'投放创意':9})){
  assert.equal(interns.filter(r=>r.kind===kind).length,count)
}
for(const j of interns){
  assert.equal(j.source,'BOSS直聘')
  assert(['1000-9999人','10000人以上'].includes(j.size))
  for(const link of [j.url,j.evidence,j.sizeSource]) assert.match(link,/^https:\/\/(www|m)\.zhipin\.com\/(job_detail|zhaopin)\//)
}
for(const j of jobs){
  assert(j.payMin>0 && j.payMax>=j.payMin && j.requirements.length>=2 && j.company && j.education && j.experience,j.url)
  assert.equal(j.unit,j.track==='实习'?'元/天':'元/月')
  assert(j.months===null || (j.unit==='元/月' && j.months>=12))
  assert.equal(new URL(j.url).protocol,'https:')
}
assert.equal(jobs.filter(j=>j.months).length,30)
assert.equal(fs.readFileSync(path.join(docs,'assets/jobs.xlsx')).subarray(0,2).toString(),'PK')
const market=require('../app/salary.json')
assert.equal(market.length,120)
assert.equal(Math.round(market.reduce((a,r)=>a+(r[4]+r[5])*500,0)/market.length),16538)
console.log('Passed', sections.length, 'section anchors,', files.size, 'assets and', jobs.length, 'individual job profiles')
