"use client";
import {useState} from 'react';
import {Download,Copy,Check} from 'lucide-react';
import type {Goal} from './content';

export default function Consult({initial}:{initial:Goal}){
  const [failed,setFailed]=useState(false);
  const [copied,setCopied]=useState(false);
  const [fallback,show]=useState(false);
  const intro=initial==="还没决定"?"想了解海外广告投放职业陪跑，正在比较实习和正职两个项目。":"想了解海外广告投放的"+initial+"。";
  const message="Alex 你好，我"+intro+"我目前的求职进度是____，最想解决的是____。";
  return <section className="contact">
    <h2>{initial==="还没决定"?"微信咨询":initial+"咨询"}</h2>
    {!failed ? <>
      <p>微信扫码添加 Alex，或保存后在微信中识别。</p>
      <div className="qr ready">
        <img src="/wechat.png" width="736" height="736" alt="Alex 的微信好友二维码" onError={()=>setFailed(true)}/>
      </div>
    </> : <p role="status">二维码加载失败，请试试下方的保存按钮。</p>}
    <a className="saveQR" href="/wechat.png" download="Alex-微信二维码.png"><Download size={17} aria-hidden="true"/>保存二维码</a>
    <p className="example">{message}</p>
    <button className="pill dark" onClick={async()=>{
      try{await navigator.clipboard.writeText(message);setCopied(true);setTimeout(()=>setCopied(false),2200)}
      catch{show(true)}
    }}>{copied?<Check size={18}/>:<Copy size={18}/>}{copied?"已复制":"复制这段话"}</button>
    {fallback&&<p role="status">请长按或选中上面的文字复制。</p>}
  </section>
}
