"use client"
import {useEffect,useRef,useState} from "react"
import {ArrowDown,ArrowUpRight,Pause,Play,RotateCcw} from "lucide-react"
import PullFrame from "./PullFrame"
import type {startField} from "./constellation"

const jumps=[
  ["market","行业前景"],["salary","岗位薪资"],["path","成长路线"],
  ["sectors","投放品类"],["hiring","招聘公司"]
]

export function Wordmark(){
  return <svg className="signature" viewBox="0 0 220 74" fill="currentColor" aria-hidden="true">
  <g transform="translate(32 0) skewX(-13)" fillRule="evenodd">
    <path d="M9 3h22l23 68H36l-4-13H8L4 71h-18ZM13 44h14l-7-24Z"/>
    <path d="M58 3h17v68H58z"/>
    <path d="M130 51H96c1 6 5 9 11 9 4 0 7-2 9-5l13 5c-4 8-12 12-23 12-17 0-27-10-27-26 0-15 11-26 26-26 17 0 26 11 25 31Zm-34-10h18c-1-6-4-9-9-9s-8 3-9 9Z"/>
    <path d="M130 21h19l8 13 8-13h18l-17 24 17 26h-19l-8-14-9 14h-18l18-26z"/>
  </g>
  <circle fill="#ff512e" cx="211" cy="63" r="8"/>
</svg>
}

export function Outlook(){
  return <section className="outlookScene" aria-label="岗位前景">
    <div className="outlookHeadline"><PullFrame variant="question">
      <small>01　/　Outlook　岗位前景</small>
      <h2>产品走向海外，<br/>谁来找<span>新用户？</span></h2>
    </PullFrame></div>
    <div className="outlookCopy"><PullFrame variant="answer">
      <div><strong>1,020</strong> 亿美元</div>
      <p>2026 年，全球 App 为吸引新用户投入了这么多广告费，比上年多了 20%。</p>
      <p>这就是海外投放的工作。比如帮一款手游找美国玩家，你要选平台、试广告，再算花了多少钱，有多少人留下来玩。</p>
      <a className="refLink" href="https://www.appsflyer.com/company/newsroom/pr/app-ad-spend-chatgpt/" target="_blank" rel="noreferrer">AppsFlyer · 2026 年度报告 <ArrowUpRight size={14}/></a>
    </PullFrame></div>
    <a href="#demand" className="outlookMore">看市场需求 <ArrowDown size={16}/></a>
  </section>
}

export default function Opening({watch}:{watch:()=>void}){
  const [take,retake]=useState(0)
  const canvas=useRef<HTMLDivElement>(null)
  const player=useRef<ReturnType<typeof startField>>(undefined)
  const [ready,show]=useState(false),[paused,pause]=useState(false)
  useEffect(()=>{
    let alive=true
    import("./constellation").then(({startField})=>{
      if(canvas.current&&alive)player.current=startField(canvas.current,()=>show(true))
    }).catch(()=>show(false))
    return ()=>{alive=false;player.current?.dispose()}
  },[])
  return <section className="launch" id="home" aria-label="Alex的海外投放陪跑">
    <div id="market" className="outlookMark"/>
    <div className="stageSticky">
    <div className="opening">
    <div className={'cosmos'+(paused?' still':'')}>
      <div className="horizon" aria-hidden="true"><i/></div>
      <div className={'field'+(ready?' playing':'')} ref={canvas} aria-hidden="true"/>
      <div className="satellites" aria-label="海外投放求职指南">
        {jumps.map(([id,text])=><a className="pointer" key={id} href={'#'+id}>
          <span><svg viewBox="0 0 17 19" aria-hidden="true"><path fill="currentColor" stroke="white" strokeWidth="1.25" strokeLinejoin="round" d="M1 1 16 9 8.4 10.1 5.1 18Z"/></svg><b>{text}</b></span>
        </a>)}
      </div>
      <div className="slogan"><PullFrame variant="hero" key={take}>
        <h1><span>海外投放<i>，</i></span><span>值得入行吗<em>?</em></span></h1>
        <p>我是 Alex。找第一份工作，<span>先看谁在招、给多少、以后能做什么。</span></p>
      </PullFrame></div>
      <div className="openingBottom">
        <a className="viewFilm" href="#market"><i><ArrowDown size={15}/></i><b>从</b>岗位前景<b>开始</b></a>
        <button type="button" className="openingTrailer" aria-label="播放求职漫剧《渡海录》，1 分 36 秒" onClick={watch}>
          <i><Play size={13} fill="currentColor"/></i>看《渡海录》<span>01:36</span>
        </button>
        <div className="motionKeys">
          {ready&&<><span>拖动地球</span>
            <button aria-label={paused?'继续动画':'暂停动画'} title={paused?'继续动画':'暂停动画'} onClick={()=>{player.current?.pause(!paused);pause(!paused)}}>{paused?<Play size={14}/>:<Pause size={14} fill="currentColor"/>}</button>
            <button aria-label="重播开场" title="重播开场" onClick={()=>{player.current?.pause(false);pause(false);player.current?.replay();retake(x=>x+1)}}><RotateCcw size={15}/></button>
          </>}
        </div>
      </div>
    </div>
    </div>
    <Outlook/>
    </div>
  </section>
}

export function Mentor({watch}:{watch:()=>void}){
  return <section className="mentor" id="mentor">
    <img src="/desk.webp" alt="桌面摆着简历草稿、跑步广告素材和铅笔" loading="lazy"/>
    <div className="wrap" data-fade="">
      <small>08　/　Meet Alex</small>
      <h2>看中了岗位，<br/>简历里却没项目？</h2>
      <p>我是 Alex，陪大学生准备海外广告投放实习和校招。你带来一条想投的招聘信息，我们从你做过的事里找证据。</p>
      <p>比如做过社团招新，就从报名渠道、到场率和下一次怎么改聊起。缺少投放经验，我们一起拆一条海外广告，完成能在面试里讲清楚的练习。</p>
      <div className="mentorActions">
        <a href="#services">看我怎么陪你准备 <ArrowDown size={17}/></a>
        <button className="viewFilm" aria-label="播放求职漫剧《渡海录》" onClick={watch}><i><Play fill="currentColor" size={13}/></i>看《渡海录》<span>01:36</span></button>
      </div>
    </div>
  </section>
}
