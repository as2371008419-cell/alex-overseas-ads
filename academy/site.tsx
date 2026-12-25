import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,ArrowUpRight,BookOpen,Check,CheckCircle2,ChevronDown,ChevronLeft,ChevronRight,CircleAlert,Download,FileCheck2,Flag,GraduationCap,History,LayoutGrid,LockKeyhole,NotebookPen,RefreshCw,Shuffle,X,XCircle,Award,SquarePen,Save,PenLine,FileText} from 'lucide-react'
import {byId,pool,chapterItems,correctCount,answered,right,passes,points,makeExam,makeRun,restore,clean,finish,answer,format,KEY,Item,Run,State,Question} from './engine'
import {lessons,Lesson} from './lessons'
import {drawCertificate} from './certificate'
import {savePdf} from './pdf'

const pad=(n:number)=>String(n).padStart(2,'0')
const letters='ABCD'
const nav=[['home','课程学习',BookOpen],['exam','入门考试',FileCheck2],['wrong','错题本',NotebookPen],['certificate','我的证书',Award],['progress','学习记录',History]] as const
const chapter=(id:string)=>lessons.find(l=>l.code===id[0])!
const courseFor=(code?:string)=>lessons.find(l=>l.code===code)
const num=(l:Lesson)=>lessons.indexOf(l)+1
const practiced=(r:Run)=>r.items.filter(answered).length
const go=(path:string)=>{location.hash=path;window.scrollTo(0,0)}
const page=()=>location.hash.slice(1)||'home'
const filename=(id:string)=>'Alex-海外投放初级证书-'+id
function Pic({lesson,extra=''}:{lesson:Lesson,extra?:string}){
  const k=num(lesson)-1
  return <div className={'pic '+extra} aria-hidden="true" style={{backgroundPosition:(k%3*50)+'% '+(k>2?100:0)+'%'}}/>
}
function Bar({n,total}:{n:number,total:number}){
  return <div className="bar" aria-hidden="true"><i style={{width:n/total*100+'%'}}/></div>
}
function Back({to='home',text='课程首页'}:{to?:string,text?:string}){
  return <a className="back" href={'#'+to}><ChevronLeft/>{text}</a>
}
function Empty({title,body,to,link,icon}:{title:string,body:string,to:string,link:string,icon:React.ReactNode}){
  return <section className="card empty"><div className="bubble">{icon}</div><h2>{title}</h2><p>{body}</p><a href={'#'+to} className="btn">{link}<ArrowRight/></a></section>
}
function CertificateArt({run,name}:{run?:Run,name?:string}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const sample=!run||!passes(run)||!name
  useEffect(()=>{
    if(canvas.current) drawCertificate(canvas.current,{
      name:sample?'你的姓名':name!,score:sample?96:points(run!),code:sample?'ALEX-EXAMPLE':'ALEX-'+run!.id.toUpperCase(),
      sample,date:sample?'完成考试后生成':new Date(run!.end!).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})
    })
  },[run,name])
  return <canvas className="awardArt" ref={canvas} role="img" aria-label={sample?'海外投放初级证书样本':name+'的海外投放初级证书，'+points(run!)+' 分'}/>
}
function Confirm({d,close}:{d:Decision,close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const dlg=ref.current!;dlg.showModal();return ()=>dlg.close()},[])
  return <dialog ref={ref} onCancel={close} aria-labelledby="confirmtitle" onClick={e=>{if(e.target===ref.current)close()}}>
    <div><button className="close" aria-label="关闭" onClick={close}><X/></button>
    <h2 id="confirmtitle">{d.title}</h2><p>{d.text}</p>
    <div className="actions end"><button className="btn pale" onClick={close}>{d.cancel||'取消'}</button>
    <button className="btn" onClick={()=>{close();d.action()}}>{d.ok}</button></div></div>
  </dialog>
}
type Decision={title:string,text:string,ok:string,cancel?:string,action:()=>void}
type Start=(title:string,list:Question[],code?:string)=>void
const initial=()=>{try{return restore(localStorage.getItem(KEY))}catch{return clean()}}
function App(){
  const [s,update]=useState<State>(initial)
  const [path,setPath]=useState(page)
  const [decision,ask]=useState<Decision|null>(null)
  const [badStorage,warning]=useState(false)
  const [route,id]=path.split('/')
  const past=s.history.find(it=>it.id===id)
  const active=['lesson','practice'].includes(route)?'home':route==='quiz'?'exam':route==='report'?'progress':route
  const wrong=pool.filter(q=>s.last[q.id]===-1)
  const main=useRef<HTMLElement>(null)
  useEffect(()=>{
    function hash(){setPath(page());ask(null);window.scrollTo(0,0)}
    function sync(e:StorageEvent){if(e.key===KEY||!e.key)try{update(restore(e.newValue));ask(null)}catch{warning(true)}}
    window.addEventListener('hashchange',hash);window.addEventListener('storage',sync)
    return ()=>{window.removeEventListener('hashchange',hash);window.removeEventListener('storage',sync)}
  },[])
  useEffect(()=>{
    window.scrollTo(0,0)
    if(route!=='home')main.current?.focus({preventScroll:true})
    document.title=({'lesson':courseFor(id)?.title,'quiz':'正在考试','practice':'正在练习','report':'答题报告','home':'海外投放入门'} as any)[route]||nav.find(t=>t[0]===active)?.[1]||'海外投放入门'
    document.title+=' · Alex 海外投放学院'
  },[path])
  function save(data:State){
    try{localStorage.setItem(KEY,JSON.stringify(data));warning(false)}catch{warning(true)}
    update(data)
  }
  function practice(title:string,list:Question[],code?:string){
    if(!list.length)return
    const action=()=>{save({...s,practice:makeRun(title,list,Math.min(list.length,10),code)});go('practice')}
    if(s.practice)ask({title:'开始一组新练习？',text:'已有一组「'+s.practice.title+'」尚未完成。新练习会替换上次进度，已答题目的掌握情况和错题会保留。',ok:'开始新练习',action})
    else action()
  }
  function start(){if(!s.exam)save({...s,exam:makeExam()});go('quiz')}
  const view=()=>{
    if(route==='lesson'&&courseFor(id))return <Study l={courseFor(id)!} s={s} save={save} practice={practice}/>
    if(route==='wrong')return <Mistakes list={wrong} practice={practice} missed={s.missed}/>
    if(route==='progress')return <Progress s={s}/>
    if(route==='certificate')return <Certificates s={s} id={id} save={save}/>
    if(route==='report'&&past)return <Report run={past} practice={practice}/>
    if(route==='exam'||route==='quiz'&&!s.exam)return <Exam s={s} start={start} save={save} ask={ask}/>
    const run=route==='quiz'?s.exam:route==='practice'?s.practice:null
    if(run)return <Quiz key={run.id} {...{s,save,run,ask}}/>
    if(route==='practice'||route==='report')return <div className="wrap inside"><Empty title="这次答题已经结束" body="在学习记录中查看报告和解析。" link="打开学习记录" to="progress" icon={<History/>}/></div>
    return <Home s={s} practice={practice}/>
  }
  return <>
    <header onClick={e=>{if((e.target as Element).closest('a')?.hash==='#'+path)window.scrollTo(0,0)}}><div className="wrap head">
      <a href="#home" className="brand" aria-label="Alex 海外投放学院首页"><b>Alex<span>.</span></b><i/>海外投放学院</a>
      <nav aria-label="学习导航">{nav.map(([key,label,Icon])=><a href={'#'+key} key={key} aria-current={active===key?'page':undefined}><Icon size={18}/>{label}{key==='wrong'&&wrong.length>0&&<sup>{wrong.length}</sup>}</a>)}</nav>
      <a href="#progress" className="mobileRecord"><History/> 学习记录</a>
    </div></header>
    {badStorage&&<p className="warning" role="alert">浏览器暂时无法保存记录。请先下载证书，关闭页面后进度可能丢失。</p>}
    <main key={path} tabIndex={-1} ref={main}>{view()}</main>
    <footer><div className="wrap"><span>Alex 海外投放学院</span><span>学习记录与姓名仅保存在本浏览器</span></div></footer>
    {decision&&<Confirm d={decision} close={()=>ask(null)}/>}
  </>
}
function Home({s,practice}:{s:State,practice:Start}){
  const learned=lessons.filter(l=>s.read.includes(l.code)).length
  const done=pool.filter(x=>s.last[x.id]===1).length
  const next=lessons.find(l=>!s.read.includes(l.code))||lessons[0]
  return <>
    <section className="sky">
      <div className="skyArt" aria-hidden="true"/><div className="skyLight" aria-hidden="true"/>
      <div className="wrap skyInner">
        <div className="intro">
          <div className="kicker"><GraduationCap/> 零基础学习与考试</div>
          <h1>海外投放入门</h1>
          <p>从第一条广告开始，学会选渠道、做素材、看数据。<br/>考试达到 95 分，领取海外投放初级证书。</p>
          <div className="actions">
            <a className="btn primary" href={s.practice?'#practice':'#lesson/'+next.code}>{s.practice?'继续练习':learned===lessons.length?'复习课程':learned?'继续学习':'开始学习'}<ArrowRight/></a>
            <a className="btn glass" href="#exam"><FileCheck2/>{s.exam?'继续考试':'参加考试'}</a>
          </div>
          <div className="facts"><span><strong>6</strong> 个章节</span><i/><span><strong>300</strong> 道练习题</span><i/><span>每次抽取 <strong>50</strong> 题</span></div>
        </div>
      </div>
    </section>
    <div className="wrap courses">
      {(s.practice||s.exam)&&<Running s={s}/>}
      <div className="sectionHeading">
        <div><h2>章节学习</h2><p>已读 {learned} / 6 章<span/>已掌握 {done} / 300 题</p></div>
        <button className="lightBtn" onClick={()=>practice('随机练习',pool)}><Shuffle/>随机练习 <small>10 题</small></button>
      </div>
      <div className="grid">
        {lessons.map(l=>{
          const mastered=chapterItems(l.code).filter(q=>s.last[q.id]===1).length
          return <a href={'#lesson/'+l.code} key={l.code} className="course card">
            <div><Pic lesson={l}/><div><div className="chapterNum">第 {pad(num(l))} 章 {s.read.includes(l.code)&&<span><Check/> 已读</span>}</div>
              <h3>{l.title}</h3><p>{l.desc}</p></div>
            </div>
            <div className="courseProgress"><Bar n={mastered} total={50}/><span>{mastered} / 50 题</span></div>
            <ChevronRight className="arrow"/>
          </a>
        })}
      </div>
      <div className="ribbon card"><div><div className="label"><Award/>入门考试</div>
        <h2>把学到的，变成一张证书。</h2><p>随机抽 50 道单选题，每题 2 分。<br/>95 分及以上通过，至少需要答对 48 题。</p>
        <a className="btn" href="#exam">查看考试规则 <ArrowRight/></a></div><div className="example"><CertificateArt/></div>
      </div>
    </div>
  </>
}
function Running({s}:{s:State}){
  return <>{[s.exam,s.practice].map(r=>r&&<a className="resume" key={r.id} href={r.exam?'#quiz':'#practice'}><span>{r.title} · 已答 {practiced(r)} / {r.items.length} 题</span><b>继续{r.exam?'考试':'练习'} <ChevronRight/></b></a>)}</>
}
function Study({l,s,save,practice}:{l:Lesson,s:State,save:(s:State)=>void,practice:Start}){
  const seen=s.read.includes(l.code),items=chapterItems(l.code),learned=items.filter(i=>s.last[i.id]===1).length
  const [solution,show]=useState(false)
  const next=lessons[num(l)]
  function mark(){if(!seen)save({...s,read:[...s.read,l.code]})}
  const first=Array.from({length:5},(_,i)=>i).find(i=>items.slice(i*10,i*10+10).some(q=>s.last[q.id]!==1))??0
  function start(i:number){
    practice(l.title+' · 第 '+(i+1)+' 组',items.slice(i*10,i*10+10),l.code)
  }
  return <div className="wrap inside"><Back/><div className="cols">
    <article className="card article">
      <div className="articleHeader"><div><div className="label">第 {pad(num(l))} 章　/　{l.title}</div><h1>{l.headline}</h1></div><Pic lesson={l}/></div>
      <p className="lead">{l.intro}</p>
      <button className="link toPacks" onClick={()=>document.getElementById('packs')?.scrollIntoView()}>直接做章节练习 <ArrowRight/></button>
      {l.blocks.map(([title,body,tip],i)=><section key={title}><h2><em>{pad(i+1)}</em>{title}</h2><p>{body}</p><p className="note">{tip}</p></section>)}
      <div className="ask"><div className="label"><PenLine/>随堂思考</div><h3>{l.ask}</h3>
        <button className="link" onClick={()=>show(!solution)} aria-expanded={solution}>{solution?'收起思路':'看看解题思路'} <ChevronDown/></button>
        {solution&&<p>{l.answer}</p>}
      </div>
      <div className="sources"><b>延伸阅读</b>{l.refs.map(([title,url])=><a href={url} key={url} target="_blank" rel="noreferrer">{title} <ArrowUpRight/></a>)}</div>
      <div className="actions">
        <button className={'btn '+(seen?'pale':'')} onClick={mark} disabled={seen}><Check/>{seen?'已完成阅读':'标记为已读'}</button>
        <a className="link" onClick={mark} href={next?'#lesson/'+next.code:'#exam'}>{next?'下一章 · '+next.title:'前往入门考试'} <ArrowRight/></a>
      </div>
    </article>
    <aside id="packs" className="card side"><div className="sectionHeading"><h2>章节练习</h2><span>{learned} / 50 题</span></div>
      <Bar n={learned} total={50}/><p>每组 10 题，作答后立即显示解析。答对的题目计入已掌握。</p>
      {s.practice?.chapter===l.code?<a className="btn full" href="#practice">继续本章练习 <ArrowRight/></a>:<button className="btn full" onClick={()=>start(first)}>{learned===50?'再练一组':'开始练习'} <ArrowRight/></button>}
      <div className="packs">{[0,1,2,3,4].map(i=><button key={i} onClick={()=>start(i)}>第 {i+1} 组 <span>{items.slice(i*10,i*10+10).filter(q=>s.last[q.id]===1).length} / 10 <ChevronRight/></span></button>)}</div>
    </aside></div>
  </div>
}

type Saver={s:State,save:(data:State)=>void}
type DecisionFn=(d:Decision)=>void
function Exam({s,start,save,ask}:Saver&{start:()=>void,ask:DecisionFn}){
  const count=s.exam?practiced(s.exam):0
  const exams=s.history.filter(x=>x.exam)
  return <div className="wrap inside"><Back/>
    <section className="card launch">
      <div className="label"><FileCheck2/>正式考试</div>
      <h1>海外投放入门考试</h1>
      <p>独立完成一套综合测验，检验六个章节的学习成果。</p>
      <div className="examStats">{[['50','道单选题'],['100','分满分'],['95','分通过']].map(([v,n])=><div key={v}><strong>{v}</strong>{n}</div>)}</div>
      <div className="cols launchCols"><div className="rules">
        <h2>考试说明</h2>
        <ul>
          <li>从 300 道题中随机抽取 50 道，同一套不重复。每题 2 分，答错或未答得 0 分。</li>
          <li>合格线为 95 分。至少答对 48 题可得 96 分，最多错 2 题。</li>
          <li>不限时，无需先完成练习。交卷前可标记和修改答案，中途退出后可在本浏览器继续。</li>
          <li>交卷后可查阅逐题解析和薄弱章节，未通过可重新抽题。通过后可填写署名并下载证书。</li>
        </ul>
        {s.exam&&<div className="inprogress"><span>本次进度　{count} / 50 题</span><Bar n={count} total={50}/></div>}
        <div className="actions">
          <button className="btn" onClick={start}>{s.exam?'继续考试':exams.length?'重新考试':'开始考试'}<ArrowRight/></button>
          {s.exam?<button className="link" onClick={()=>ask({title:'放弃这套试卷？',text:'这份未提交的答案将清除，系统会重新抽取 50 道题。',ok:'重新抽题',action:()=>{save({...s,exam:makeExam()});go('quiz')}})}>重新抽题</button>:<a className="link" href="#home">先去学习</a>}
        </div>
      </div>
      <div className="examMock"><CertificateArt/><p>Alex 海外投放学院颁发的个人课程学习证明，不属于国家职业资格或广告平台官方认证。</p></div>
      </div>
    </section>
    {exams.length>0&&<HistoryList runs={exams} title="考试记录"/>}
  </div>
}

function Quiz({s,save,run:r,ask}:Saver&{run:Run,ask:DecisionFn}){
  const total=r.items.length,n=practiced(r)
  const item=r.items[r.i],q=byId[item.id]
  const show=!r.exam&&answered(item)
  const remain=total-n
  const flags=r.items.filter(i=>i.flag).length
  const key=r.exam?'exam':'practice'
  const move=(i:number)=>{save({...s,[key]:{...r,i}});window.scrollTo(0,0)}
  const jump=()=>move(r.items.findIndex(i=>!answered(i)))
  const report=()=>{
    const state=finish(s,r)
    if(state!==s){save(state);go('report/'+r.id)}
  }
  function submit(){
    if(!r.exam){if(remain===0)report();else jump();return}
    ask({title:remain?'还有 '+remain+' 题未作答':'确认提交试卷？',
      text:'已答 '+n+' 题，标记 '+flags+' 题。'+(remain?'未答题按 0 分计算。':'')+'提交后将立即评分，不能再修改本次答案。',
      ok:'确认交卷',cancel:'继续检查',action:report})
  }
  const pick=(a:number)=>save(answer(s,r,a))
  const next=()=>{if(r.i+1<total)move(r.i+1);else if(remain)jump();else submit()}
  const grid=useRef<HTMLElement>(null)
  return <div className="wrap inside quiz">
    <div className="quizTop">
      <a className="back" href={r.exam?'#exam':r.chapter?'#lesson/'+r.chapter:'#home'}><ChevronLeft/>保存并退出</a>
      <span><Save/> 进度自动保存</span>
    </div>
    <div className="sectionHeading"><h1>{r.title}</h1><button className="lightBtn sheetLink" onClick={()=>grid.current?.scrollIntoView({block:'start'})}><LayoutGrid/>答题卡</button></div>
    <div className="cols quizCols">
      <section className="card paper">
        <div className="qMeta"><span><strong>{pad(r.i+1)}</strong> / {total}</span><b>单选题 {r.exam?' · 2 分':' · '+chapter(q.id).title}</b>
          {r.exam&&<button className="link flag" aria-pressed={!!item.flag} onClick={()=>save({...s,exam:{...r,items:r.items.map((it,i)=>i===r.i?{...it,flag:!it.flag}:it)}})}><Flag/>{item.flag?'取消标记':'标记'}</button>}</div>
        <div key={item.id} className="qBody"><h2>{q.q}</h2>
          <div className="choices" role="group" aria-label="选择一个答案">
            {item.order.map((a,i)=>{
              const selected=a===item.a
              const style=show?(a===q.correct?'yes':selected?'no':''):selected?'selected':''
              return <button className={'choice '+style} key={i} disabled={show} aria-pressed={selected} onClick={()=>pick(a)}>
                <b>{letters[i]}</b><span>{q.options[a]}</span>{style==='yes'||style==='selected'?<CheckCircle2/>:style==='no'?<XCircle/>:null}
              </button>
            })}
          </div>
          {show&&<div className={'explain '+(right(item)?'yes':'no')} role="status"><b>{right(item)?'回答正确':'回答有误，正确答案是 '+letters[item.order.indexOf(q.correct)]} · {q.topic}</b><p>{q.why}</p></div>}
        </div>
        <div className="actions jump"><button className="btn pale" disabled={!r.i} onClick={()=>move(r.i-1)}><ArrowLeft/>上一题</button>
          <button className="btn" onClick={next}>{r.i<total-1?'下一题':remain?'前往未答题':r.exam?'交卷':'查看结果'} <ArrowRight/></button>
        </div>
      </section>
      <aside ref={grid} className="card side sheet">
        <div className="sectionHeading"><h2>答题卡</h2><span>已答 {n} / {total}</span></div>
        <Bar n={n} total={total}/>
        <div className="numbers">{r.items.map((it,k)=><button key={k} aria-label={'第 '+(k+1)+' 题，'+(answered(it)?'已答':'未答')+(it.flag?'，已标记':'')} aria-current={k===r.i?'step':undefined}
          className={answered(it)?r.exam?'picked':right(it)?'yes':'no':''} onClick={()=>move(k)}>{k+1}{it.flag&&<i/>}</button>)}</div>
        <div className="legend">{r.exam?<><span><i className="picked"/>已答</span><span><i/>未答</span><span><i className="tagged"/>标记 {flags}</span></>:<><span><i className="yes"/>正确</span><span><i className="no"/>错误</span><span><i/>未答</span></>}</div>
        {r.exam?<button className="btn full" onClick={submit}>提交试卷</button>:<button className="btn pale full" onClick={submit}>{remain?'前往未答题':'完成练习'}</button>}
      </aside>
    </div>
  </div>
}
function Solution({item,index}:{item:Item,index?:number}){
  const q=byId[item.id],ok=right(item)
  return <details className="solution">
    <summary><span className={'status '+(ok?'yes':'no')}>{ok?<Check/>:answered(item)?<X/>:<CircleAlert/>}</span><div><small>{index?('第 '+index+' 题　·　'):''}{chapter(q.id).title}　/　{q.topic}{!answered(item)&&'　·　未答'}</small><h3>{q.q}</h3></div><ChevronDown/></summary>
    <div className="analysis">
      {item.order.map((a,i)=><div key={i} className={a===q.correct?'yes':item.a===a?'no':''}><b>{letters[i]}</b><span>{q.options[a]}{a===q.correct&&<small>✓ 正确答案</small>}{item.a===a&&<small>你的选择</small>}</span></div>)}
      <p><strong>解析　</strong>{q.why}</p><a className="link" href={'#lesson/'+q.id[0]}>复习这一章 <ArrowRight/></a>
    </div>
  </details>
}
function Report({run:r,practice}:{run:Run,practice:Start}){
  const errors=r.items.filter(i=>!right(i))
  const [mistakes,set]=useState(!!errors.length)
  const ok=passes(r)
  const l=courseFor(r.chapter)
  const correct=correctCount(r)
  const sub=lessons.map(l=>({l,items:r.items.filter(i=>i.id.startsWith(l.code))})).filter(g=>g.items.length)
  const maxId=r.items.map(i=>i.id).sort().pop()!
  const next=l?[0,1,2,3,4].findIndex(i=>chapterItems(l.code)[i*10].id>maxId):-1
  return <div className="wrap inside"><Back to="progress" text="学习记录"/>
    <div className="card report">
      <div className="result"><div className={'score '+(r.exam&&!ok?'failed':'')}><b>{r.exam?points(r):correct}</b>{r.exam?'分':' / '+r.items.length}</div>
        <div><div className="label">{r.title}　·　{format(r.end!)}</div>
        <h1>{r.exam?ok?'考试通过，恭喜你！':'这次还差 '+(48-correct)+' 题通过':errors.length?'练习完成，再看看错题。':'全部答对！'}</h1>
        <p>答对 {correct} 题　答错 {practiced(r)-correct} 题　未答 {r.items.length-practiced(r)} 题</p></div></div>
      {sub.length>1&&<div className="breakdown">{sub.map(({l,items})=><a key={l.code} href={'#lesson/'+l.code}>{l.title}<span>{items.filter(right).length} / {items.length}</span><Bar n={items.filter(right).length} total={items.length}/></a>)}</div>}
      <div className="actions">
        {ok&&<a className="btn" href={'#certificate/'+r.id}><Award/>{r.holder?'查看证书':'领取证书'}</a>}
        {!!errors.length&&<button className={'btn '+(ok?'pale':'')} onClick={()=>practice('错题重练',errors.map(it=>byId[it.id]))}><RefreshCw/>重练错题{errors.length>10?' · 抽 10 题':''}</button>}
        {r.exam?<a href="#exam" className="link">再考一次 <ArrowRight/></a>:next>=0&&l?<button className={'btn '+(errors.length?'pale':'')} onClick={()=>practice(l.title+' · 第 '+(next+1)+' 组',chapterItems(l.code).slice(next*10,next*10+10),l.code)}>下一组 <ArrowRight/></button>:<a className="btn pale" href={l?'#lesson/'+l.code:'#home'}>回到课程</a>}
      </div>
    </div>
    <div className="sectionHeading"><h2>答题解析</h2><div className="seg"><button aria-pressed={!mistakes} onClick={()=>set(false)}>全部 {r.items.length}</button><button aria-pressed={mistakes} onClick={()=>set(true)}>错题 {errors.length}</button></div></div>
    <div className="card list">{r.items.map((it,i)=>mistakes&&right(it)?null:<Solution key={i} index={i+1} item={it}/>)}{mistakes&&!errors.length&&<p className="center">全部答对，本次没有错题。</p>}</div>
  </div>
}
function Mistakes({list,practice,missed}:{list:Question[],practice:Start,missed:State['missed']}){
  const [filter,set]=useState('')
  const selected=list.filter(q=>q.id.startsWith(filter))
  return <div className="wrap inside"><Back/>
    <div className="sectionHeading"><div><h1>错题本</h1><p>答错或交卷时未答的题会收录在这里，重新答对后自动移出。</p></div>
    {selected.length>0&&<button className="btn" onClick={()=>practice('错题重练',selected)}><RefreshCw/>重练 {Math.min(10,selected.length)} 题</button>}</div>
    {list.length===0?<Empty title="还没有错题" body="先做一组 10 道题的随机练习，看看哪些内容已经掌握。" link="去章节学习" to="home" icon={<BookOpen/>}/>:<>
      <div className="filters">{[{title:'全部',code:''},...lessons].map(l=><button key={l.code} aria-pressed={filter===l.code} onClick={()=>set(l.code)}>{l.title} {list.filter(q=>q.id.startsWith(l.code)).length}</button>)}</div>
      <div className="card list">{selected.length===0?<p className="center">这一章暂无错题。</p>:selected.map(q=><Solution key={q.id} item={missed[q.id]||{id:q.id,order:[0,1,2,3]}}/>)}</div>
    </>}
  </div>
}
function HistoryList({runs,title}:{runs:Run[],title:string}){
  return <><div className="sectionHeading"><h2>{title}</h2></div><div className="card list">
    {runs.map(r=><a className="row" href={'#report/'+r.id} key={r.id}>
      <div><h3>{r.title}</h3><small>{format(r.end!,true)}</small></div>
      <b className={passes(r)?'green':''}>{r.exam?points(r)+' 分 · '+(passes(r)?'通过':'未通过'):correctCount(r)+' / '+r.items.length+' 题'}</b>
      <ChevronRight/>
    </a>)}</div></>
}
function Progress({s}:{s:State}){
  const exams=s.history.filter(r=>r.exam)
  const total=Object.values(s.last).filter(x=>x===1).length
  return <div className="wrap inside"><Back/>
    <h1>学习记录</h1>
    <div className="stats card"><div>已读章节<b>{s.read.length} / 6</b></div><div>已掌握题目<b>{total} / 300</b></div><div>考试最高分<b>{exams.length?Math.max(...exams.map(points))+' 分':'—'}</b></div></div>
    <Running s={s}/>
    {s.history.length?<HistoryList runs={s.history} title="答题记录"/>:<Empty title="还没有完成的答题记录" body="每次交卷后，你可以在这里重新打开报告。" to="home" link="去学习" icon={<History/>}/>}
    <p className="hint">已掌握题目按最近一次作答统计。记录仅保存在当前浏览器，清除网站数据会丢失进度。请及时保存证书。</p>
  </div>
}

function Certificates({s,save,id}:Saver&{id?:string}){
  const eligible=s.history.filter(passes)
  const r=id?eligible.find(x=>x.id===id):eligible[0]
  const [name,setName]=useState(r?.holder||'')
  const [editing,edit]=useState(!r?.holder)
  const [error,show]=useState('')
  const [url,view]=useState('')
  const figure=useRef<HTMLDivElement>(null)
  const actual=!!(r?.holder&&!editing)
  function claim(e:React.FormEvent){
    e.preventDefault()
    if(!r||!passes(r))return
    const holder=name.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').trim()
    if(!holder||holder.length>24){show('请填写 1 至 24 个字符的署名');return}
    save({...s,history:s.history.map(x=>x.id===r.id?{...x,holder}:x)})
    setName(holder);edit(false);show('');view('')
  }
  function download(pdf=false){
    const cv=figure.current?.querySelector('canvas')
    if(!r||!actual||!passes(r)||!cv)return
    const a=document.createElement('a')
    if(pdf){savePdf(cv,filename(r.id));return}
    const img=cv.toDataURL('image/png')
    view(img);a.href=img;a.download=filename(r.id)+'.png';a.click()
  }
  return <div className="wrap inside"><Back/><h1>我的证书</h1>
    <div className="card certificates">
      <div className="proofBox" ref={figure}><CertificateArt run={r} name={actual?r?.holder:undefined}/></div>
      <div className="claim">
        <div className="label">{r?<Award/>:<LockKeyhole/>}{r?'考试通过 · '+points(r)+' 分':'通过考试后解锁'}</div>
        <h2>海外投放初级证书</h2>
        {!r?<><p>完成 50 道入门考题，成绩达到 95 分即可署名并下载。每题 2 分，至少答对 48 题。</p><a className="btn" href="#exam">前往考试<ArrowRight/></a></>:editing?
          <form onSubmit={claim}><label>证书署名<input name="holder" placeholder="请输入姓名或昵称" maxLength={24} value={name} autoComplete="off" onChange={e=>setName(e.target.value)}/></label>
          {error&&<p role="alert">{error}</p>}
          <button className="btn" type="submit"><Award/>生成证书</button></form>:
          <><p>{format(r.end!)} 取得<br/>编号　ALEX-{r.id.toUpperCase()}</p>
          <div className="actions">
            <button className="btn" onClick={()=>download()}><Download/>保存图片</button>
            <button className="btn pale" onClick={()=>download(true)}><FileText/>下载 PDF</button>
          </div>
          <button className="link edit" onClick={()=>{edit(true);view('')}}><SquarePen/>修改署名</button></>}
        <p className="hint">由 Alex 海外投放学院颁发，仅证明本课程考试成绩。姓名和成绩保存在此浏览器，无联网核验，不属于职业资格或平台官方认证。</p>
        {r&&<a className="link" href={'#report/'+r.id}>查看本次考试报告 <ArrowRight/></a>}
      </div>
    </div>
    {url&&<div className="card saveBox"><h3>如果浏览器未自动下载，可长按下图保存</h3><img src={url} alt="可长按保存的证书原图"/></div>}
    {eligible.length>1&&<><div className="sectionHeading"><h2>通过记录</h2></div><div className="card list">
      {eligible.map(x=><a className="row" key={x.id} href={'#certificate/'+x.id}><div>{format(x.end!,true)} · {points(x)} 分</div><b>{x.holder?'查看证书':'领取证书'}</b><ChevronRight/></a>)}
    </div></>}
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
