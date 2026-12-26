"use client"
import {useState, useEffect, useRef} from "react"
import {ArrowUpRight, ChevronLeft, ChevronRight, ChevronDown, Download, Plus, Search} from "lucide-react"

type Job={company:string;role:string;city:string;category:string;track:string;payMin:number;payMax:number;unit:string;months:number|null;experience:string;education:string;period:string;requirements:string[];url:string;source:string;note:string;kind?:string;size?:string;evidence?:string;sizeSource?:string}
type Preset={category:string;track?:string}
const workbook='/jobs.xlsx'+'?v=boss32'
const detailLink=(r:Job)=>r.url.includes('/job_detail/')
const sizeLabel=(size:string)=>size==='10000人以上'?'10000 人以上':'1000–9999 人'
function educationLine(j:Job){
  const degree=j.education==='不限'?'学历不限':j.education==='未注明'?'学历未注明':j.education
  return [j.experience==='未注明'?'':j.experience,degree].filter(Boolean).join(' · ')
}
function JobSource({job:j}:{job:Job}){
  const label=j.evidence ? (detailLink(j)?'查看职位详情':'查看往期列表') : '查看原文 · '+j.source
  return <div>
    <h4>{j.evidence?'BOSS 直聘 · '+(detailLink(j)?'职位直链':'往期样本'):j.period}</h4>
    {j.note&&<p>{j.note}</p>}
    <div className="jobLinks">
      <a href={j.url} rel="noreferrer" target="_blank">{label} <ArrowUpRight size={15}/></a>
      {j.evidence&&j.evidence!==j.url&&<a href={j.evidence} rel="noreferrer" target="_blank">招聘列表 <ArrowUpRight size={15}/></a>}
      {j.sizeSource&&j.sizeSource!==j.evidence&&<a href={j.sizeSource} rel="noreferrer" target="_blank">公司规模来源 <ArrowUpRight size={15}/></a>}
    </div>
  </div>
}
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
  const [kind,setKind]=useState('')
  const [size,setSize]=useState('')
  const [directOnly,setDirectOnly]=useState(false)
  const [page,toPage]=useState(0)
  const [show,expand]=useState<string[]>([])
  const section=useRef<HTMLElement>(null)
  const per=5
  const interns=rows.filter(r=>r.track==='实习')
  const internship=track==='实习'
  const scope=internship?interns:rows
  const cities=choices(scope,'city'),categories=choices(scope,'category')
  function rewind(){toPage(0);expand([])}
  function switchTrack(t:string){
    setTrack(t);setKind('');setSize('');setDirectOnly(false);rewind()
    if(t==='实习'){
      if(!interns.some(j=>j.city===city))setCity('')
      if(!interns.some(j=>j.category===cat))setCat('')
    }
  }
  function reset(next:Preset={category:''}){
    switchTrack(next.track||'');setCat(next.category);setCity('');setKeyword('')
  }
  useEffect(()=>{reset(preset)},[preset])
  const filtered=scope.filter(r=>(!track||track===r.track)&&(!city||city===r.city)&&(!cat||r.category===cat)
    &&(!size||r.size===size)&&(!directOnly||detailLink(r))
    &&[r.company,r.role,r.city,r.category,r.experience,r.education,r.kind,...r.requirements].join(' ').toLowerCase().includes(keyword.trim().toLowerCase()))
  const matches=kind?filtered.filter(r=>r.kind===kind):filtered
  const pages=Math.ceil(matches.length/per)
  const visible=matches.slice(page*per,(page+1)*per)
  const monthly=matches.filter(r=>r.unit==='元/月')
  const daily=matches.filter(r=>r.unit==='元/天')
  const all=!!visible.length&&visible.every(r=>show.includes(r.url))
  function changePage(p:number){
    toPage(p);expand([])
    const node=section.current?.querySelector(".rolesTabs")
    if(node)node.scrollIntoView({behavior:'instant',block:'start'})
  }
  return <section className="deck jobSection" id="hiring" ref={section}>
    <div className="eyeline">06　/　薪资与招聘要求</div>
    <h2 className="display">你想去哪座城市，<br/>做哪一类投放？</h2>
    <p className="subline">{choices(rows,'city').length} 座城市，{choices(rows,'category').length} 个方向，{rows.length} 份招聘样本。点开公司看要求和出处。这里包含往期岗位，与上方 120 条市场报价分开统计。</p>
    <div className="jobTools">
      <div className="jobShortcuts" aria-label="快捷比较">
        <span>试试这样比</span>
        <button onClick={()=>{reset();setCity('广州');setKeyword('三七互娱')}}>三七互娱 · 校招与社招</button>
        <button onClick={()=>{reset();setKeyword('引力传媒')}}>短剧 · 北京与杭州</button>
        <button onClick={()=>{reset({category:'品牌出海',track:'校招'});setCity('深圳')}}>深圳 · 硬件品牌校招</button>
      </div>
      <div className="rolesTabs" id="internships" role="group" aria-label="按招聘类型筛选">
        {['','校招','社招','实习'].map(t=><button key={t} aria-pressed={track===t} onClick={()=>switchTrack(t)}>{t||'全部'}<small>{t?rows.filter(r=>r.track===t).length:rows.length}</small></button>)}
      </div>
      {internship&&<div className="internIntro">
        <div><h3>海外投放实习</h3><a href={workbook} download="Alex-海外投放招聘样本.xlsx"><Download size={16}/>下载实习表</a></div>
        <p>BOSS 直聘 · {cities.length} 座城市 · {new Set(interns.map(j=>j.company)).size} 家千人以上企业。含往期岗位，投递前请确认在招状态。</p>
      </div>}
      <div className={'jobSelectors'+(internship?' internSelectors':'')}>
        <label><select value={city} aria-label="按城市筛选" onChange={e=>{setCity(e.target.value);rewind()}}>
          <option value="">全部城市</option>{cities.map(c=><option key={c}>{c}</option>)}
        </select><ChevronDown/></label>
        <label><select value={cat} aria-label="按品类筛选" onChange={e=>{setCat(e.target.value);rewind()}}>
          <option value="">全部品类</option>{categories.map(c=><option key={c}>{c}</option>)}
        </select><ChevronDown/></label>
        {internship&&<label><select value={size} aria-label="按公司规模筛选" onChange={e=>{setSize(e.target.value);rewind()}}>
          <option value="">全部规模</option>{['1000-9999人','10000人以上'].map(s=><option key={s} value={s}>{sizeLabel(s)}</option>)}
        </select><ChevronDown/></label>}
        <label className="searchJobs"><Search/><input type="search" placeholder="搜公司、岗位或技能" value={keyword} aria-label="搜索公司、岗位或技能" onChange={e=>{setKeyword(e.target.value);rewind()}}/></label>
        <button type="button" className="clearJobs" onClick={()=>reset({category:'',track:internship?'实习':''})}>重置</button>
      </div>
      {internship&&<div className="internTools">
        <div role="group" aria-label="按实习方向筛选">{['','直接投放','数据与运营','投放创意'].map(k=><button key={k} aria-pressed={kind===k} onClick={()=>{setKind(k);rewind()}}>{k||'全部方向'}<small>{k?filtered.filter(r=>r.kind===k).length:filtered.length}</small></button>)}</div>
        <label><input type="checkbox" checked={directOnly} onChange={e=>{setDirectOnly(e.target.checked);rewind()}}/>只看有职位直链的岗位</label>
      </div>}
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
            <span className="vCompany"><b>{j.company}</b><small>{j.city} · {j.size?sizeLabel(j.size):j.track+' · '+j.category}</small></span>
            <span className="vRole"><b>{j.role}</b><small>{j.kind&&<><strong>{j.kind}</strong> · {j.category} · </>}{educationLine(j)}</small></span>
            <span className="vMoney"><b>{range(j)} <em>{j.unit}</em></b><small>{full?j.months+' 薪 · '+full:j.unit==='元/天'?(detailLink(j)?'实习 · 职位直链':'实习 · 往期列表'):'未注明薪数'}</small></span>
            <Plus className="disclosure" size={21}/>
          </button>
          <div id={'job-'+i} className="jobDetail" hidden={!opened}>
            <div><h4>工作内容和招聘要求</h4><ul>{j.requirements.map(x=><li key={x}>{x}</li>)}</ul></div>
            <JobSource job={j}/>
          </div>
        </article>
      })}
      {!matches.length&&<div className="noJobs"><p>这组条件暂时没有样本。换个城市，或放宽品类试试。</p><button onClick={()=>reset({category:'',track})}>查看全部{track}岗位</button></div>}
    </div>
    <div className="jobFoot">
      <a href={workbook} download="Alex-海外投放招聘样本.xlsx"><Download size={17}/>下载完整招聘表</a>
      {pages>1&&<div><button aria-label="上一页岗位" onClick={()=>changePage(page-1)} disabled={page===0}><ChevronLeft/></button><span>{page+1} / {pages}</span><button aria-label="下一页岗位" disabled={page===pages-1} onClick={()=>changePage(page+1)}><ChevronRight/></button></div>}
    </div>
    {internship?<p className="fine">2026 年 12 月整理。实习以 BOSS 直聘的公司规模为准，500–999 人档无法确认超过 500 人，未收录。按招聘链接记录，同公司可能有不同批次。方向按主要职责划分，部分涉及国内市场。列表会更新，职位可能已下架或需登录。</p>:
    <p className="fine">2026 年 12 月整理。月薪与实习日薪分开计算，筛选结果仅代表匹配到的样本。年包按月薪区间乘标注薪数估算，浮动绩效和实际发放以书面 Offer 为准。部分岗位按企业业务归类，招聘原文或职位卡片可能已下架或需登录。</p>}
  </section>
}
