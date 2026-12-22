"use client"
import {useEffect,useRef,useState} from "react"
import {BookOpen,Download,RotateCcw,Timer,X} from "lucide-react"
import samples from "./samples.json"

type Profile=typeof samples[number]
const edits=[
  {
    ask:"你为什么改英文标题？哪条记录能把报名和到场对应起来？",
    evidence:"先找回两个版本的海报、两条报名链接和签到表。我会陪你按邮箱去重，再分渠道核算。",
    before:"收集海外跑步广告，分析竞品并提出创意方向。",
    comment:"把选了几条、按什么维度拆、准备怎么测写出来。只做过分析，就把它放在个人练习里。"
  },
  {
    ask:"注册成本翻倍时，报表里的哪两列能解释变化？你亲自验证了什么？",
    evidence:"拿脱敏后的两周日报核对点击单价和注册率，再用问题记录说明你和产品同事分别做了什么。",
    before:"参与日本市场调研，和同学完成了一份广告策划。",
    comment:"写清你比较的具体维度、如何校对日语，以及提交了什么材料。课程项目不需要虚构投放成绩。"
  }
]
const coaching=[
  ["只说公众号表现好，还缺判断依据。先报两组报名和到场人数，再说到场率，最后讲清两组人群并不相同。","把第一句英文、第一帧画面、紧接着展示的功能连起来说。听完我就能想象出这三秒。","先说清目标是试用还是付费。目标换了，再换分母计算，不要只盯着点击率。"],
  ["把两次除法说出来，再讲你能排除什么。点击单价没变，还不能排除用户结构变化。","复现了一次只说明故障存在。我还会追问，受影响版本占多少流量，修复后怎么跟踪？","报出加预算前必须核对的两项数据，再说在哪种情况下会暂停扩量。"]
]
export function Booklet(){
  return <a className="download" href="/samples.pdf" download="Alex的海外投放陪跑-简历与面经教学样册.pdf"><Download size={17}/>下载简历与面经样册 <small>PDF · 6 页</small></a>
}
function ResumeText({p,notes}:{p:Profile,notes?:number}){
  const comments=notes===undefined?null:edits[notes]
  return <div className="document">
    <h3>{p.name}<span>{p.role}</span></h3>
    <p className="cvContact">{p.contact}</p>
    <h4>教育背景</h4><strong>{p.school}</strong><p>{p.course}</p>
    <h4>相关经历</h4>
    {[{title:p.project,time:p.period,items:p.bullets},{title:p.second,time:p.secondPeriod,items:p.more}].map(({title,time,items},n)=>
      <div key={title}>
        <div className="cvTitle"><strong>{title}</strong><span>{time}</span></div>
        <ul>{items.map((t,i)=><li key={t}>{t}
          {comments&&n===0&&<aside><b>Alex 批注</b>{p.notes[i]}</aside>}
        </li>)}</ul>
        {comments&&n===1&&<aside><b>Alex 批注</b>{comments.comment}</aside>}
      </div>)}
    <h4>技能与语言</h4>{p.skills.map(t=><p key={t}>{t}</p>)}
  </div>
}
function Resume({p,index}:{p:Profile,index:number}){
  const el=useRef<HTMLDialogElement>(null)
  const [notes,toggle]=useState(true)
  const detail=edits[index]
  return <div className="revision" id={'cv-'+index}>
    <div className="original">
      <span className="tagline">{p.track}求职 · 修改前</span>
      <h3>{p.role}</h3><p>{p.brief}</p>
      <div className="raw"><span>原稿里的两段经历</span><p>「{p.before}」</p><p>「{detail.before}」</p></div>
      <div className="coachQ"><span>第一轮，我会先问</span><p>{detail.ask}</p><p>{detail.evidence}</p></div>
      <div className="cvActions">
        <button className="openPage" onClick={()=>el.current?.showModal()}><BookOpen size={17}/>查看完整一页简历</button>
        <a href={'#qa-'+index}>练这份简历的面试题</a>
      </div>
    </div>
    <article className="revised">
      <div className="cvTop"><span>修改后 · 教学示范</span><button aria-pressed={notes} onClick={()=>toggle(!notes)}>{notes?'收起批注':'展开批注'}</button></div>
      <ResumeText p={p} notes={notes?index:undefined}/>
      <p className="finePrint">人物、经历和数据均为虚构。请只写自己做过、能核实的事。</p>
    </article>
    <dialog ref={el} className="fullCv" aria-label={p.track+"一页简历示范"} onClick={e=>{if(e.target===e.currentTarget)el.current?.close()}}>
      <article>
        <button className="dismiss" aria-label="关闭简历" onClick={()=>el.current?.close()}><X size={20}/></button>
        <p className="eyebrow">简历教学示范 · 虚构履历</p>
        <ResumeText p={p}/><Booklet/>
      </article>
    </dialog>
  </div>
}
function Interview(){
  const [session,set]=useState<{id:string,left:number,end:number}|null>(null)
  const key=session?.id,until=session?.end
  useEffect(()=>{
    if(!key||!until)return
    const timer=window.setInterval(()=>{
      const left=Math.max(0,Math.ceil((until-Date.now())/1000))
      set(s=>s?.id===key&&s.left!==left?{id:key,left,end:left?until:0}:s)
    },250)
    return ()=>window.clearInterval(timer)
  },[key,until])
  return <>{samples.map((p,i)=><div id={'qa-'+i} className="interviewBody" key={p.role}>
    <aside className="questionNav">
      <span className="tagline">{p.track}面经 · {p.name}</span>
      <h3>{p.role}</h3><p>{p.interview}</p>
      <div className="subjects">{p.questions.map((q,j)=><a href={'#q'+i+j} key={q.theme}>{q.theme}</a>)}</div>
      <a href={'#cv-'+i} className="backResume">对照{p.name}的完整简历</a>
    </aside>
    <div className="prompts">{p.questions.map((task,j)=>{
      const id='q'+i+j
      const left=session?.id===id?session.left:null
      const running=left!==null&&left>0
      return <article key={id} id={id} className="prompt">
        <div className="promptLine"><span>{task.theme}</span><button onClick={()=>set(running?null:{id,left:60,end:Date.now()+60000})}>
          {running?<RotateCcw size={17}/>:<Timer size={17}/>}{running?'结束练习':left===0?'再练一次':'计时练习 60 秒'}</button>
        </div>
        <h3>{task.q}</h3>
        {running?<div className="countdown">
          <div style={{background:'conic-gradient(#5433cb '+left*6+'deg,#e1e1e2 0)'}}><strong role="timer">{left}</strong></div>
          <p>先讲判断，再说证据。计时结束后自动显示答案，练习不会录音。</p>
        </div>:<div className="response">
          <h4>{left===0?'时间到，看看参考回答':'参考回答'}</h4><p>{task.answer}</p>
          <div className="followUp"><h4>我会继续追问</h4><strong>{task.follow}</strong><p>{task.tip}</p></div>
          <aside className="critique"><b>我会这样帮你改</b>{coaching[i][j]}</aside>
        </div>}
      </article>
    })}</div>
  </div>)}</>
}

export default function Workshop(){
  return <>
    <section id="resume" className="sheet">
      <div className="area wrap">
        <div className="chapter">
          <div className="eyebrow" data-chapter="12   /   Résumé">简历优化 · 两份完整教学样板</div>
          <div><h2>同一段经历，<wbr/>怎么写进简历？</h2><p className="lead">林夏想把社团招新写进实习简历，周屿要在校招中讲清一次成本异常。看看我会追问什么、怎么改。两份均为虚构教学示范。</p><div className="jumpLinks"><a href="#cv-0">实习 · 林夏</a><a href="#cv-1">正职 · 周屿</a><Booklet/></div></div>
        </div>
        {samples.map((p,i)=><Resume p={p} index={i} key={p.name}/>)}
      </div>
    </section>
    <section className="area wrap questions" id="interview">
      <div className="chapter">
        <div className="eyebrow" data-chapter="13   /   Interview">定制面经 · 六组原创模拟问答</div>
        <div><h2>你的简历，<wbr/>就是下一道面试题。</h2><p className="lead">我会根据目标产品和你写进简历的细节出题。每题都附参考回答、追问和点评。点计时练习，可以先遮住答案自己讲。</p><div className="jumpLinks"><a href="#qa-0">实习面经 · 3 题</a><a href="#qa-1">正职面经 · 3 题</a><Booklet/></div></div>
      </div>
      <Interview/>
      <div className="afterNote"><span>正式练习后，我们会把卡住的那句写下来，补证据，再答一遍。</span><Booklet/></div>
    </section>
  </>
}
