"use client"
import {useEffect,useState} from 'react'
import {ArrowUpRight,ArrowDown} from 'lucide-react'
import PullFrame from "./PullFrame"
import Comp from './Comp'
import Sectors from './Sectors'

const jobs=[
  ['实习','美团','北京','海外效果广告投放实习生','本科及以上，每周 5 天、3 个月。测试素材，跟进转化率和投入回报。','实习僧','https://www.shixiseng.com/intern/inn_dgrwly1mol8s?pcm=pc_SearchList','2027-02-06'],
  ['实习','微幕光影','杭州','海外短剧投放实习生','本科，每周 5 天、至少 3 个月。投短剧和小说，调整预算和出价，节假日也需看数据。','实习僧','https://www.shixiseng.com/intern/inn_fowcnzxkv6jp?pcm=pc_SearchList','2027-01-18'],
  ['校招','昆仑万维','北京','市场运营（含海外投放）','2027 届本科。用 Facebook、Google 和 TikTok 投放广告，比较不同市场和素材的效果。','牛客','https://www.nowcoder.com/jobs/detail/464798'],
  ['校招','9377 游戏','广州','海外广告投放助理','官网列出 4 人。本科及以上，需英语和数据分析能力。跟美术一起改广告，同时看新玩家数量与质量。','校招官网','https://special.9377.com/hr/search/school_filtrate.php?page=1&work_type=%E6%A0%A1%E6%8B%9B'],
  ['校招','沐瞳科技','上海','海外广告投放','2027 届秋招，本科及以上，专业不限。按市场调整 Facebook 和 Google 投放策略。','校招官网','https://moonton.jobs.feishu.cn/campus/m/position/7669698572300044590/detail'],
  ['社招','萤石','杭州','海外广告投放','本科及以上，3 年以上经验。对比不同市场的转化与广告回报，负责电商平台和独立站引流。','海康威视官网','https://talent.hikvision.com/home/socity/position?postId=E51A6726CE58D5D874B5C98E108FE2D1'],
  ['社招','翼投智能','上海','资深海外广告投放师','海外投放 5 年以上，含至少 3 年 Google Ads 深度实操。负责安装成本、留存与广告回报。','招聘官网','https://www.adflymobile.com/careers/jobs/7677846083767421238']
]

const archive=[
  ["跨境电商","海外广告优化实习生","上海米达思 · 2026 届实习，已截止","在 Google 和 Meta 优化师指导下搭建广告账户、整理关键词、写广告文案和数据报告。岗位要求英语六级或同等水平，能熟练使用 Excel。","选一款出海商品，把英文关键词按购买意图分组。每组写一条广告，讲清为什么这么选。","上海商学院就业网","https://jiuye.sbs.edu.cn/PositionDetail.aspx?zwid=34270"],
  ["休闲游戏","海外广告投放培训生","成都一心航 · 2026 年 12 月","参与 Meta、Google 和 TikTok 投放。把不同市场的安装成本和玩家留存、收入一起看。该岗位接受没有广告账户实操经验的同学。","准备一张分市场的数据表，解释为什么安装便宜，玩家却不一定留下来。","四川大学就业网","https://jy.scu.edu.cn/index/index/employjobdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh5eZuKutSyyWHddricp9CWi5qikaeWacSdqLqGfaK2w4iil5C4zNbGiL-E"],
  ["消费电子","海外广告投放专员","拓觅未来 · 2026 届校招","跟进 Facebook、Google 等渠道的广告表现，研究竞品如何吸引顾客，调整广告创意和投放策略。","为同一台投影仪试写两种开场，一种拍家庭影院，一种拍小户型。先说清你希望谁来买。","太原科技大学就业网","https://job.tyust.edu.cn/detail/career?id=673707"],
  ["影像 App","运营策划","广州光锥元 · 2025 年春招","工作涉及广告设计、投放、数据分析和内容运营。想试这个方向，也可以搜「运营策划」，再读职责里有没有海外投放。","选一个修图功能，写出 15 秒英文脚本，再画出从打开商店到首次导出图片的路径。","中南大学自动化学院","https://soa.csu.edu.cn/info/1034/8834.htm"]
];

function Hiring(){
  const [choice,pick]=useState('全部')
  const [date,setDate]=useState('2026-12-21')
  useEffect(()=>{setDate(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date()))},[])
  return <section className="wrap guidePart vacancies" id="hiring">
    <div className="guideHeading">
      <small>07　/　Open roles</small><h2>哪些公司在招？</h2>
      <p>先选实习、校招或社招，再点公司名看原文。记得核对毕业年份和截止日期。</p>
    </div>
    <div className="rolesTabs" aria-label="按招聘类型筛选" role="group">
      {['全部','实习','校招','社招'].map(k=><button key={k} aria-pressed={choice===k} onClick={()=>pick(k)}>{k}</button>)}
    </div>
    <div className="roleList" aria-live="polite">
    {jobs.filter(j=>choice==='全部'||choice===j[0]).map(([type,company,city,title,focus,source,href,deadline])=>
      <a key={company} href={href} target="_blank" rel="noreferrer" className="jobListing">
        <div><small>{type}　/　{city}</small><h3>{company}</h3></div>
        <div><strong>{title}</strong><p>{focus}</p></div>
        <div><span>{source}<ArrowUpRight size={18}/></span><small>{deadline?(date>deadline?'已过截止日':'截止')+' '+deadline:'查看招聘状态'}</small></div>
      </a>)}
    </div>
    <p className="refFoot">2026 年 12 月 21 日整理。岗位可能提前关闭，是否可投以招聘页面为准。</p>
    <details className="practiceArchive"><summary>想按招聘要求做作品？再看 4 份往期简章</summary>
      <div>{archive.map(([area,title,company,role,task,from,url])=><article key={title}>
        <small>{area} · {company}</small><h3>{title}</h3><p>{role}</p><p><b>可以这样练　</b>{task}</p>
        <a className="refLink" href={url} target="_blank" rel="noreferrer">{from} · 往期简章 <ArrowUpRight size={14}/></a>
      </article>)}</div>
    </details>
    <a href="#mentor" className="toMentor">有了目标岗位，下一步怎么准备？<ArrowDown size={19}/></a>
  </section>
}

export default function Market(){
  return <div className="guide">
    <section className="wrap guidePart demand" id="demand">
      <PullFrame variant="demand"><div className="guideHeading">
        <small>02　/　Demand</small>
        <h2>出海公司，<br/>有多需要投放？</h2>
        <p>游戏要找玩家，网店要找买家，企业软件要找客户。我整理的 120 条海外投放招聘，分布在 25 个城市。</p>
      </div></PullFrame>
      <div className="demandStats" data-fade="">
        <article>
          <h3>多少招聘信息提到了广告投放？</h3>
          <div className="demandBig"><b>97</b> / 506 个岗位</div>
          <p>平均约每 5 个就有 1 个。2026 年 11 至 12 月的样本来自外贸、跨境电商等行业，以广州和深圳为主，也包括运营岗。</p>
          <a className="refLink" href="https://www.sharehub.fun/zh/guides/cross-border-hiring-costs-2026/" target="_blank" rel="noreferrer">ShareHub · 506 份招聘信息 <ArrowUpRight size={14}/></a>
        </article>
        <article>
          <h3>哪些城市的出海岗位多？</h3>
          <div className="cityList">{['深圳','上海','广州'].map((city,i)=><div key={city}><small>0{i+1}</small><b>{city}</b></div>)}</div>
          <p>前程无忧近三年的出海职位数量稳中有升。2026 年需求排前三的是这三个城市，其中深圳占 20.4%，上海占 14.5%。</p>
          <a href="https://www.bjnews.com.cn/detail/1793158325129249.html" target="_blank" rel="noreferrer" className="refLink">新京报 · 前程无忧出海人才洞察 <ArrowUpRight size={14}/></a>
        </article>
      </div>
      <div className="guideInsight" data-fade="">
        <div><small>Alex 的判断</small><h3>未来几年，<br/>还有机会吗？</h3></div>
        <div><p>我看好海外投放的长期需求。平台可以<a href="https://support.google.com/google-ads/answer/10724817?hl=zh-Hans" target="_blank" rel="noreferrer">自动出价 ↗</a>，但选哪个市场、拍哪条广告、赚不赚钱，还得有人判断。</p>
        <p>找工作时，多搜几个名字。游戏公司常写「海外买量」或「UA」（获取新用户），电商团队会写「广告优化师」，也可以试试<a href="#hiring">「市场运营」</a>。</p>
        <small className="demandScope">以上是出海行业数据，未来投放岗位数量还受企业预算和招聘计划影响。</small></div>
      </div>
    </section>
    <Comp/>
    <Sectors/>
    <Hiring/>
  </div>
}
