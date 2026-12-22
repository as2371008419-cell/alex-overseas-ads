"use client";
import {useState} from "react";
import { Calculator } from "lucide-react";
function money(fen:number){
  return "¥"+(fen/100).toLocaleString("zh-CN",{maximumFractionDigits:2});
}
export default function Estimate(){
  const [salary,input]=useState('10000');
  const valid=/^\d{1,8}(?:\.\d{1,2})?$/.test(salary)&&Number(salary)>0;
  const amount=Math.round(Math.round(Number(salary)*100)*.4);
  return <div className="estimate">
    <div className="estimate-title"><Calculator size={24}/><h3>正职费用试算</h3></div>
    <label>Offer 税前月薪（元）<input inputMode="decimal" type="text" maxLength={11} value={salary} onChange={e=>input(e.target.value.trim())} onFocus={e=>e.target.select()} /></label>
    <div className="result" aria-live="polite">
      {valid?<><div>陪跑总费用<strong>{money(amount)}</strong></div>
        <div>抵扣定金后应补<strong>{amount>=79900?money(amount-79900):"请咨询确认"}</strong></div></>:
        <span>请输入有效月薪，最多保留两位小数。</span>}
    </div>
  </div>
}
