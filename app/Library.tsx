"use client"
import {useEffect,useRef,useState} from 'react'
import {Layers,Play,X} from 'lucide-react'
import media from './media.json'

const clips=["/notes/v1.mp4","/notes/v2.mp4","/notes/v3.mp4","/notes/v4.mp4","/notes/v5.mp4","/notes/v6.mp4","/notes/v7.mp4","/notes/v8.mp4","/notes/v9.mp4","/notes/v10.mp4"]
const thumbs=["/notes/c1.jpg","/notes/c2.jpg","/notes/c3.jpg","/notes/c4.jpg","/notes/c5.jpg","/notes/c6.jpg","/notes/c7.jpg","/notes/c8.jpg","/notes/c9.jpg","/notes/c10.jpg"]
const pages=["/notes/p1.jpg","/notes/p2.jpg","/notes/p3.jpg","/notes/p4.jpg","/notes/p5.jpg","/notes/p6.jpg","/notes/p7.jpg","/notes/p8.jpg","/notes/p9.jpg","/notes/p10.jpg","/notes/p11.jpg","/notes/p12.jpg","/notes/p13.jpg","/notes/p14.jpg","/notes/p15.jpg","/notes/p16.jpg","/notes/p17.jpg","/notes/p18.jpg","/notes/p19.jpg","/notes/p20.jpg"]
const groups=['岗位入门','校园简历','模拟面试','选择 Offer','陪跑项目']
const topics=[ [0,2,3],[1,5],[4],[6],[7,8,9] ]

export default function Library(){
  const [topic,select]=useState(0)
  const [selected,open]=useState<{kind:'video'|'photo',id:number}|null>(null)
  const modal=useRef<HTMLDialogElement>(null)
  const showing=!!selected
  useEffect(()=>{if(showing)modal.current?.showModal()},[showing])
  function close(){modal.current?.close();open(null)}
  function shift(by:number){
    if(!selected)return
    const ids=selected.kind==='photo'?pages:clips
    open({...selected,id:(selected.id+by+ids.length)%ids.length})
  }
  return <section className="library" id="library">
    <div className="wrap area">
      <div className="chapter">
        <div className="eyebrow" data-chapter="14   /   Journal">Alex 的求职分享</div>
        <div><h2>用一条短片，<wbr/>讲清一个问题。</h2><p className="lead">10 条短视频和 5 组图文，每组 4 张。按你现在需要的主题选，点开就能看。</p></div>
      </div>
      <div className="topicSwitch" role="group" aria-label="分享主题">
        {groups.map((name,i)=><button key={name} aria-pressed={topic===i} onClick={()=>select(i)}>{name}</button>)}
      </div>
      <div className="shelf" key={topic}>
        <div className="videoList">
          {topics[topic].map(id=><button key={id} onClick={()=>open({kind:'video',id})}>
            <img src={thumbs[id]} alt="" width="54" height="79" loading="lazy"/>
            <span><b>{media.titles[id]}</b><small>短片 · 16 秒</small></span><Play size={18}/>
          </button>)}
        </div>
        <button className="album" onClick={()=>open({kind:'photo',id:topic*4})}>
          <span className="albumArt">{[2,1,0].map(i=><img key={i} src={pages[topic*4+i]} width="180" height="240" loading="lazy" alt=""/>)}</span>
          <span><Layers size={17}/>{media.slides[topic*4]} · 4 张</span>
        </button>
      </div>
    </div>
    <dialog ref={modal} className="player" aria-label="查看求职分享" onCancel={()=>open(null)} onClick={e=>{if(e.target===e.currentTarget)close()}}
      onKeyDown={e=>{if(e.target instanceof HTMLVideoElement)return;if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)}}>
      {selected&&<div>
        <div className="playerTitle"><strong>{selected.kind==='photo'?media.slides[selected.id]:media.titles[selected.id]}</strong><button onClick={close} aria-label="关闭分享"><X size={22}/></button></div>
        {selected.kind==='photo'?<img src={pages[selected.id]} alt={media.slides[selected.id]}/>:<video controls autoPlay playsInline key={selected.id} src={clips[selected.id]} poster={thumbs[selected.id]} aria-label={media.titles[selected.id]}/>}
        <div className="pageTurn"><button onClick={()=>shift(-1)}>{selected.kind==='photo'?'上一张':'上一条'}</button>
          <span aria-live="polite">{selected.id+1} / {selected.kind==='photo'?pages.length:clips.length}</span>
          <button onClick={()=>shift(1)}>{selected.kind==='photo'?'下一张':'下一条'}</button></div>
      </div>}
    </dialog>
  </section>
}
