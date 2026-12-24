"use client"
import {useState, useEffect, useRef} from "react"
import {ArrowUpRight, ChevronLeft, ChevronRight, ChevronDown, Download, Plus, Search} from "lucide-react"

type Job={company:string;role:string;city:string;category:string;track:string;payMin:number;payMax:number;unit:string;months:number|null;experience:string;education:string;period:string;requirements:string[];url:string;source:string;note:string}
type Preset={category:string;track?:string}
const fmt=(n:number)=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})
function range(r:Job,factor=1){
  const lo=fmt(r.payMin*factor), hi=fmt(r.payMax*factor)
  return lo===hi?lo:lo+'–'+hi
}
const annual=(r:Job)=>r.unit==='元/月' && r.months ? '约 '+range(r,r.months/10000)+' 万/年' : ''
const average=(rows:Job[])=>fmt(Math.round(rows.reduce((s,r)=>s+(r.payMin+r.payMax)/2,0)/rows.length))
function choices(rows:Job[],field:'category'|'city'){
  return Array.from(new Set(rows.map(r=>r[field]))).sort((a,b)=>rows.filter(r=>r[field]===b).length-rows.filter(r=>r[field]===a).length)
}

export default function JobBrowser({preset,rows}:{preset:Preset;rows:Job[]}){
  const [track,setTrack]=useState('')
  const [city,setCity]=useState('')
  const [cat,setCat]=useState('')
  const [keyword,setKeyword]=useState('')
  const [page,toPage]=useState(0)
  const [show,expand]=useState<string[]>([])
  const section=useRef<HTMLElement>(null)
  const per=5
  const cities=choices(rows,'city'),categories=choices(rows,'category')
  function reset(next:Preset={category:''}){
    setTrack(next.track||'');setCat(next.category);setCity('');setKeyword('');toPage(0);expand([])
  }
  useEffect(()=>{reset(preset)},[preset])
  const matches=rows.filter(r=>(!track||track===r.track)&&(!city||city===r.city)&&(!cat||r.category===cat)&&[r.company,r.role,r.city,r.category,r.experience,r.education,...r.requirements].join(' ').toLowerCase().includes(keyword.trim().toLowerCase()))
  const pages=Math.ceil(matches.length/per)
  const visible=matches.slice(page*per,(page+1)*per)
  const monthly=matches.filter(r=>r.unit==='元/月')
  const daily=matches.filter(r=>r.unit==='元/天')
  const all=!!visible.length&&visible.every(r=>show.includes(r.url))
  function changePage(p:number){
    toPage(p);expand([])
    const node=section.current?.querySelector(".jobTools")
    if(node)node.scrollIntoView({behavior:'instant',block:'start'})
  }
  return <section className="deck jobSection" id="hiring" ref={section}>
    <div className="eyeline">06　/　薪资与招聘要求</div>
    <h2 className="display">你想去哪座城市，<br/>做哪一类投放？</h2>
    <p className="subline">{cities.length} 座城市，{categories.length} 个方向，{rows.length} 份招聘样本。点开公司看要求和出处。这里包含往期岗位，与上方 120 条市场报价分开统计。</p>
    <div className="jobTools">
      <div className="jobShortcuts" aria-label="快捷比较">
        <span>试试这样比</span>
        <button onClick={()=>{reset();setCity('广州');setKeyword('三七互娱')}}>三七互娱 · 校招与社招</button>
        <button onClick={()=>{reset();setKeyword('引力传媒')}}>短剧 · 北京与杭州</button>
        <button onClick={()=>{reset({category:'品牌出海',track:'校招'});setCity('深圳')}}>深圳 · 硬件品牌校招</button>
      </div>
      <div className="rolesTabs" role="group" aria-label="按招聘类型筛选">
        {['','校招','社招','实习'].map(t=><button key={t} aria-pressed={track===t} onClick={()=>{setTrack(t);toPage(0);expand([])}}>{t||'全部'}<small>{t?rows.filter(r=>r.track===t).length:rows.length}</small></button>)}
      </div>
      <div className="jobSelectors">
        <label><select value={city} aria-label="按城市筛选" onChange={e=>{setCity(e.target.value);toPage(0);expand([])}}>
          <option value="">全部城市</option>{cities.map(c=><option key={c}>{c}</option>)}
        </select><ChevronDown/></label>
        <label><select value={cat} aria-label="按品类筛选" onChange={e=>{setCat(e.target.value);toPage(0);expand([])}}>
          <option value="">全部品类</option>{categories.map(c=><option key={c}>{c}</option>)}
        </select><ChevronDown/></label>
        <label className="searchJobs"><Search/><input type="search" placeholder="搜公司、岗位或技能" value={keyword} aria-label="搜索公司、岗位或技能" onChange={e=>{setKeyword(e.target.value);toPage(0);expand([])}}/></label>
        <button type="button" className="clearJobs" onClick={()=>reset()}>重置</button>
      </div>
    </div>
    <div className="jobInsight">
      <div aria-live="polite"><b>{matches.length} 份匹配</b>
        {monthly.length>1&&<span>{monthly.length} 份月薪中点均值 <b>¥{average(monthly)}</b></span>}
        {daily.length>1&&<span>{daily.length} 份日薪中点均值 <b>¥{average(daily)}</b></span>}
      </div>
      {visible.length>0&&<button onClick={()=>expand(all?[]:visible.map(r=>r.url))}>{all?'收起本页要求':'展开本页要求'}</button>}
    </div>
    <div className="vacancyTable">
      {visible.map((j,i)=>{
        const opened=show.includes(j.url)
        const full=annual(j)
        return <article className="vacancy" key={j.url}>
          <button className="vacancyRow" aria-expanded={opened} aria-controls={'job-'+i} onClick={()=>expand(opened?show.filter(u=>u!==j.url):[...show,j.url])}>
            <span className="vCompany"><b>{j.company}</b><small>{j.track} · {j.city} · {j.category}</small></span>
            <span className="vRole"><b>{j.role}</b><small>{j.experience} · {j.education==="不限"?"学历不限":j.education==="未注明"?"学历未注明":j.education}</small></span>
            <span className="vMoney"><b>{range(j)} <em>{j.unit}</em></b><small>{full?j.months+' 薪 · '+full:j.unit==='元/天'?'按出勤天数计':'未注明薪数'}</small></span>
            <Plus className="disclosure" size={21}/>
          </button>
          <div id={'job-'+i} className="jobDetail" hidden={!opened}>
            <div><h4>工作内容和招聘要求</h4><ul>{j.requirements.map(x=><li key={x}>{x}</li>)}</ul></div>
            <div><h4>{j.period}</h4>{j.note&&<p>{j.note}</p>}<a href={j.url} rel="noreferrer" target="_blank">查看原文 · {j.source} <ArrowUpRight size={15}/></a></div>
          </div>
        </article>
      })}
      {!matches.length&&<div className="noJobs"><p>这组条件暂时没有样本。换个城市，或放宽品类试试。</p><button onClick={()=>reset()}>查看全部岗位</button></div>}
    </div>
    <div className="jobFoot">
      <a href="/jobs.xlsx" download="Alex-海外投放招聘样本.xlsx"><Download size={17}/>下载完整招聘表</a>
      {pages>1&&<div><button aria-label="上一页岗位" onClick={()=>changePage(page-1)} disabled={page===0}><ChevronLeft/></button><span>{page+1} / {pages}</span><button aria-label="下一页岗位" disabled={page===pages-1} onClick={()=>changePage(page+1)}><ChevronRight/></button></div>}
    </div>
    <p className="fine">2026 年 12 月整理。月薪与实习日薪分开计算，筛选结果仅代表匹配到的样本。年包按月薪区间乘标注薪数估算，浮动绩效和实际发放以书面 Offer 为准。部分岗位按企业业务归类，招聘原文或职位卡片可能已下架或需登录。</p>
  </section>
}
