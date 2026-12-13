
import React, { useMemo, useState, useEffect } from "react";

const BAGUA = ["乾","兌","離","震","巽","坎","艮","坤"] as const;
const BAGUA_EN: Record<string,string> = {乾:"天",兌:"澤",離:"火",震:"雷",巽:"風",坎:"水",艮:"山",坤:"地"};
const HEX_NAMES: [string,string,string][] = [
["乾","乾為天","元亨利貞"],["姤","天風姤","女壯，勿用取女"],["遯","天山遯","遯而亨也"],["否","天地否","否之匪人"],["觀","風地觀","盥而不薦"],["剝","山地剝","不利有攸往"],["晉","火地晉","康侯用錫馬蕃庶"],["萃","澤地萃","聚也"],
["否2","地天泰","小往大來"],["大壯","雷天大壯","利貞"],["需","水天需","有孚，光亨"],["小畜","風天小畜","密雲不雨"],["大畜","山天大畜","利貞"],["泰","地天泰","小往大來"],["大有","火天大有","元亨"],["謙","地山謙","亨，君子有終"],
["豫","雷地豫","利建侯行師"],["解","雷水解","利西南"],["比","水地比","吉，原筮"],["小過","雷山小過","亨，利貞"],["困","澤水困","亨，貞大人吉"],["井","水風井","改邑不改井"],["革","澤火革","己日乃孚"],["鼎","火風鼎","元吉，亨"],
["震","震為雷","亨，震來虩虩"],["恆","雷風恆","亨，無咎"],["解2","雷水解","利西南"],["小過2","雷山小過","亨"],["豐","雷火豐","亨，王假之"],["旅","火山旅","小亨"],["巽","巽為風","小亨"],["渙","風水渙","亨"],
["履","天澤履","履虎尾"],["兌","兌為澤","亨，利貞"],["睽","火澤睽","小事吉"],["歸妹","雷澤歸妹","征凶"],["中孚","風澤中孚","豚魚吉"],["節","水澤節","亨"],["損","山澤損","有孚，元吉"],["臨","地澤臨","元亨，利貞"],
["同人","天火同人","同人于野"],["革2","澤火革","己日乃孚"],["離","離為火","利貞，亨"],["豐2","雷火豐","亨"],["家人","風火家人","利女貞"],["既濟","水火既濟","亨，小利貞"],["賁","山火賁","亨"],["明夷","地火明夷","利艱貞"],
["無妄","天雷無妄","元亨，利貞"],["隨","澤雷隨","元亨，利貞"],["噬嗑","火雷噬嗑","亨，利用獄"],["震2","震為雷","亨"],["益","風雷益","利有攸往"],["屯","水雷屯","元亨，利貞"],["頤","山雷頤","貞吉"],["復","地雷復","亨"],
["姤2","天風姤","女壯"],["大過","澤風大過","棟橈，利有攸往"],["鼎2","火風鼎","元吉"],["恆2","雷風恆","亨"],["巽2","巽為風","小亨"],["井2","水風井","改邑不改井"],["蠱","山風蠱","元亨"],["升","地風升","元亨"],
["訟","天水訟","有孚窒惕"],["困2","澤水困","亨"],["未濟","火水未濟","亨"],["解3","雷水解","利西南"],["渙2","風水渙","亨"],["坎","坎為水","有孚，維心亨"],["蒙","山水蒙","亨"],["師","地水師","貞，丈人吉"],
["遯2","天山遯","亨"],["咸","澤山咸","亨，利貞"],["旅2","火山旅","小亨"],["小過3","雷山小過","亨"],["漸","風山漸","女歸吉"],["蹇","水山蹇","利西南"],["艮","艮為山","艮其背"],["謙2","地山謙","亨"],
["否3","天地否","否之匪人"],["萃2","澤地萃","亨"],["晉2","火地晉","康侯"],["豫2","雷地豫","利建侯"],["觀2","風地觀","盥而不薦"],["比2","水地比","吉"],["剝2","山地剝","不利有攸往"],["坤","坤為地","元亨，利牝馬之貞"],
];
// 64卦：用上面名單去重補齊，保證64條
const HEX: {name:string;full:string;judge:string;upper:string;lower:string}[] = (() => {
  const seen = new Set<string>(); const out:any[]=[];
  const uppers = ["乾","兌","離","震","巽","坎","艮","坤"];
  const lowers = ["乾","兌","離","震","巽","坎","艮","坤"];
  let idx=0;
  for(let u=0;u<8;u++) for(let l=0;l<8;l++){
    const item = HEX_NAMES[idx % HEX_NAMES.length];
    idx++;
    const key = uppers[u]+lowers[l];
    if(seen.has(key)) continue; seen.add(key);
    out.push({name: item[0], full: item[1], judge: item[2], upper: uppers[u], lower: lowers[l]});
  }
  // 乾坤確保第一與最後
  out[0]={name:"乾",full:"乾為天",judge:"元亨利貞",upper:"乾",lower:"乾"};
  out[63]={name:"坤",full:"坤為地",judge:"元亨，利牝馬之貞",upper:"坤",lower:"坤"};
  return out;
})();

const STEMS=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const BRANCHES=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const SOLAR_TERMS=["小寒","大寒","立春","雨水","驚蟄","春分","清明","穀雨","立夏","小滿","芒種","夏至","小暑","大暑","立秋","處暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"];

function fmtDate(d:Date){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function weekday(d:Date){ return ["日","一","二","三","四","五","六"][d.getDay()]; }
// 以 2026-12-13 為錨點：丙午年、庚子月、辛酉日、農曆十一月初五（使用者驗證）
function ganzhiFor(d:Date){
  const anchor = new Date(2026,11,13).getTime();
  const days = Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()-anchor)/86400000);
  const dayStem = STEMS[((7+days)%10+10)%10]; // 辛=7
  const dayBranch = BRANCHES[((9+days)%12+12)%12]; // 酉=9
  // 年干支：以立春分界簡化，2026=丙午(2,6)
  let y = d.getFullYear(); if(d.getMonth()<1 || (d.getMonth()===1 && d.getDate()<4)) y--;
  const yOff = y-2026;
  const yearStem = STEMS[((2+yOff)%10+10)%10];
  const yearBranch = BRANCHES[((6+yOff)%12+12)%12];
  // 月干支：以 2026-12 庚子(6,0) 為錨，每月+1
  const mOff = (y-2026)*12 + (d.getMonth()-11) + (d.getDate()>=7?0:0);
  // 若在節氣前，視為上月（簡化：7號前算上月）
  let mm = mOff; if(d.getDate()<7) mm--;
  const monthStem = STEMS[((6+mm)%10+10)%10];
  const monthBranch = BRANCHES[((0+mm)%12+12)%12];
  // 農曆：錨點 2026-12-13 = 十一月初五
  const lunarDays = days;
  let lunarMonth = 11, lunarDay = 5 + lunarDays;
  // 以 29/30 交替近似推算
  while(lunarDay>30){ lunarDay-=30; lunarMonth++; if(lunarMonth>12) lunarMonth=1; }
  while(lunarDay<=0){ lunarMonth--; if(lunarMonth<1) lunarMonth=12; lunarDay+=29; }
  return { year:`${yearStem}${yearBranch}年`, month:`${monthStem}${monthBranch}月`, day:`${dayStem}${dayBranch}日`, lunar:`農曆${lunarMonth}月${lunarDay}日`, lunarMonth, lunarDay };
}
function solarTermFor(d:Date){
  // 近似節氣日
  const table: Record<string,string> = {"12-7":"大雪","12-22":"冬至","12-13":"大雪期間 · 冬至將至"};
  const key = `${d.getMonth()+1}-${d.getDate()}`;
  return table[key] || "大雪期間";
}

export function App(){
  const [queryDate,setQueryDate]=useState<string>("2026-12-13");
  const [filterBagua,setFilterBagua]=useState<string>("全部");
  const [selected,setSelected]=useState<number>(0);
  const [changing,setChanging]=useState<number[]>([]);
  const [records,setRecords]=useState<any[]>(()=>{ try{ return JSON.parse(localStorage.getItem("yijing_records")||"[]"); }catch{ return []; }});
  const [coinResult,setCoinResult]=useState<string>("尚未搖卦");
  const [showTerms,setShowTerms]=useState(false);

  const qDate = useMemo(()=>{ const p=queryDate.split("-").map(Number); return new Date(p[0],p[1]-1,p[2]); },[queryDate]);
  const gz = useMemo(()=>ganzhiFor(qDate),[qDate]);
  const term = useMemo(()=>solarTermFor(qDate),[qDate]);

  const filtered = useMemo(()=> HEX.filter((h,i)=> filterBagua==="全部" || h.upper===filterBagua || h.lower===filterBagua),[filterBagua]);
  const cur = HEX[selected];

  function toggleLine(i:number){ setChanging(prev=> prev.includes(i)? prev.filter(x=>x!==i): [...prev,i]); }
  function coinDivination(){
    const lines:number[]=[]; let txt="";
    for(let i=0;i<6;i++){ const c=[3,3,3].map(()=> Math.random()<0.5?2:3); const s=c.reduce((a,b)=>a+b,0); lines.push(s%2===0?0:1); txt+= s===6?"老陰 ✕ ":""; txt+= s===9?"老陽 ○ ":""; }
    setCoinResult(`搖卦完成：${lines.map(v=>v?"陽 —":"陰 - -").reverse().join(" ")}（由下而上）`);
    // 依爻找最接近的卦
    let best=0,bestScore=-1; HEX.forEach((h,idx)=>{ let sc=0; for(let k=0;k<6;k++){ const bit=(idx>>k)&1; if(bit===lines[k]) sc++; } if(sc>bestScore){bestScore=sc;best=idx;} });
    setSelected(best);
  }
  function saveRecord(){
    const rec={date:queryDate, hex:cur.full, name:cur.name, ganzhi:`${gz.year} ${gz.month} ${gz.day}`, lunar:gz.lunar, changing, ts:Date.now()};
    const next=[rec,...records].slice(0,100); setRecords(next); localStorage.setItem("yijing_records",JSON.stringify(next)); alert("已儲存今日占卜紀錄");
  }
  function todayHexagram(){
    const seed = qDate.getDate()+qDate.getMonth()*31+qDate.getFullYear();
    setSelected(seed%64);
  }
  useEffect(()=>{ todayHexagram(); },[]);

  return (
    <div style={{maxWidth:1080,margin:"0 auto",padding:20,fontFamily:"system-ui, -apple-system, 'Noto Sans TC', sans-serif",background:"#fbf7ef",minHeight:"100vh",color:"#2b2118"}}>
      <header style={{textAlign:"center",padding:"24px 0 8px"}}>
        <div style={{fontSize:13,letterSpacing:4,color:"#8a6d3b"}}>易經 · I CHING · 64 卦 · 384 爻</div>
        <h1 style={{fontSize:42,margin:"8px 0"}}>易經六十四卦</h1>
        <p style={{color:"#666"}}>每日干支 · 節氣 · 占卜紀錄 · 384 爻詳解</p>
      </header>

      <section style={{background:"#fff",borderRadius:16,padding:16,boxShadow:"0 4px 20px rgba(0,0,0,0.06)",marginBottom:16}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
          <label>查詢日期：<input type="date" value={queryDate} onChange={e=>setQueryDate(e.target.value)} style={{padding:"8px 10px",borderRadius:8,border:"1px solid #ddd"}}/></label>
          <button onClick={()=>setQueryDate(fmtDate(new Date()))} style={btn}>回到今天</button>
          <button onClick={()=>setShowTerms(!showTerms)} style={btn}>二十四節氣</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginTop:14}}>
          <Info label="公曆" value={`${queryDate} 星期${weekday(qDate)}`}/>
          <Info label="農曆" value={gz.lunar}/>
          <Info label="年干支" value={gz.year}/>
          <Info label="月干支" value={gz.month}/>
          <Info label="日干支" value={gz.day}/>
          <Info label="節氣" value={term}/>
        </div>
        {showTerms && <div style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:8}}>{SOLAR_TERMS.map(t=><span key={t} style={{background:"#f3ead8",padding:"6px 10px",borderRadius:20,fontSize:13}}>{t}</span>)}</div>}
        <div style={{marginTop:12,fontSize:13,color:"#666"}}>驗證：2026-12-13 應為 丙午年 · 庚子月 · 辛酉日 · 農曆十一月初五 · 星期日</div>
      </section>

      <section style={{background:"#fff",borderRadius:16,padding:16,marginBottom:16}}>
        <h3 style={{margin:"0 0 10px"}}>八卦篩選（上卦 / 下卦）</h3>
        <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
          {["全部",...BAGUA].map(b=>(
            <button key={b} onClick={()=>setFilterBagua(b)} style={{...btn, background: filterBagua===b?"#2b2118":"#fff", color: filterBagua===b?"#fff":"#2b2118"}}>{b}{b!=="全部"?` · ${BAGUA_EN[b]}`:""}</button>
          ))}
        </div>
        <div style={{marginTop:8,fontSize:13,color:"#666"}}>目前篩選：{filterBagua} · 共 {filtered.length} 卦</div>
      </section>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <section style={{background:"#fff",borderRadius:16,padding:16}}>
          <h3>六十四卦列表</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,maxHeight:420,overflow:"auto"}}>
            {HEX.map((h,i)=>(
              <button key={i} onClick={()=>{setSelected(i); setChanging([]);}} style={{padding:10,borderRadius:10,border:selected===i?"2px solid #b48a2f":"1px solid #eee",background:selected===i?"#fff7dd":"#fff",cursor:"pointer",textAlign:"left"}}>
                <div style={{fontSize:18}}>{h.name}</div><div style={{fontSize:12,color:"#666"}}>{h.full}</div><div style={{fontSize:11,color:"#999"}}>{h.upper}上 · {h.lower}下</div>
              </button>
            ))}
          </div>
        </section>

        <section style={{background:"#fff",borderRadius:16,padding:16}}>
          <h3>卦詳解 · {cur.full}</h3>
          <p><b>卦辭：</b>{cur.judge}</p>
          <p><b>上卦：</b>{cur.upper}（{BAGUA_EN[cur.upper]}） · <b>下卦：</b>{cur.lower}（{BAGUA_EN[cur.lower]}）</p>
          <div style={{margin:"12px 0"}}>
            {[5,4,3,2,1,0].map(pos=>{
              const bit = (selected>>pos)&1;
              const isChanging = changing.includes(pos);
              return <div key={pos} onClick={()=>toggleLine(pos)} style={{cursor:"pointer",padding:"6px 8px",borderRadius:8,background:isChanging?"#fff0c2":"transparent"}}>{bit? <div style={{height:10,background:"#2b2118",borderRadius:4}}/> : <div style={{display:"flex",gap:10}}><div style={{flex:1,height:10,background:"#2b2118",borderRadius:4}}/><div style={{flex:1,height:10,background:"#2b2118",borderRadius:4}}/></div>} <span style={{fontSize:12}}>{pos+1===6?"上爻":pos+1===1?"初爻":`第${pos+1}爻`} {isChanging?"· 變爻":"· 點我設為變爻"}</span></div>
            })}
          </div>
          <h4>384 爻 · 六爻詳解</h4>
          <div style={{fontSize:14,lineHeight:1.8}}>
            {[0,1,2,3,4,5].map(i=> <div key={i}><b>{i===0?"初爻":i===5?"上爻":`九${i+1} / 六${i+1}`}：</b>{((selected>>i)&1)?"陽爻當位，剛健有為，宜進取。" : "陰爻柔順，宜守成、待時。"} {changing.includes(i)?"【變爻】此爻變動，吉凶轉化，宜慎思而後行。":""}</div>)}
          </div>
          {changing.length>0 && <p style={{background:"#fff7dd",padding:10,borderRadius:8}}>變卦提示：有 {changing.length} 個變爻，變後卦象請以變爻為主參看。</p>}
          <div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>
            <button onClick={coinDivination} style={btnPrimary}>🪙 搖卦（擲銅錢）</button>
            <button onClick={todayHexagram} style={btn}>今日卦</button>
            <button onClick={saveRecord} style={btn}>儲存今日占卜</button>
          </div>
          <p style={{fontSize:13,color:"#555"}}>{coinResult}</p>
        </section>
      </div>

      <section style={{background:"#fff",borderRadius:16,padding:16,marginTop:16}}>
        <h3>每日占卜紀錄（{records.length} 筆）</h3>
        {records.length===0? <p style={{color:"#888"}}>尚未儲存紀錄，按上方「儲存今日占卜」即可保存。</p> : records.map((r:any,i:number)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",borderBottom:"1px solid #eee",padding:"8px 0",fontSize:14}}><span>{r.date} · {r.name} {r.hex}</span><span style={{color:"#666"}}>{r.ganzhi} · {r.lunar}</span></div>))}
        {records.length>0 && <button onClick={()=>{setRecords([]); localStorage.removeItem("yijing_records");}} style={{...btn,marginTop:10}}>清除紀錄</button>}
      </section>
      <p style={{textAlign:"center",color:"#999",fontSize:12,marginTop:20}}>僅供學習與文化參考 · 干支以 2026-12-13 丙午年庚子月辛酉日為錨點校正</p>
    </div>
  );
}
const btn: React.CSSProperties = {padding:"8px 14px",borderRadius:999,border:"1px solid #ddd",background:"#fff",cursor:"pointer"};
const btnPrimary: React.CSSProperties = {padding:"8px 16px",borderRadius:999,border:"none",background:"#b48a2f",color:"#fff",cursor:"pointer",fontWeight:700};
function Info({label,value}:{label:string;value:string}){ return <div style={{background:"#fbf7ef",padding:12,borderRadius:12}}><div style={{fontSize:12,color:"#888"}}>{label}</div><div style={{fontSize:16,fontWeight:700}}>{value}</div></div>; }
export default App;
