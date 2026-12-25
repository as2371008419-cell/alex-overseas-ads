import basics from './questions/basics.json'
import channels from './questions/channels.json'
import creative from './questions/creative.json'
import metrics from './questions/metrics.json'
import tracking from './questions/tracking.json'
import optimize from './questions/optimize.json'

export const pool=[...basics,...channels,...creative,...metrics,...tracking,...optimize]
export type Question=typeof pool[number]
export const byId=Object.fromEntries(pool.map(q=>[q.id,q])) as Record<string,Question>
export const PASS=95, COUNT=50
export const chapterItems=(code:string)=>pool.filter(x=>x.id.startsWith(code))
export const answered=(i:Item)=>Number.isInteger(i.a)
export const right=(i:Item)=>byId[i.id]?.correct===i.a
export const correctCount=(r:Run)=>r.items.filter(right).length
export const points=(r:Run)=>correctCount(r)*2
export const passes=(r:Run)=>r.exam && !!r.end && r.items.length===COUNT && points(r)>=PASS
export const format=(ts:number,clock=false)=>new Date(ts).toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',...(clock?{hour:'2-digit',minute:'2-digit'}:{})})
export type Item={id:string,order:number[],a?:number,flag?:boolean}
export type Run={id:string,exam:boolean,title:string,chapter?:string,items:Item[],i:number,end?:number,holder?:string}
export type State={last:Record<string,number>,missed:Record<string,Item>,read:string[],practice?:Run,exam?:Run,history:Run[]}
export const KEY='alex.ads.academy.v1'
export const clean=():State=>({last:{},missed:{},read:[],history:[]})
export function shuffle<T>(list:T[]):T[]{
  const result=list.slice()
  for(let n=list.length-1;n>0;n--){
    const pos=Math.floor(Math.random()*(n+1))
    ;[result[n],result[pos]]=[result[pos],result[n]]
  }
  return result
}
export function makeRun(title:string,questions:Question[],count:number,chapter?:string):Run{
  if(questions.length<count||count<=0)throw Error('题目数量不足')
  const items=shuffle(questions).slice(0,count).map(q=>({id:q.id,order:shuffle([0,1,2,3])}))
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,7)
  return {id,title,items,exam:false,i:0,chapter}
}
export const makeExam=()=>({...makeRun('海外投放入门考试',pool,COUNT),exam:true})
function valid(r:Run){
  if(!r?.id||!r.items?.length||!r.items[r.i]||r.items.length>pool.length||(r.exam&&r.items.length!==COUNT))return false
  return new Set(r.items.map(i=>i.id)).size===r.items.length && r.items.every(i=>byId[i.id]&&i.order?.slice().sort().join('')==='0123'&&(i.a===undefined||[0,1,2,3].includes(i.a)))
}
export function restore(source:string|null):State{
  if(!source)return clean()
  const parsed=JSON.parse(source)
  return {
    missed:Object.fromEntries(Object.entries<Item>(parsed.missed||{}).filter(([id,item])=>byId[id]&&id===item?.id&&item.order?.slice().sort().join('')==='0123')),
    last:Object.fromEntries(Object.entries(parsed.last||{}).filter(([k,v])=>byId[k]&&[1,-1].includes(Number(v)))) as Record<string,number>,
    read:Array.isArray(parsed.read)?parsed.read:[],
    history:Array.isArray(parsed.history)?parsed.history.filter((r:Run)=>valid(r)&&r.end):[],
    exam:valid(parsed.exam)&&parsed.exam.exam&&!parsed.exam.end?parsed.exam:undefined,
    practice:valid(parsed.practice)&&!parsed.practice.exam&&!parsed.practice.end?parsed.practice:undefined
  }
}
export function answer(s:State,r:Run,a:number):State{
  const old=r.items[r.i]
  if(!old.order.includes(a)||r.end||(!r.exam&&answered(old)))return s
  const item={...old,a}
  const next={...r,items:r.items.map((v,i)=>i===r.i?item:v)}
  if(r.exam)return {...s,exam:next}
  const missed={...s.missed}
  if(right(item))delete missed[item.id]
  else missed[item.id]=item
  return {...s,practice:next,missed,last:{...s.last,[item.id]:right(item)?1:-1}}
}
export function finish(s:State,r:Run):State{
  if(r.end||!valid(r)||s[r.exam?'exam':'practice']?.id!==r.id)return s
  if(!r.exam&&!r.items.every(answered))return s
  const last={...s.last},missed={...s.missed}
  if(r.exam)r.items.forEach(i=>{
    last[i.id]=right(i)?1:-1
    if(right(i))delete missed[i.id]
    else missed[i.id]=i
  })
  const done={...r,end:Date.now()}
  // Retain all qualifying results, plus the most recent 40 other sessions.
  const history=[done,...s.history].filter((x,i)=>i<40||passes(x))
  return {...s,last,missed,history,[r.exam?'exam':'practice']:undefined}
}
