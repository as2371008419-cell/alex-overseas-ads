"use client"
import {useRef} from "react"
import {ArrowDown,ArrowLeft,ArrowRight} from 'lucide-react'
import {groups,Tile} from './SectorCatalog'
const ads=groups.flatMap(({name,src,ads},i)=>ads.map((ad,j)=>({ad,src,name,i,j})))
const match=['游戏','短剧','网文','社交','AI 应用','工具应用','移动应用','在线教育','跨境电商','品牌出海','跨境电商','旅游预订','企业服务','品牌出海','品牌出海','']
export default function Sectors({current,choose,filter}:{current:number;choose:(n:number)=>void;filter:(s:string)=>void}){
  const preview=useRef<HTMLDivElement>(null)
  function show(n:number){
    choose(n)
    const el=preview.current
    if(el && el.getBoundingClientRect().top<20)el.scrollIntoView({block:'start'})
  }
  const {ad:[title,alt,place,action,q,example,metric],src,name,i,j}=ads[current]
  return <section className="atlas" id="sectors">
    <div className="deck">
      <div className="eyeline">03　/　行业与品类</div>
      <h2 className="display">16 个投放品类，<br/>你对哪个最有感觉？</h2>
      <p className="subline">游戏看留存，电商算利润，短剧追付费。点一张图，看看不同产品的广告怎么投。</p>
      <div className="atlasLayout" id="creative">
        <div ref={preview} className="adPreview" aria-live="polite">
          <div key={title} className="artPreview">
            <Tile src={src} index={j} label={alt}/>
            <div className="artTop">{place} · 模拟广告</div>
            <div className="artCaption"><strong>{title}</strong><span>{action} <ArrowRight size={14}/></span></div>
          </div>
          <div className="captionBody" key={current}>
            <span>{name}　/　关注{metric}</span>
            <h3>{q}</h3><p>{example}</p>
            <a href="#hiring" onClick={()=>filter(match[current])}>{match[current]?'查看'+match[current]+'相关岗位':'查看全部招聘岗位'} <ArrowDown size={15}/></a>
          </div>
          <div className="sectorControl">
            <button onClick={()=>choose((current+ads.length-1)%ads.length)} aria-label="上一个品类"><ArrowLeft size={16}/></button>
            <span aria-live="polite">{current+1} / 16</span>
            <button onClick={()=>choose((current+1)%ads.length)} aria-label="下一个品类"><ArrowRight size={16}/></button>
          </div>
        </div>
        <div className="shelfGrid">
          {groups.map(({ads,src,name},g)=><div key={name} className="kindGroup">
            <h3>{name}</h3>
            <div className="sectorOptions" role="group" aria-label={name}>
              {ads.map(([label],k)=><button key={label} aria-pressed={g===i&&j===k} onClick={()=>show(4*g+k)}>
                <Tile src={src} index={k}/><span>{label}</span>
              </button>)}
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </section>
}
