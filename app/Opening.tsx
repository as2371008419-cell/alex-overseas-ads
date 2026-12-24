"use client"
import {useEffect,useRef,useState} from "react"
import {ArrowDown,ArrowUpRight,Pause,Play,RotateCcw} from "lucide-react"
import PullFrame from "./PullFrame"
import type {startField} from "./constellation"

import {groups,Tile} from "./SectorCatalog"
const featured=[[0,0],[1,0],[2,1],[0,1],[2,0]]
export function Wordmark(){
  return <svg className="signature" viewBox="0 0 220 74" fill="currentColor" aria-hidden="true">
  <g transform="translate(32 0) skewX(-13)" fillRule="evenodd">
    <path d="M9 3h22l23 68H36l-4-13H8L4 71h-18ZM13 44h14l-7-24Z"/>
    <path d="M58 3h17v68H58z"/>
    <path d="M130 51H96c1 6 5 9 11 9 4 0 7-2 9-5l13 5c-4 8-12 12-23 12-17 0-27-10-27-26 0-15 11-26 26-26 17 0 26 11 25 31Zm-34-10h18c-1-6-4-9-9-9s-8 3-9 9Z"/>
    <path d="M130 21h19l8 13 8-13h18l-17 24 17 26h-19l-8-14-9 14h-18l18-26z"/>
  </g>
  <circle fill="#559fff" cx="211" cy="63" r="8"/>
</svg>
}

export function Outlook(){
  return <section className="outlookScene" aria-label="海外投放做什么">
    <div className="outlookHeadline"><PullFrame variant="question">
      <small>01　/　海外广告投放</small>
      <h2>把一款好产品，<br/>带到对的人面前。</h2>
      <p>假如你要帮一款国产手游找到美国玩家，你会先让他们看激烈的团战，还是只剩一滴血的翻盘？</p>
    </PullFrame></div>
    <div className="outlookCopy"><PullFrame variant="answer">
      <div><strong>1,020</strong> 亿美元</div>
      <p>AppsFlyer 估算，2026 年全球 App 获取新用户的广告支出同比增长 20%。</p>
      <p>投放人决定钱花在哪。你在 Meta 或 TikTok 测两条广告，看哪条带来的玩家更愿意留下来，再调整预算。</p>
      <a className="refLink" href="https://www.appsflyer.com/company/newsroom/pr/app-ad-spend-chatgpt/" target="_blank" rel="noreferrer">AppsFlyer · 全年数据含预测 <ArrowUpRight size={14}/></a>
    </PullFrame></div>
    <a href="#demand" className="outlookMore">我能入行吗 <ArrowDown size={16}/></a>
  </section>
}

export default function Opening({watch,choose}:{watch:()=>void;choose:(n:number)=>void}){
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
      <div className="satellites" aria-label="选择海外投放品类">
        {featured.map(([g,j],i)=>{
          const {src,ads}=groups[g]
          return <a key={g+'-'+j} className="spot" href="#creative" onClick={()=>choose(g*4+j)} aria-label={'了解'+ads[j][0]}>
            <div className="spotFace"><Tile src={src} index={j}/><b>{ads[j][0]}</b></div>
          </a>
        })}
      </div>
      <div className="slogan"><PullFrame variant="hero" key={take}>
        <div className="introTag">大学生求职指南<i/>实习与校招</div>
        <h1><span>第一份工作，</span><span>试试<mark>海外投放。</mark></span></h1>
        <p>专业不对口，简历上也没有相关实习？<br/>我是 Alex，带你从游戏、短剧和 App 里，<br/>找到适合你的第一份工作。</p>
        <div className="startHere">
          <a href="#market">为什么选海外投放 <ArrowDown size={16}/></a>
          <button type="button" className="openingTrailer" aria-label="播放求职漫剧《渡海录》，1 分 36 秒" onClick={watch}>
            <i><Play size={13} fill="currentColor"/></i>看《渡海录》<span>01:36</span>
          </button>
        </div>
      </PullFrame></div>
      <div className="openingBottom">
        <a className="viewFilm" href="#sectors"><i><ArrowDown size={15}/></i>探索 16 个投放品类</a>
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
