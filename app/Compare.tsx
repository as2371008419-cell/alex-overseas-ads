"use client"
import {useEffect,useRef,useState} from 'react'
import {ArrowRight,Check,ChevronRight,Download,X} from 'lucide-react'
import Workshop from './Workshop'
import Campaign from './Campaign'
const stages=[
  {tab:"改简历",title:"把社团招新写进简历。",solo:"只写「负责社团宣传」，面试官看不出你做过哪些判断。",help:"我和你翻出报名链接和签到表，区分报名人数与实际到场，把下一次的改法写进简历，再按这段经历设计追问。",actions:["简历优化","面经定制"],result:"两份简历的原稿、改稿和批注",button:"查看简历改稿"},
  {tab:"学投放",title:"同样花 240 美元，哪条广告更值？",solo:"只看点击量，你可能会把钱加给素材 A。",help:"我带你拆解美国和日本的两组广告，计算每次试用成本。看到数据对不上时，我们一起查是指标选错了，还是统计周期不同。",actions:["零基础投放教学","实时答疑"],result:"素材分析、模拟报表和下一轮测试方案",button:"查看两组投放案例"},
  {tab:"练面试",title:"一个问题，练到能接住追问。",solo:"只背一个标准答案，面试官换个目标就容易卡住。",help:"我会顺着你的项目往下问。先说判断依据，再改一个条件，看看你能不能调整结论。每轮复盘都留下下一次要补的证据。",actions:["模拟面试","定期复盘"],result:"六组原创面经、追问和点评",button:"查看模拟面经"},
  {tab:"选 Offer",title:"月薪一样，到手的条件可能很不同。",solo:"只看月薪和公司名，容易漏掉绩效条件、试用期和实际负责的市场。",help:"我们把两份录用条件放在一起，问清保底、奖金和带教。再对照申请表、简历和证明材料，核对任职时间和职责。",actions:["Offer 解析","背调准备"],result:"录用条件对照表和履历核对清单",button:"查看入职核对清单"}
]
function Visual({step}:{step:number}){
  if(step===0)return <div className="docArt">
    <div className="paperSample">
      <small>林夏 · 海外广告投放实习生</small>
      <h3>校园跑团招新</h3>
      <del>负责社团宣传，效果良好。</del>
      <p>按报名渠道核对 <b>48 人</b>的签到记录，实际到场 <b>27 人</b>。</p>
      <div><span>学生群</span><i style={{width:'48%'}}/><b>48%</b></div>
      <div><span>公众号</span><i style={{width:'71%'}}/><b>71%</b></div>
      <small>两个渠道的到场率</small>
    </div>
  </div>
  if(step===1)return <div className="phones">
    {[0,1].map(i=><div key={i}><img src={i?'/dawn.webp':'/stride.webp'} alt={i?'跑步新手按自己的速度练习':'冲刺跑鞋特写'}/><div><b>{i?'B':'A'}</b><strong>{i?'24':'12'} 次试用</strong><span>{i?'$10':'$20'} / 次</span></div></div>)}
  </div>
  if(step===2)return <div className="talkArt">
    <p>学生群报名的人更多，为什么还要保留公众号？</p>
    <p>公众号 17 人报名，12 人到场。到场率约 71%，高于学生群的 48%。</p>
    <p>如果同一个人点过两个链接，你把报名算给谁？</p>
  </div>
  return <div className="offerArt">
    <div><small>Offer A</small><h3>¥10,000 × 13</h3><p>保证发放 13 薪</p><b>保底 13 万元</b></div>
    <div><small>Offer B</small><h3>¥10,000 × 14</h3><p>12 薪固定，2 薪浮动</p><b>保底 12 万元</b></div>
  </div>
}
function Checklist(){
  return <div className="checkCopy">
    <h2>先问清，再决定。</h2>
    <p>同样是月薪一万，A 保底 13 万，B 保底 12 万。B 的 2 个月奖金如果兑现一半，两份年收入才相同。比较前先核对以下细节。</p>
    {[
      ['薪资写在哪里？','把月薪、保证发放月数、试用期待遇、奖金公式和发放时间逐项写下。争取由招聘方书面确认。'],
      ['第一年负责什么？','确认主要市场、广告平台、预算权限和谁来带你。问清考核按下载、留存还是广告回报计算。'],
      ['时间和岗位对得上吗？','核对简历、申请表、实习证明的起止日期、岗位和项目职责。对有差异的记录如实说明，别把模拟投放写成工作经历。'],
      ['哪些资料可以提供？','先了解背调范围和授权要求。征得证明人同意后再提供联系方式，隐去账户、客户和无关的个人资料。']
    ].map(([q,r])=><div key={q}><h3><Check size={18}/>{q}</h3><p>{r}</p></div>)}
  </div>
}
function Example({example,close}:{example:number;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const d=dialog.current!
    d.showModal()
    const handle=requestAnimationFrame(()=>{
      if(example===2)d.querySelector('#interview')?.scrollIntoView({behavior:'instant'})
      else d.scrollTop=0
    })
    return ()=>{cancelAnimationFrame(handle);d.close()}
  },[example])
  return <dialog ref={dialog} className="caseWindow" aria-label={stages[example].button} onCancel={close} onClick={e=>{
    const el=e.target as HTMLElement
    if(el===dialog.current){close();return}
    const a=el.closest<HTMLAnchorElement>('a[href^="#"]')
    if(a){e.preventDefault();dialog.current?.querySelector(a.hash)?.scrollIntoView({block:'start',behavior:'instant'})}
  }}>
    <div className="windowHead"><span>Alex　/　教学示范</span><button onClick={close} aria-label="关闭示范"><X size={19}/></button></div>
    <div className="windowPanel">{example===3?<Checklist/>:example===1?<Campaign/>:<Workshop/>}</div>
  </dialog>
}
export default function Compare({example,setExample}:{example:number|null;setExample:(n:number|null)=>void}){
  const [step,choose]=useState(0)
  const item=stages[step]
  return <section className="servicesPanel" id="services">
    <div className="deck">
      <div className="eyeline">07　/　Alex 的陪跑</div>
      <h2 className="display">从「我没经验」，<br/>到讲清一个项目。</h2>
      <p className="subline">带来一条你想投的招聘信息。我陪你从真实经历开始，做一份作品，练一场面试，再一起看 Offer。</p>
      <div className="mentoring" data-fade="">
        <div className="serviceTabs" role="group" aria-label="陪跑阶段">
          {stages.map(({tab},i)=><button key={tab} aria-pressed={i===step} onClick={()=>choose(i)}>{tab}</button>)}
        </div>
        <div className="serviceContent" key={step}>
          <div className={'diagram diagram'+step}><Visual step={step}/><small>教学示范 · 模拟数据</small></div>
          <div className="serviceInfo" aria-live="polite">
            <small>{item.actions.join('　＋　')}</small>
            <h3>{item.title}</h3>
            <p>{item.solo}</p><p>{item.help}</p>
            <div><Check size={16}/>{item.result}</div>
            <button onClick={()=>setExample(step)}>{item.button}<ChevronRight size={16}/></button>
          </div>
        </div>
      </div>
      <div className="caseExtras"><a href="/samples.pdf" download="Alex-简历与面经教学样册.pdf"><Download size={17}/>下载简历与面经样册</a><a href="#plans">查看陪跑费用 <ArrowRight size={16}/></a></div>
    </div>
    {example!==null&&<Example example={example} close={()=>setExample(null)}/>}
  </section>
}
