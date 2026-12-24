// Build a pre-rendered page that can be served from a project subdirectory.
const fs=require('node:fs')
const path=require('node:path')
const {createRequire}=require('node:module')
const {Script}=require('node:vm')
const assert=require('node:assert/strict')
const site=path.resolve(__dirname,'..')
const local=createRequire(path.join(site,'package.json'))
const esbuild=local('esbuild')
const folder=path.join(site,'docs')
const title='Alex的海外投放陪跑'
const publicDir=path.join(folder,'assets')
const files=fs.readdirSync(publicDir,{recursive:true,withFileTypes:true}).filter(d=>d.isFile()&&!d.name.startsWith('.')).map(d=>path.relative(publicDir,path.join(d.parentPath,d.name)).replaceAll(path.sep,'/'))
const head='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="第一份工作，试试海外投放。和 Alex 了解 16 个品类，按城市对比实习、校招和社招的薪资与要求，看简历、投放、面试和 Offer 陪跑实例。"><title>'+title+'</title><link rel="icon" href="./assets/mark.svg">'
const style=['globals.css','Flight.css','Comp.css','Launchpad.css'].map(name=>fs.readFileSync(path.join(site,'app',name),'utf8')).join('\n').replace(/url\((['"]?)\//g,'url($1./assets/')
const prefix='./assets/'
const sources=new Set(files.map(f=>prefix+f))
const known=/(['"`])\/(?!\/)([A-Za-z0-9_./-]+)\1/g
const plugin={name:'relative-assets',setup(builder){
  builder.onLoad({filter:/\/app\/.*\.[jt]sx?$/},args=>{
    const contents=fs.readFileSync(args.path,'utf8').replace(known,(whole,q,f)=>sources.has(prefix+f)?q+prefix+f+q:whole)
    return {loader:path.extname(args.path).slice(1),contents}
  })
}}
async function bundle(server){
  const code=server?
    'import {renderToString} from "react-dom/server";import Home from "./app/page";module.exports=renderToString(<Home/>);':
    'import {hydrateRoot} from "react-dom/client";import Home from "./app/page";hydrateRoot(document.getElementById("root"),<Home/>);'
  const result=await esbuild.build({
    stdin:{contents:code,sourcefile:'entry.tsx',loader:'tsx',resolveDir:site},
    absWorkingDir:site, minify:true, write:false, bundle:true,jsx:'automatic',
    define:{'process.env.NODE_ENV':'"production"'},plugins:[plugin],legalComments:'inline',
    platform:server?'node':'browser',format:server?'cjs':'iife',target:server?'node22':'es2020'
  })
  const output=result.outputFiles[0].text
  if(!server)return output
  const target={exports:{}}
  const render=new Script('(function(module,exports,require){'+output+'\n})',{filename:'static-entry.cjs'}).runInThisContext()
  render(target,target.exports,local)
  return target.exports
}
async function main(){
  const slides=['sectors1.webp','sectors2.webp','sectors3.webp','sectors4.webp','dawn.webp','audition-mobile.jpg','wechat.png'].map(file=>prefix+file)
  for(const src of slides)assert(sources.has(src),'Missing carousel image '+src)
  const [rendered,script]=await Promise.all([bundle(true),bundle(false)])
  assert(['demand','sectors','hiring','services','plans'].every(id=>rendered.includes('id="'+id+'"')))
  const body='<div id="root">'+rendered+'</div>'
  const revision=require('node:crypto').createHash('sha256').update(script).update(style).digest('hex').slice(0,10)
  const doc=head+'<link rel="stylesheet" href="./style.css?v='+revision+'"></head><body>'+body+'<script defer src="./site.js?v='+revision+'"></script></body></html>'
  new Script(script)
  for(const src of slides){
    assert(script.includes(src)||style.includes(src),'Carousel image is not linked: '+src)
  }
  fs.mkdirSync(folder,{recursive:true})
  fs.writeFileSync(path.join(folder,'style.css'),style)
  fs.writeFileSync(path.join(folder,'site.js'),script)
  fs.writeFileSync(path.join(folder,'index.html'),doc)
  console.log('Rendered',Buffer.byteLength(rendered),'bytes of HTML in',folder)
}
main().catch(e=>{console.error(e.stack.slice(-1800));process.exitCode=1})
