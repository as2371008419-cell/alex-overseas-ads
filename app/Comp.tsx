"use client"

import { useState } from "react"
import {Plus,ArrowRight} from "lucide-react"
import {groups,Tile} from "./SectorCatalog"

const paths=[
  ["用户增长","喜欢分析数据","新用户第二天还跑吗？","学会分析留存，试着设计一次打卡提醒，比较两组用户一周后的跑步次数。"],
  ["产品经理","喜欢琢磨体验","为什么有人注册完就走？","找几位同学试用，观察他们在哪一步卡住，画出更简单的首次跑步流程。"],
  ["市场进入策略（GTM）","喜欢研究市场","去日本，先把产品推给谁？","访谈当地跑者，比较竞品定价，再选第一批目标用户、卖点和上线渠道。"],
  ["创意策略","喜欢做内容","哪一句话能让人停下来？","同一条视频换两个开头，分别讲减压和备赛，看哪个带来的试用更多。"],
  ["投放负责人","喜欢做决策","下个月的钱往哪里投？","按国家和渠道比较每位付费用户的成本，再写一份预算分配方案，带团队验证。"]
]

const money = (value: number) => value.toLocaleString("zh-CN")

function Breakdown() {
  const [base, setBase] = useState(12000)
  const [months, setMonths] = useState(12)
  const [bonus, setBonus] = useState(2)
  const [rate, setRate] = useState(50)
  const guaranteed = base * months
  const target = base * bonus
  const variable = target * rate / 100
  return <div data-fade="" className="acPayTool">
    <div className="acPayMath">
      <div className="acPayInputs">
        <label>税前固定月薪 <b>¥{money(base)}</b>
          <input type="range" aria-label="税前固定月薪" min="4000" max="40000" step="500" value={base} aria-valuetext={money(base)+" 元"} onChange={e=>setBase(+e.target.value)}/>
        </label>
        <label>全年保证发放 <b>{months} 个月</b>
          <input type="range" aria-label="全年保证发放月数" min="12" max="16" value={months} aria-valuetext={months+" 个月"} onChange={e=>setMonths(+e.target.value)}/>
        </label>
        <label>目标绩效奖金 <b>{bonus} 个月</b>
          <input type="range" aria-label="目标绩效奖金月数" min="0" max="6" step="0.5" value={bonus} aria-valuetext={bonus+" 个月"} onChange={e=>setBonus(+e.target.value)}/>
        </label>
        <div className="acPayPayout" role="group" aria-label="绩效奖金兑现比例">
          <span>奖金兑现比例</span>
          {[0,50,100].map(percent=>
            <button key={percent} type="button" disabled={!bonus} aria-pressed={rate===percent} onClick={()=>setRate(percent)}>{percent}%</button>
          )}
        </div>
      </div>
      <div className="acPayResult" aria-live="polite" aria-atomic="true">
        <span>预计全年税前收入 · 教学试算</span>
        <strong><small>¥</small>{money(guaranteed+variable)}</strong>
        <div className="acPayMeter" aria-hidden="true">
          <i style={{width:100*guaranteed/(guaranteed+target)+"%"}}/>
          <i style={{width:100*variable/(guaranteed+target)+"%"}}/>
        </div>
        <p>固定收入 <b>¥{money(guaranteed)}</b></p>
        <p>假设兑现的奖金 <b>¥{money(variable)}</b></p>
        <p>若奖金全部兑现 <b>¥{money(guaranteed+target)}</b></p>
      </div>
    </div>
    <p className="acPayNote">按完整工作一年、月薪不变计算。保证发放月数已包含 12 个月工资。浮动奖金按固定月薪的倍数举例，不含补贴、提成、股权或个人扣款。</p>
    <div className="acPayAsk">
      <h3>聊 Offer 时，<br/>我会追问这三句。</h3>
      <div>
        <p>写着 14 薪，哪几个月是保证发的？试用期和入职不满一年怎么算？</p>
        <p>奖金看广告花费、回收还是利润？个人和团队的结果各占多少？</p>
        <p>按月还是按季度结算？发放时要满足哪些在岗条件，能写进 Offer 吗？</p>
      </div>
    </div>
  </div>
}

export function Career(){
  const [idx,pick]=useState(0)
  const [role,like,question,task]=paths[idx]
  return <section className="deck career" id="path">
    <div className="eyeline">04　/　发展方向</div>
    <h2 className="display">学会投放之后，<br/>你的选择更多了。</h2>
    <p className="subline">实习先跟一条广告，转正后逐步独立负责一个渠道。再往后，同一款跑步 App，可以让你练五种能力。</p>
    <div className="careerGrid">
      <div className="careerOptions">
        {paths.map(([name],i)=><button key={name} onClick={()=>pick(i)} aria-pressed={idx===i}>{name}<ArrowRight size={19}/></button>)}
      </div>
      <div className="careerArt" aria-live="polite"><Tile src={groups[1].src} index={2} label="跑者查看配速"/>
        <div key={role}><small>{like}　/　{role}</small><h3>{question}</h3><p>{task}</p></div>
      </div>
    </div>
  </section>
}

export function PayDetails(){
  return <div className="deck takeHome acPay" id="structure">
    <details><summary><div><small>算一算你的 Offer</small><h3>写着 14 薪，一定能拿满吗？</h3></div><Plus/></summary>
      <p>比如月薪 12,000 元、保底 12 薪，另外 2 薪看绩效。如果奖金只发一半，全年税前就是 15.6 万元。试试下方的滑块。</p>
      <Breakdown/>
    </details>
  </div>
}
