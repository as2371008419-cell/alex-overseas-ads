import {ArrowUpRight, Download} from 'lucide-react'
import data from './salary.json'

const lists=[
  ["海外广告投放","https://www.zhipin.com/zhaopin/23cf0df272bf2b651XJ-39W6/"],
  ["海外广告优化师","https://www.zhipin.com/zhaopin/3b19b4feb25609240XR-0927/"],
  ["海外投放优化师","https://www.zhipin.com/zhaopin/b96429d89128c9d20XZ73Ni4/"],
  ["国外广告投放","https://www.zhipin.com/zhaopin/7321d08e3a55c8bb1nx80964GA~~/"]
]
type Row=[string,string,string,string,number,number,number|null,number]
const sample=data as Row[]
const midpoint=(row:Row)=>(row[4]+row[5])*500
function stats(rows:Row[]){
  const points=rows.map(midpoint).sort((a,b)=>a-b)
  const count=rows.length
  const mean=points.reduce((a,b)=>a+b,0)/count
  const median=(points[Math.floor(count/2)]+points[Math.floor((count-1)/2)])/2
  return {count,mean,median}
}
const all=stats(sample)
const groups=['1-3年','3-5年','5-10年'].map(years=>({
  years:years.replace('-','–').replace('年',' 年'),...stats(sample.filter(row=>row[3]===years))
}))
const cities=new Set(sample.map(r=>r[1])).size
const money=(n:number)=>Math.round(n).toLocaleString('zh-CN')
const columns=['公司展示名','城市','岗位','工作经验','月薪下限（元）','月薪上限（元）','月薪区间中点（元）','标注薪数','列表关键词','招聘列表网址']
const lines=sample.map(([company,city,title,exp,low,high,months,source],i)=>
  [company,city,title,exp,low*1000,high*1000,midpoint(sample[i]),months??'未标注',...lists[source-1]])
const csv=[columns,...lines].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
const download='data:text/csv;charset=UTF-8,'+encodeURIComponent('\uFEFF'+csv)

export default function PayData(){
  return <div data-fade="" className="salaryData">
    <div className="payNumbers">
      <div>
        <h3>样本平均月薪（按报价中点）</h3>
        <div className="payHeroNumber"><sup>¥</sup>{money(all.mean)}</div>
        <p>月薪中点的中位数 ¥{money(all.median)}</p>
        <p>{cities} 个城市 · {all.count} 条海外投放招聘</p>
      </div>
      <div className="payChart">
        <h3>分年限看平均月薪</h3>
        {groups.map(({years,count,mean})=><div className="payBar" key={years}>
          <strong>{years}</strong><small>{count} 条</small><b>¥{money(mean)}</b>
          <div aria-hidden="true"><i style={{width:(mean/Math.max(...groups.map(g=>g.mean))*100)+'%'}}/></div>
        </div>)}
      </div>
    </div>
    <p className="salaryCampus"><b>应届参考。</b>深圳的两份品牌出海校招中，拓觅未来标注每月 6,000–10,000 元，正浩创新标注 14,000–17,000 元。下方按城市和品类可以查到各自的英语和专业要求。</p>
    <p className="acPayNote">2026 年 12 月整理自 BOSS 直聘。每条报价先取区间中点，再求平均。120 条中有 106 条要求至少一年经验。这个均值不能当作应届起薪。</p>
    <div className="paySources">
      <details>
        <summary>查看样本来源和算法</summary>
        <p>取下面四个公开列表的前 30 条，每条权重相同。例如 1 万到 2 万元的岗位按 1.5 万元计算。中位数是将各条中点从低到高排序后最中间的值。月薪统计不计额外发薪月数和奖金。</p>
        <p>总样本含 2 条在校或应届、4 条要求 1 年以内、8 条经验不限的岗位。分年限图只显示样本较多的三档。列表会更新，城市和公司分布也会影响均值，数据仅供了解招聘报价。</p>
        <div>{lists.map(([key,href])=><a key={key} href={href} target="_blank" rel="noreferrer">{key} <ArrowUpRight size={14}/></a>)}</div>
      </details>
      <a download="海外投放招聘月薪样本.csv" href={download}><Download size={15}/> 下载 {sample.length} 条明细</a>
    </div>
  </div>
}
