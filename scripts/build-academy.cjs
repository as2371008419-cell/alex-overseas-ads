const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/academy')
const script=require('esbuild').buildSync({
  entryPoints:[path.join(root,'academy/site.tsx')],bundle:true,platform:'browser',target:'es2020',format:'iife',
  define:{'process.env.NODE_ENV':'"production"'},jsx:'automatic',write:false,minify:true,charset:'utf8',legalComments:'inline'
}).outputFiles[0].text
const css=fs.readFileSync(path.join(root,'academy/style.css'),'utf8')
const v=require('node:crypto').createHash('sha256').update(script).update(css).digest('hex').slice(0,12)
const head='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><meta name="description" content="Alex 海外投放学院。六章入门课程，300 道含解析练习题，随机抽取 50 道参加考试。通过即可下载个人课程学习证书。"><title>海外投放入门 · Alex 海外投放学院</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 54 54%22%3E%3Crect width=%2254%22 height=%2254%22 rx=%2213%22 fill=%22%231064f1%22/%3E%3Cpath fill=%22white%22 d=%22M6 24L46 9 31 47 24 30 39 16 20 27Z%22/%3E%3C/svg%3E">'
const body='</head><body><div id="root"></div><noscript>请开启 JavaScript 以加载章节和考试。</noscript>'
const end='</body></html>'
fs.writeFileSync(path.join(out,'style.css'),css)
fs.writeFileSync(path.join(out,'site.js'),script)
fs.writeFileSync(path.join(out,'index.html'),head+'<link rel="stylesheet" href="style.css?v='+v+'">'+body+'<script src="site.js?v='+v+'"></script>'+end)
const inline=css.replace(/url\(([\w]+\.webp)\)/g,(_,img)=>'url(data:image/webp;base64,'+fs.readFileSync(path.join(out,img)).toString('base64')+')')
if(process.argv[2])fs.writeFileSync(process.argv[2],head+'<style>'+inline+'</style>'+body+'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>'+end)
console.log('Academy built',v)
