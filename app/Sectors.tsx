"use client"
import {useEffect,useRef,useState} from "react"
import {ArrowDown,ArrowLeft,ArrowRight,LayoutGrid,X} from "lucide-react"

import {groups,Tile} from "./SectorCatalog"

export default function Sectors(){
  const ref=useRef<HTMLElement>(null), move=useRef<(v:number)=>void>(()=>{})
  const [page,pick]=useState(0)
  const [chosen,select]=useState(()=>groups.map(()=>0))
  const directory=useRef<HTMLDialogElement>(null)
  function browse(){
    const modal=directory.current
    if(!modal)return
    modal.showModal()
    modal.scrollTop=0
  }
  function showAd(group:number,index:number,jump=false){
    select(previous=>previous.map((current,i)=>i===group?index:current))
    if(jump){
      directory.current?.close()
      move.current(group)
    }
  }
  const touch=useRef<[number,number]>([0,0])
  useEffect(()=>{
    const outer=ref.current!,stage=outer.querySelector<HTMLElement>('.sectorStage')!
    const cards=Array.from(stage.querySelectorAll<HTMLElement>('article'))
    const last=cards.length-1
    const route=outer.querySelector<HTMLElement>('.sectorRoute')!
    const good=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:635px) and (min-width:320px), (prefers-reduced-motion:no-preference) and (min-height:545px) and (min-width:840px)')
    let travel=0, run=0,step=0, raf=0, extra=0
    function paint(){
      raf=0
      if(!good.matches)return
      const now=outer.getBoundingClientRect().top
      if(now>innerHeight||now< -outer.offsetHeight)return
      // A small dwell at each centre lets students read between wheel gestures.
      const u=Math.min(last,Math.max(0,-now*last/run)),i=Math.floor(u)
      const v=Math.min(1,Math.max(0,(u-i-.085)/.83))
      const value=(i+v*v*(3-2*v))/last
      const d=value*travel + Math.min(1,value*last)*extra
      route.style.transform='translate3d('+(-d)+'px,0,0)'
      const slide=Math.min(last,Math.max(0,Math.round(value*last)))
      pick(slide)
      stage.style.setProperty('--progress',String(value))
      cards.forEach((card,i)=>{
        const distance=Math.min(1,Math.max(-1,i-last*value))
        card.inert=Math.abs(distance)>.55
        card.style.setProperty('--delta',String(distance))
        card.style.setProperty('--dim',String(Math.max(0,Math.abs(distance)*2-1)))
      })
    }
    function resize(){
      outer.toggleAttribute('data-horizontal',good.matches)
      if(!good.matches){
        route.style.removeProperty('transform')
        cards.forEach(c=>{c.inert=false;c.style.removeProperty('--delta');c.style.removeProperty('--dim')})
        return
      }
      step=cards[1].offsetLeft-cards[0].offsetLeft
      extra=Math.max(0,cards[0].offsetLeft-(stage.clientWidth-cards[0].offsetWidth)/2)
      travel=step*(cards.length-1)
      run=Math.round(Math.max(stage.clientHeight*2.55,travel*1.025))
      outer.style.height=(run+stage.offsetHeight)+'px'
      paint()
    }
    function request(){if(!raf)raf=requestAnimationFrame(paint)}
    move.current=(i:number)=>{
      if(!good.matches){
        cards[i]?.scrollIntoView({block:'start',behavior:'instant'})
        return
      }
      const top=outer.getBoundingClientRect().top+window.scrollY
      window.scrollTo({top:top+Math.min(last,Math.max(0,i))*run/last,behavior:'smooth'})
    }
    const ro=new ResizeObserver(resize)
    resize();ro.observe(stage)
    window.addEventListener('scroll',request,{passive:true})
    good.addEventListener('change',resize)
    return ()=>{cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('scroll',request);good.removeEventListener('change',resize)}
  },[])
  return <section id="sectors" className="sectorFilm" ref={ref} aria-label="投放品类">
    <div className="sectorStage">
      <h2 className="sectorMobile">06　/　投放品类　·　16 个方向</h2>
      <div className="sectorRoute" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}}
        onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current[0],dy=e.changedTouches[0].clientY-touch.current[1]
          if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.35)move.current(page+(dx<0?1:-1))}}>
        <div className="sectorTitle"><small>06　/　Sectors</small><h2>海外投放，<br/>选哪个品类？</h2>
          <p>从手游到工业设备，看看 16 个方向的广告怎么做。点小图，换一个产品。</p>
          <button type="button" className="sectorBrowse" onClick={browse}><LayoutGrid size={16}/> 全部 16 个方向</button>
        </div>
        {groups.map(({name,src,ads},i)=>{
          const index=chosen[i]
          const [category,alt,country,cta,question,detail,metric]=ads[index]
          return <article key={name} aria-label={name}>
            <div className="sectorArt">
              <div className="sectorVisual" key={category}><Tile src={src} label={alt} index={index}/></div>
              <span>{name}　/　{country}</span>
              <em aria-hidden="true">{cta} <ArrowRight size={14}/></em>
            </div>
            <div role="group" className="sectorOptions" aria-label={name+'细分品类'}>
              {ads.map(([type],j)=><button key={type} type="button" aria-pressed={index===j} onClick={()=>showAd(i,j)}>
                <Tile index={j} src={src}/>{type}
              </button>)}
            </div>
            <div className="sectorCaption" aria-live="polite">
              <h3>{question}</h3><p>{detail}</p>
              <div className="sectorMetric">重点看 <b>{metric}</b><small>模拟广告</small></div>
            </div>
          </article>
        })}
      </div>
      <div className="sectorControl">
        <button disabled={page===0} onClick={()=>move.current(page-1)} aria-label="上一种品类"><ArrowLeft size={18}/></button>
        <div aria-live="polite">0{page+1}/0{groups.length}</div>
        <button disabled={page===groups.length-1} onClick={()=>move.current(page+1)} aria-label="下一种品类"><ArrowRight size={18}/></button>
        <button type="button" className="sectorBrowse" onClick={browse}><LayoutGrid size={16}/> 全部 16 类</button>
        <i/><a href="#hiring"><span>看</span>招聘<span>公司</span> <ArrowDown size={16}/></a>
      </div>
    </div>
    <dialog className="sectorIndex" ref={directory} aria-label="全部投放品类" onClick={e=>{if(e.target===e.currentTarget)directory.current?.close()}}>
      <div>
        <header><h3>选择一个投放方向</h3>
          <button onClick={()=>directory.current?.close()} aria-label="关闭品类目录"><X size={20}/></button>
        </header>
        <div className="sectorTiles">
          {groups.map(({src,ads,name},i)=><section key={name}>
            <h4>{name}</h4>
            <div>{ads.map(([label],j)=><button key={label} onClick={()=>showAd(i,j,true)}>
              <Tile src={src} index={j}/>{label}
            </button>)}</div>
          </section>)}
        </div>
      </div>
    </dialog>
  </section>
}
