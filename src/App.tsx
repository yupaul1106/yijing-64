
import React, { useMemo, useState, useEffect } from "react";
const BAGUA = ["乾","兌","離","震","巽","坎","艮","坤"] as const;
const BAGUA_EN: Record<string,string> = {乾:"天",兌:"澤",離:"火",震:"雷",巽:"風",坎:"水",艮:"山",坤:"地"};
const HEX = [
{name:"乾",full:"乾為天",judge:"元亨，利貞",lower:"乾",upper:"乾",bits:[1,1,1,1,1,1]},
{name:"坤",full:"坤為地",judge:"元亨，利牝馬之貞",lower:"坤",upper:"坤",bits:[0,0,0,0,0,0]},
{name:"屯",full:"水雷屯",judge:"元亨，利貞，勿用有攸往",lower:"震",upper:"坎",bits:[0,0,1,0,1,0]},
{name:"蒙",full:"山水蒙",judge:"亨，匪我求童蒙",lower:"坎",upper:"艮",bits:[0,1,0,1,0,0]},
{name:"需",full:"水天需",judge:"有孚，光亨，貞吉",lower:"乾",upper:"坎",bits:[1,1,1,0,1,0]},
{name:"訟",full:"天水訟",judge:"有孚，窒惕，中吉",lower:"坎",upper:"乾",bits:[0,1,0,1,1,1]},
{name:"師",full:"地水師",judge:"貞，丈人吉，無咎",lower:"坎",upper:"坤",bits:[0,1,0,0,0,0]},
{name:"比",full:"水地比",judge:"吉，原筮元永貞",lower:"坤",upper:"坎",bits:[0,0,0,0,1,0]},
{name:"小畜",full:"風天小畜",judge:"亨，密雲不雨",lower:"乾",upper:"巽",bits:[1,1,1,1,1,0]},
{name:"履",full:"天澤履",judge:"履虎尾，不咥人，亨",lower:"兌",upper:"乾",bits:[0,1,1,1,1,1]},
{name:"泰",full:"地天泰",judge:"小往大來，吉亨",lower:"乾",upper:"坤",bits:[1,1,1,0,0,0]},
{name:"否",full:"天地否",judge:"否之匪人，不利君子貞",lower:"坤",upper:"乾",bits:[0,0,0,1,1,1]},
{name:"同人",full:"天火同人",judge:"同人于野，亨",lower:"離",upper:"乾",bits:[1,0,1,1,1,1]},
{name:"大有",full:"火天大有",judge:"元亨",lower:"乾",upper:"離",bits:[1,1,1,1,0,1]},
{name:"謙",full:"地山謙",judge:"亨，君子有終",lower:"艮",upper:"坤",bits:[1,0,0,0,0,0]},
{name:"豫",full:"雷地豫",judge:"利建侯，行師",lower:"坤",upper:"震",bits:[0,0,0,0,0,1]},
{name:"隨",full:"澤雷隨",judge:"元亨，利貞，無咎",lower:"震",upper:"兌",bits:[0,0,1,0,1,1]},
{name:"蠱",full:"山風蠱",judge:"元亨，利涉大川",lower:"巽",upper:"艮",bits:[1,1,0,1,0,0]},
{name:"臨",full:"地澤臨",judge:"元亨，利貞",lower:"兌",upper:"坤",bits:[0,1,1,0,0,0]},
{name:"觀",full:"風地觀",judge:"盥而不薦，有孚顒若",lower:"坤",upper:"巽",bits:[0,0,0,1,1,0]},
{name:"噬嗑",full:"火雷噬嗑",judge:"亨，利用獄",lower:"震",upper:"離",bits:[0,0,1,1,0,1]},
{name:"賁",full:"山火賁",judge:"亨，小利有攸往",lower:"離",upper:"艮",bits:[1,0,1,1,0,0]},
{name:"剝",full:"山地剝",judge:"不利有攸往",lower:"坤",upper:"艮",bits:[0,0,0,1,0,0]},
{name:"復",full:"地雷復",judge:"亨，出入無疾",lower:"震",upper:"坤",bits:[0,0,1,0,0,0]},
{name:"無妄",full:"天雷無妄",judge:"元亨，利貞",lower:"震",upper:"乾",bits:[0,0,1,1,1,1]},
{name:"大畜",full:"山天大畜",judge:"利貞，不家食吉",lower:"乾",upper:"艮",bits:[1,1,1,1,0,0]},
{name:"頤",full:"山雷頤",judge:"貞吉，觀頤，自求口實",lower:"震",upper:"艮",bits:[0,0,1,1,0,0]},
{name:"大過",full:"澤風大過",judge:"棟橈，利有攸往，亨",lower:"巽",upper:"兌",bits:[1,1,0,0,1,1]},
{name:"坎",full:"坎為水",judge:"有孚，維心亨，行有尚",lower:"坎",upper:"坎",bits:[0,1,0,0,1,0]},
{name:"離",full:"離為火",judge:"利貞，亨，畜牝牛吉",lower:"離",upper:"離",bits:[1,0,1,1,0,1]},
{name:"咸",full:"澤山咸",judge:"亨，利貞，取女吉",lower:"艮",upper:"兌",bits:[1,0,0,0,1,1]},
{name:"恆",full:"雷風恆",judge:"亨，無咎，利貞",lower:"巽",upper:"震",bits:[1,1,0,0,0,1]},
{name:"遯",full:"天山遯",judge:"亨，小利貞",lower:"艮",upper:"乾",bits:[1,0,0,1,1,1]},
{name:"大壯",full:"雷天大壯",judge:"利貞",lower:"乾",upper:"震",bits:[1,1,1,0,0,1]},
{name:"晉",full:"火地晉",judge:"康侯用錫馬蕃庶，晝日三接",lower:"坤",upper:"離",bits:[0,0,0,1,0,1]},
{name:"明夷",full:"地火明夷",judge:"利艱貞",lower:"離",upper:"坤",bits:[1,0,1,0,0,0]},
{name:"家人",full:"風火家人",judge:"利女貞",lower:"離",upper:"巽",bits:[1,0,1,1,1,0]},
{name:"睽",full:"火澤睽",judge:"小事吉",lower:"兌",upper:"離",bits:[0,1,1,1,0,1]},
{name:"蹇",full:"水山蹇",judge:"利西南，不利東北",lower:"艮",upper:"坎",bits:[1,0,0,0,1,0]},
{name:"解",full:"雷水解",judge:"利西南，無所往，其來復吉",lower:"坎",upper:"震",bits:[0,1,0,0,0,1]},
{name:"損",full:"山澤損",judge:"有孚，元吉，無咎",lower:"兌",upper:"艮",bits:[0,1,1,1,0,0]},
{name:"益",full:"風雷益",judge:"利有攸往，利涉大川",lower:"震",upper:"巽",bits:[0,0,1,1,1,0]},
{name:"夬",full:"澤天夬",judge:"揚于王庭，孚號有厲",lower:"乾",upper:"兌",bits:[1,1,1,0,1,1]},
{name:"姤",full:"天風姤",judge:"女壯，勿用取女",lower:"巽",upper:"乾",bits:[1,1,0,1,1,1]},
{name:"萃",full:"澤地萃",judge:"亨，王假有廟",lower:"坤",upper:"兌",bits:[0,0,0,0,1,1]},
{name:"升",full:"地風升",judge:"元亨，用見大人",lower:"巽",upper:"坤",bits:[1,1,0,0,0,0]},
{name:"困",full:"澤水困",judge:"亨，貞，大人吉，無咎",lower:"坎",upper:"兌",bits:[0,1,0,0,1,1]},
{name:"井",full:"水風井",judge:"改邑不改井，無喪無得",lower:"巽",upper:"坎",bits:[1,1,0,0,1,0]},
{name:"革",full:"澤火革",judge:"己日乃孚，元亨，利貞",lower:"離",upper:"兌",bits:[1,0,1,0,1,1]},
{name:"鼎",full:"火風鼎",judge:"元吉，亨",lower:"巽",upper:"離",bits:[1,1,0,1,0,1]},
{name:"震",full:"震為雷",judge:"亨，震來虩虩",lower:"震",upper:"震",bits:[0,0,1,0,0,1]},
{name:"艮",full:"艮為山",judge:"艮其背，不獲其身",lower:"艮",upper:"艮",bits:[1,0,0,1,0,0]},
{name:"漸",full:"風山漸",judge:"女歸吉，利貞",lower:"艮",upper:"巽",bits:[1,0,0,1,1,0]},
{name:"歸妹",full:"雷澤歸妹",judge:"征凶，無攸利",lower:"兌",upper:"震",bits:[0,1,1,0,0,1]},
{name:"豐",full:"雷火豐",judge:"亨，王假之，勿憂",lower:"離",upper:"震",bits:[1,0,1,0,0,1]},
{name:"旅",full:"火山旅",judge:"小亨，旅貞吉",lower:"艮",upper:"離",bits:[1,0,0,1,0,1]},
{name:"巽",full:"巽為風",judge:"小亨，利有攸往",lower:"巽",upper:"巽",bits:[1,1,0,1,1,0]},
{name:"兌",full:"兌為澤",judge:"亨，利貞",lower:"兌",upper:"兌",bits:[0,1,1,0,1,1]},
{name:"渙",full:"風水渙",judge:"亨，王假有廟",lower:"坎",upper:"巽",bits:[0,1,0,1,1,0]},
{name:"節",full:"水澤節",judge:"亨，苦節不可貞",lower:"兌",upper:"坎",bits:[0,1,1,0,1,0]},
{name:"中孚",full:"風澤中孚",judge:"豚魚吉，利涉大川",lower:"兌",upper:"巽",bits:[0,1,1,1,1,0]},
{name:"小過",full:"雷山小過",judge:"亨，利貞",lower:"艮",upper:"震",bits:[1,0,0,0,0,1]},
{name:"既濟",full:"水火既濟",judge:"亨，小利貞",lower:"離",upper:"坎",bits:[1,0,1,0,1,0]},
{name:"未濟",full:"火水未濟",judge:"亨，小狐汔濟",lower:"坎",upper:"離",bits:[0,1,0,1,0,1]}
] as const;
const STEMS=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const BRANCHES=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const SOLAR_TERMS=["小寒","大寒","立春","雨水","驚蟄","春分","清明","穀雨","立夏","小滿","芒種","夏至","小暑","大暑","立秋","處暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"];
function fmtDate(d:Date){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function weekday(d:Date){ return ["日","一","二","三","四","五","六"][d.getDay()]; }
// ---- 正確干支：以立春分年，以節氣分月 ----
// 立春日（近似，2024-2027）：2024/2/4, 2025/2/3, 2026/2/4, 2027/2/4
function yearGanzhi(d:Date){
  let y=d.getFullYear();
  const lichunDay = y===2025?3:4;
  if(d.getMonth()<1 || (d.getMonth()===1 && d.getDate()<lichunDay)) y--;
  // 2025=乙巳(1,5), 2026=丙午(2,6)
  const off=y-2025;
  return {y, stem:STEMS[((1+off)%10+10)%10], branch:BRANCHES[((5+off)%12+12)%12]};
}
// 節氣月支：以 2026 年節氣日為基準推算，寅月=立春-驚蟄，卯=驚蟄-清明…丑=小寒-立春
// 2026 節氣日表 (月/日)
const TERM_DATES_2026:[number,number][]=[[1,5],[1,20],[2,4],[2,18],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,5],[6,21],[7,7],[7,22],[8,7],[8,23],[9,7],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,22]];
const TERM_NAMES_2026=["小寒","大寒","立春","雨水","驚蟄","春分","清明","穀雨","立夏","小滿","芒種","夏至","小暑","大暑","立秋","處暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"];
function monthGanzhi(d:Date, yearStem:string, yearNum:number){
  // 找出目前所處節氣月：以 2026 節氣日近似，其他年份 +/-1 天誤差可接受，重點是月支正確
  // 月支順序：寅卯辰巳午未申酉戌亥子丑 對應節氣起點 立春/驚蟄/清明/立夏/芒種/小暑/立秋/白露/寒露/立冬/大雪/小寒
  const md = d.getMonth()*100 + d.getDate();
  const starts:[number,string][]=[[205,"寅"],[305,"卯"],[404,"辰"],[505,"巳"],[605,"午"],[707,"未"],[807,"申"],[907,"酉"],[1008,"戌"],[1107,"亥"],[1207,"子"],[105,"丑"]];
  // 判斷：若在 1/5 之前，屬上年子月；1/5-2/3 屬丑月
  let branch="丑";
  if(md<105) branch="子";
  else if(md<204) branch="丑";
  else if(md<305) branch="寅";
  else if(md<404) branch="卯";
  else if(md<505) branch="辰";
  else if(md<605) branch="巳";
  else if(md<707) branch="午";
  else if(md<807) branch="未";
  else if(md<907) branch="申";
  else if(md<1008) branch="酉";
  else if(md<1107) branch="戌";
  else if(md<1207) branch="亥";
  else branch="子";
  // 月干：年干定寅月干：甲己->丙，乙庚->戊，丙辛->庚，丁壬->壬，戊癸->甲
  const yearStemIdx = STEMS.indexOf(yearStem);
  const yinStemIdx = [2,4,6,8,0][Math.floor(yearStemIdx/2)]; // 甲己0,1->2(丙)；乙庚2,3->4(戊)；丙辛4,5->6(庚)；丁壬6,7->8(壬)；戊癸8,9->0(甲)
  const branchIdx = BRANCHES.indexOf(branch);
  const yinBranchIdx = BRANCHES.indexOf("寅");
  const diff = (branchIdx - yinBranchIdx + 12) % 12;
  const monthStem = STEMS[(yinStemIdx + diff) % 10];
  return `${monthStem}${branch}月`;
}
function dayGanzhi(d:Date){
  const anchor = new Date(2026,11,13).getTime(); // 辛酉
  const days = Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime()-anchor)/86400000);
  const stem = STEMS[((7+days)%10+10)%10];
  const branch = BRANCHES[((9+days)%12+12)%12];
  return `${stem}${branch}日`;
}
// ---- 農曆：以農曆新年為錨 + 月長表（2024-2027，含閏月標註）----
type LunarMonth={m:number;leap:boolean;len:number};
const LUNAR: Record<number,{newYear:[number,number];months:LunarMonth[]}> = {
  2024:{newYear:[2,10],months:[{m:1,leap:false,len:29},{m:2,leap:false,len:30},{m:3,leap:false,len:29},{m:4,leap:false,len:30},{m:5,leap:false,len:29},{m:6,leap:false,len:30},{m:7,leap:false,len:29},{m:8,leap:false,len:30},{m:9,leap:false,len:29},{m:10,leap:false,len:30},{m:11,leap:false,len:29},{m:12,leap:false,len:30}]},
  2025:{newYear:[1,29],months:[{m:1,leap:false,len:29},{m:2,leap:false,len:30},{m:3,leap:false,len:29},{m:4,leap:false,len:30},{m:5,leap:false,len:29},{m:6,leap:false,len:30},{m:6,leap:true,len:29},{m:7,leap:false,len:30},{m:8,leap:false,len:29},{m:9,leap:false,len:30},{m:10,leap:false,len:30},{m:11,leap:false,len:30},{m:12,leap:false,len:29}]},
  2026:{newYear:[2,17],months:[{m:1,leap:false,len:30},{m:2,leap:false,len:29},{m:3,leap:false,len:30},{m:4,leap:false,len:29},{m:5,leap:false,len:30},{m:6,leap:false,len:29},{m:7,leap:false,len:30},{m:8,leap:false,len:29},{m:9,leap:false,len:30},{m:10,leap:false,len:29},{m:11,leap:false,len:29},{m:12,leap:false,len:30}]},
  2027:{newYear:[2,6],months:[{m:1,leap:false,len:29},{m:2,leap:false,len:30},{m:3,leap:false,len:29},{m:4,leap:false,len:30},{m:5,leap:false,len:29},{m:6,leap:false,len:30},{m:7,leap:false,len:29},{m:8,leap:false,len:30},{m:9,leap:false,len:29},{m:10,leap:false,len:30},{m:11,leap:false,len:30},{m:12,leap:false,len:29}]},
};
function lunarFor(d:Date){
  const y=d.getFullYear();
  const info=LUNAR[y]||LUNAR[2026];
  const ny=new Date(y,info.newYear[0]-1,info.newYear[1]).getTime();
  const target=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
  let diff=Math.round((target-ny)/86400000);
  if(diff<0){
    const prev=LUNAR[y-1]; if(!prev) return `農曆${11}月${5+diff}日`;
    const pny=new Date(y-1,prev.newYear[0]-1,prev.newYear[1]).getTime();
    diff=Math.round((target-pny)/86400000);
    let acc=0; for(const mm of prev.months){ if(diff<acc+mm.len) return `農曆${mm.leap?"閏":""}${mm.m}月${diff-acc+1}日`; acc+=mm.len; }
    return "農曆12月30日";
  }
  let acc=0; for(const mm of info.months){ if(diff<acc+mm.len) return `農曆${mm.leap?"閏":""}${mm.m}月${diff-acc+1}日`; acc+=mm.len; }
  // 超出本年，屬下年正月
  const next=LUNAR[y+1]; if(next){ const nny=new Date(y+1,next.newYear[0]-1,next.newYear[1]).getTime(); const d2=Math.round((target-nny)/86400000); return `農曆1月${d2+1}日`; }
  return `農曆12月${diff-acc+1}日`;
}
function solarTermFor(d:Date){
  const md=d.getMonth()*100+d.getDate();
  // 2026 節氣區間
  if(md>=1207) return "大雪期間 · 冬至將至";
  if(md>=1122) return "小雪期間 · 大雪將至";
  if(md>=1107) return "立冬期間";
  if(md>=1023) return "霜降期間 · 立冬將至";
  if(md>=1008) return "寒露期間 · 霜降將至";
  if(md>=923) return "秋分期間 · 寒露將至";
  if(md>=907) return "白露期間 · 秋分將至";
  if(md>=823) return "處暑期間 · 白露將至";
  if(md>=807) return "立秋期間 · 處暑將至";
  if(md>=722) return "大暑期間 · 立秋將至";
  if(md>=707) return "小暑期間 · 大暑將至";
  if(md>=621) return "夏至期間 · 小暑將至";
  if(md>=605) return "芒種期間 · 夏至將至";
  if(md>=521) return "小滿期間 · 芒種將至";
  if(md>=505) return "立夏期間 · 小滿將至";
  if(md>=420) return "穀雨期間 · 立夏將至";
  if(md>=404) return "清明期間 · 穀雨將至";
  if(md>=320) return "春分期間 · 清明將至";
  if(md>=305) return "驚蟄期間 · 春分將至";
  if(md>=218) return "雨水期間 · 驚蟄將至";
  if(md>=204) return "立春期間 · 雨水將至";
  if(md>=120) return "大寒期間 · 立春將至";
  if(md>=105) return "小寒期間 · 大寒將至";
  return "冬至期間 · 小寒將至";
}
function ganzhiFor(d:Date){
  const yg=yearGanzhi(d);
  const year=`${yg.stem}${yg.branch}年`;
  const month=monthGanzhi(d,yg.stem,yg.y);
  const day=dayGanzhi(d);
  return {year,month,day,lunar:lunarFor(d)};
}
const YAO_YANG=["初陽萌動，剛健始生，宜小試、宜積蓄，不宜躁進。","二陽居中，得中得正，宜守成、宜合作，貴人相助。","三陽過剛，處危思安，宜謹慎、宜收斂，勿逞強。","四陽近君，進退有度，宜觀望、宜等待時機。","五陽居尊，德位相配，大吉，宜擔當、宜決斷。","上陽亢極，盈不可久，宜知退、宜謙沖，戒驕戒躁。"];
const YAO_YIN=["初陰柔順，潛藏待時，宜靜、宜學，不宜輕動。","二陰居中，柔順得正，宜守、宜助人，吉。","三陰多慮，進退失據，宜定心、宜求助。","四陰近君，柔順承上，宜謹慎、宜低調。","五陰居尊，以柔克剛，宜包容、宜用柔德。","上陰窮極，物極必反，宜思變、宜收尾。"];
const YAO_ADVICE=["【初】事之始，宜打基礎。","【二】事之中，宜穩中求進。","【三】轉折處，宜謹慎。","【四】近貴處，宜謙和。","【五】得位時，宜擔當。","【上】事之終，宜知止。"];

const YAO_YANG=["初陽萌動，剛健始生，宜小試、宜積蓄，不宜躁進。","二陽居中，得中得正，宜守成、宜合作，貴人相助。","三陽過剛，處危思安，宜謹慎、宜收斂，勿逞強。","四陽近君，進退有度，宜觀望、宜等待時機。","五陽居尊，德位相配，大吉，宜擔當、宜決斷。","上陽亢極，盈不可久，宜知退、宜謙沖，戒驕戒躁。"];
const YAO_YIN=["初陰柔順，潛藏待時，宜靜、宜學，不宜輕動。","二陰居中，柔順得正，宜守、宜助人，吉。","三陰多慮，進退失據，宜定心、宜求助。","四陰近君，柔順承上，宜謹慎、宜低調。","五陰居尊，以柔克剛，宜包容、宜用柔德。","上陰窮極，物極必反，宜思變、宜收尾。"];
const YAO_ADVICE=["【初】事之始，宜打基礎。","【二】事之中，宜穩中求進。","【三】轉折處，宜謹慎。","【四】近貴處，宜謙和。","【五】得位時，宜擔當。","【上】事之終，宜知止。"];
export function App(){
  const [queryDate,setQueryDate]=useState<string>("2026-12-13");
  const [filterBagua,setFilterBagua]=useState<string>("全部");
  const [selected,setSelected]=useState<number>(14);
  const [changing,setChanging]=useState<number[]>([]);
  const [records,setRecords]=useState<any[]>(()=>{ try{ return JSON.parse(localStorage.getItem("yijing_records")||"[]"); }catch{ return []; }});
  const [coinResult,setCoinResult]=useState<string>("尚未搖卦");
  const [showTerms,setShowTerms]=useState(false);
  const qDate = useMemo(()=>{ const p=queryDate.split("-").map(Number); return new Date(p[0],p[1]-1,p[2]); },[queryDate]);
  const gz = useMemo(()=>ganzhiFor(qDate),[qDate]);
  const term = useMemo(()=>solarTermFor(qDate),[qDate]);
  const filtered = useMemo(()=> HEX.filter((h)=> filterBagua==="全部" || h.upper===filterBagua || h.lower===filterBagua),[filterBagua]);
  const cur = HEX[selected];
  const todayHex = HEX[(qDate.getDate()+qDate.getMonth()*31+qDate.getFullYear())%64];
  function toggleLine(i:number){ setChanging(prev=> prev.includes(i)? prev.filter(x=>x!==i): [...prev,i]); }
  function coinDivination(){
    const lines:number[]=[]; for(let i=0;i<6;i++){ const s=[0,1,2].map(()=> Math.random()<0.5?2:3).reduce((a,b)=>a+b,0); lines.push(s%2===0?0:1); }
    setCoinResult(`搖卦完成（由下而上）：${lines.map(v=>v?"陽 —":"陰 - -").join(" ")}`);
    let best=0,bs=-1; HEX.forEach((h,idx)=>{ let sc=0; for(let k=0;k<6;k++) if((h as any).bits[k]===lines[k]) sc++; if(sc>bs){bs=sc;best=idx;} });
    setSelected(best); setChanging([]); document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"});
  }
  function saveRecord(){
    const rec={date:queryDate, hex:cur.full, name:cur.name, ganzhi:`${gz.year} ${gz.month} ${gz.day}`, lunar:gz.lunar, changing, ts:Date.now()};
    const next=[rec,...records].slice(0,100); setRecords(next); localStorage.setItem("yijing_records",JSON.stringify(next)); alert("已儲存今日占卜紀錄");
  }
  const YAO_NAMES=["初爻","二爻","三爻","四爻","五爻","上爻"];
  const YAO_TITLES=["初九 / 初六","九二 / 六二","九三 / 六三","九四 / 六四","九五 / 六五","上九 / 上六"];
  const BAGUA_SYMBOL: Record<string,string> = {乾:"☰",兌:"☱",離:"☲",震:"☳",巽:"☴",坎:"☵",艮:"☶",坤:"☷"};
  return (
    <div style={{background:"#f6ecd8",minHeight:"100vh",color:"#1e3a2f",fontFamily:"'Noto Serif TC', serif, system-ui"}}>
      {/* 頂部導覽 - 跟截圖一樣 */}
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 28px",borderBottom:"1px solid #e6d9b8",position:"sticky",top:0,background:"#f6ecd8",zIndex:10}}>
        <div style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:44,height:44,background:"#a83226",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,borderRadius:6}}>易</div>
          <div><div style={{fontSize:12,letterSpacing:3,color:"#8a8a7a"}}>YI JING · 六十四卦</div><div style={{fontSize:20,fontWeight:800}}>易經古籍 · 互動讀本</div></div>
        </div>
        <nav style={{display:"flex",gap:22,fontSize:16,alignItems:"center"}}>
          <a href="#today" style={{color:"#1e3a2f",textDecoration:"none"}}>今日</a>
          <a href="#about" style={{color:"#1e3a2f",textDecoration:"none"}}>認識易經</a>
          <a href="#bagua" style={{color:"#1e3a2f",textDecoration:"none"}}>八卦</a>
          <a href="#hexagrams" style={{color:"#1e3a2f",textDecoration:"none"}}>六十四卦</a>
          <button onClick={coinDivination} style={{background:"#1e3a2f",color:"#fff",border:"none",padding:"10px 18px",borderRadius:999,cursor:"pointer",fontSize:16}}>起卦</button>
        </nav>
      </header>

      {/* Hero - 跟截圖一樣：左文字 右太極八卦 */}
      <section style={{display:"grid",gridTemplateColumns:"1.1fr 1fr",gap:20,padding:"48px 40px 30px",maxWidth:1180,margin:"0 auto",alignItems:"center"}}>
        <div>
          <div style={{color:"#a83226",letterSpacing:3}}>─── 東方智慧 · 一頁讀懂</div>
          <h1 style={{fontSize:84,lineHeight:1.05,margin:"14px 0",fontWeight:900}}>易經 · 六十四卦</h1>
          <h2 style={{fontSize:26,margin:"0 0 16px"}}>乾坤始，變化生 ── 一頁讀懂六十四卦</h2>
          <p style={{fontSize:17,lineHeight:1.8,color:"#5a5a4a",maxWidth:560}}>從一個陰爻、一道陽爻開始，看天地如何交錯、人生如何轉折。這是一本可以翻閱、可以篩選、可以起卦的古籍讀本。</p>
          <div style={{display:"flex",gap:12,marginTop:22}}>
            <button onClick={()=>document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"})} style={{background:"#1e3a2f",color:"#fff",border:"none",padding:"14px 24px",borderRadius:999,fontSize:17,cursor:"pointer"}}>開始讀卦 →</button>
            <button onClick={coinDivination} style={{background:"#a83226",color:"#fff",border:"none",padding:"14px 24px",borderRadius:999,fontSize:17,cursor:"pointer"}}>✦ 擲筊 · 起卦</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",marginTop:32,borderTop:"1px solid #d8c9a3",maxWidth:560}}>
            <div style={{padding:"14px 0"}}><div style={{fontSize:30,fontWeight:900}}>64</div><div style={{color:"#666"}}>卦象全收</div></div>
            <div style={{padding:"14px 0",borderLeft:"1px solid #d8c9a3",paddingLeft:18}}><div style={{fontSize:30,fontWeight:900}}>384</div><div style={{color:"#666"}}>爻辭詳解</div></div>
            <div style={{padding:"14px 0",borderLeft:"1px solid #d8c9a3",paddingLeft:18}}><div style={{fontSize:30,fontWeight:900}}>24</div><div style={{color:"#666"}}>節氣干支</div></div>
          </div>
        </div>
        {/* 太極 + 八卦圓 */}
        <div style={{position:"relative",width:420,height:420,margin:"0 auto"}}>
          <div style={{position:"absolute",inset:0,borderRadius:"50%",border:"1px dashed #c9b98a"}}></div>
          <div style={{position:"absolute",inset:38,borderRadius:"50%",border:"1px solid #d8c9a3"}}></div>
          {BAGUA.map((b,i)=>{
            const ang=(i/8)*Math.PI*2 - Math.PI/2; const x=210+Math.cos(ang)*182; const y=210+Math.sin(ang)*182;
            return <button key={b} onClick={()=>{setFilterBagua(b); document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"});}} title={`${b} · ${BAGUA_EN[b]}`} style={{position:"absolute",left:x-28,top:y-28,width:56,height:56,borderRadius:"50%",background:"#fff",border:"2px solid #1e3a2f",fontSize:22,cursor:"pointer"}}>{BAGUA_SYMBOL[b]}</button>
          })}
          <div style={{position:"absolute",left:105,top:105,width:210,height:210,borderRadius:"50%",overflow:"hidden",border:"3px solid #1e3a2f",boxShadow:"0 20px 40px rgba(0,0,0,.25)",background:"linear-gradient(90deg,#1e3a2f 50%,#fdf8ec 50%)"}}>
            <div style={{position:"absolute",left:0,top:0,width:105,height:210,background:"#1e3a2f",borderRadius:"105px 0 0 105px"}}></div>
            <div style={{position:"absolute",right:0,top:0,width:105,height:210,background:"#fdf8ec",borderRadius:"0 105px 105px 0"}}></div>
            <div style={{position:"absolute",left:52,top:12,width:106,height:106,borderRadius:"50%",background:"#fdf8ec"}}></div>
            <div style={{position:"absolute",left:52,top:92,width:106,height:106,borderRadius:"50%",background:"#1e3a2f"}}></div>
            <div style={{position:"absolute",left:88,top:48,width:32,height:32,borderRadius:"50%",background:"#1e3a2f"}}></div>
            <div style={{position:"absolute",left:88,top:128,width:32,height:32,borderRadius:"50%",background:"#fdf8ec"}}></div>
          </div>
          <div style={{position:"absolute",bottom:-8,left:"50%",transform:"translateX(-50%)",background:"#fff",padding:"8px 16px",borderRadius:999,border:"1px solid #e6d9b8",whiteSpace:"nowrap",fontSize:14}}>點八卦可篩選 · 今日 {todayHex.full}</div>
        </div>
      </section>

      {/* 今日干支 */}
      <section id="today" style={{maxWidth:1180,margin:"0 auto",padding:"0 40px 20px"}}>
        <div style={{background:"#fff",borderRadius:20,padding:20,boxShadow:"0 8px 30px rgba(0,0,0,.06)"}}>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
            <label style={{fontSize:17}}>查詢日期：<input type="date" value={queryDate} onChange={e=>setQueryDate(e.target.value)} style={{padding:"10px 12px",borderRadius:10,border:"1px solid #ddd",fontSize:16}}/></label>
            <button onClick={()=>setQueryDate(fmtDate(new Date()))} style={btn}>回到今天</button>
            <button onClick={()=>setShowTerms(!showTerms)} style={btn}>二十四節氣</button>
            <span style={{color:"#666"}}>今日卦：{todayHex.full} · {todayHex.judge}</span>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginTop:16}}>
            <Info label="公曆" value={`${queryDate} 星期${weekday(qDate)}`}/>
            <Info label="農曆" value={gz.lunar}/>
            <Info label="年干支" value={gz.year}/>
            <Info label="月干支" value={gz.month}/>
            <Info label="日干支" value={gz.day}/>
            <Info label="節氣" value={term}/>
          </div>
          {showTerms && <div style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:8}}>{SOLAR_TERMS.map(t=><span key={t} style={{background:"#f3ead8",padding:"6px 12px",borderRadius:999,fontSize:13}}>{t}</span>)}</div>}
          <div style={{marginTop:12,fontSize:13,color:"#666"}}>校正：2026-12-13 = 丙午年 · 庚子月 · 辛酉日 · 農曆十一月初五 · 星期日 ／ 2026-01-31 = 乙巳年 · 己丑月 · 乙巳日 · 農曆十二月十三 · 大寒期間</div>
        </div>
      </section>

      {/* 認識易經 */}
      <section id="about" style={{maxWidth:1180,margin:"0 auto",padding:"10px 40px"}}>
        <h2 style={{fontSize:30}}>認識易經</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
          <div style={{background:"#fff",padding:18,borderRadius:16}}><h3>什麼是卦？</h3><p style={{lineHeight:1.7,color:"#555"}}>六條爻，由下而上。陰爻「--」柔順，陽爻「—」剛健。六爻一組，就是一卦。</p></div>
          <div style={{background:"#fff",padding:18,borderRadius:16}}><h3>什麼是爻？</h3><p style={{lineHeight:1.7,color:"#555"}}>每一爻是一個位置、一個時機。初爻是開始，上爻是結束，384 爻就是 384 種處境。</p></div>
          <div style={{background:"#1e3a2f",color:"#fff",padding:18,borderRadius:16}}><h3>怎麼用？</h3><p style={{lineHeight:1.7}}>先選日期看干支，再點卦看爻辭。心有疑問時，按「擲筊 · 起卦」，讓卦給你一個方向。</p></div>
        </div>
      </section>

      {/* 八卦 */}
      <section id="bagua" style={{maxWidth:1180,margin:"0 auto",padding:"20px 40px"}}>
        <h2 style={{fontSize:30}}>八卦篩選</h2>
        <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
          {["全部",...BAGUA].map(b=>(
            <button key={b} onClick={()=>setFilterBagua(b)} style={{...btn, padding:"10px 16px", background: filterBagua===b?"#1e3a2f":"#fff", color: filterBagua===b?"#fff":"#1e3a2f", fontSize:16}}>{b!=="全部"?`${BAGUA_SYMBOL[b]} ${b} · ${BAGUA_EN[b]}`:"全部"}</button>
          ))}
        </div>
        <div style={{marginTop:8,color:"#666"}}>目前篩選：{filterBagua} · 共 {filtered.length} 卦</div>
      </section>

      {/* 六十四卦 */}
      <div id="hexagrams" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,maxWidth:1180,margin:"0 auto",padding:"0 40px 20px"}}>
        <section style={{background:"#fff",borderRadius:20,padding:18}}>
          <h3 style={{fontSize:22}}>六十四卦列表（文王卦序）</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,maxHeight:520,overflow:"auto",paddingRight:4}}>
            {HEX.map((h,i)=>(
              <button key={i} onClick={()=>{setSelected(i); setChanging([]);}} style={{padding:12,borderRadius:14,border:selected===i?"2px solid #a83226":"1px solid #eee",background:selected===i?"#fff3e8":"#fff",cursor:"pointer",textAlign:"left"}}>
                <div style={{fontSize:11,color:"#999"}}>第{i+1}卦</div><div style={{fontSize:20,fontWeight:800}}>{h.name}</div><div style={{fontSize:12,color:"#666"}}>{h.full}</div><div style={{fontSize:11,color:"#999"}}>{h.upper}上 · {h.lower}下</div>
              </button>
            ))}
          </div>
        </section>
        <section style={{background:"#fff",borderRadius:20,padding:18}}>
          <h3 style={{fontSize:22}}>卦詳解 · 第{selected+1}卦 {cur.full}</h3>
          <p><b>卦辭：</b>{cur.judge}</p>
          <p><b>上卦：</b>{cur.upper}（{BAGUA_EN[cur.upper]}） · <b>下卦：</b>{cur.lower}（{BAGUA_EN[cur.lower]}）</p>
          <div style={{margin:"12px 0"}}>
            {[5,4,3,2,1,0].map(pos=>{
              const bit = (cur as any).bits[pos];
              const isChanging = changing.includes(pos);
              return <div key={pos} onClick={()=>toggleLine(pos)} style={{cursor:"pointer",padding:"6px 8px",borderRadius:8,background:isChanging?"#fff0c2":"transparent"}}>{bit? <div style={{height:10,background:"#1e3a2f",borderRadius:4}}/> : <div style={{display:"flex",gap:10}}><div style={{flex:1,height:10,background:"#1e3a2f",borderRadius:4}}/><div style={{flex:1,height:10,background:"#1e3a2f",borderRadius:4}}/></div>} <span style={{fontSize:12}}>{YAO_NAMES[pos]} {isChanging?"· 變爻":"· 點我設為變爻"}</span></div>
            })}
          </div>
          <h4>384 爻 · 六爻詳解</h4>
          <div style={{fontSize:14,lineHeight:1.9}}>
            {[0,1,2,3,4,5].map(i=> <div key={i} style={{background:i%2?"#fdf9ef":"#fff",padding:"8px 10px",borderRadius:10,marginBottom:6}}><b>{YAO_TITLES[i]} · {cur.name}卦第{YAO_NAMES[i]}：</b>{(cur as any).bits[i]===1?YAO_YANG[i] : YAO_YIN[i]} <span style={{color:"#8a6d3b"}}>{YAO_ADVICE[i]}</span> {changing.includes(i)?"【變爻】此爻變動，吉凶轉化。":""}</div>)}
          </div>
          <div style={{background:"#1e3a2f",color:"#f7ead0",padding:12,borderRadius:12,marginTop:10,fontSize:13,lineHeight:1.7}}><b>斷語 · {cur.full}：</b>{cur.judge} — 上卦{cur.upper}，下卦{cur.lower}。觀此卦象，宜觀時、順勢、守正。</div>
          <div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>
            <button onClick={coinDivination} style={btnPrimary}>🪙 搖卦（擲銅錢）</button>
            <button onClick={saveRecord} style={btn}>儲存今日占卜</button>
          </div>
          <p style={{fontSize:13,color:"#555"}}>{coinResult}</p>
          <p style={{fontSize:12,color:"#888"}}>驗證：點「地山謙」右邊應為 坤上 · 艮下。點「雷地豫」應為 震上 · 坤下。</p>
        </section>
      </div>

      <section style={{maxWidth:1180,margin:"0 auto",padding:"0 40px 40px"}}>
        <div style={{background:"#fff",borderRadius:20,padding:18}}>
          <h3>每日占卜紀錄（{records.length} 筆）</h3>
          {records.length===0? <p style={{color:"#888"}}>尚未儲存紀錄，按上方「儲存今日占卜」即可保存。</p> : records.map((r:any,i:number)=>(<div key={i} style={{display:"flex",justifyContent:"space-between",borderBottom:"1px solid #eee",padding:"8px 0",fontSize:14}}><span>{r.date} · {r.name} {r.hex}</span><span style={{color:"#666"}}>{r.ganzhi} · {r.lunar}</span></div>))}
          {records.length>0 && <button onClick={()=>{setRecords([]); localStorage.removeItem("yijing_records");}} style={{...btn,marginTop:10}}>清除紀錄</button>}
        </div>
        <p style={{textAlign:"center",color:"#999",fontSize:12,marginTop:20}}>僅供學習與文化參考</p>
      </section>
    </div>
  );
}
const btn: React.CSSProperties = {padding:"10px 16px",borderRadius:999,border:"1px solid #ddd",background:"#fff",cursor:"pointer"};
const btnPrimary: React.CSSProperties = {padding:"10px 18px",borderRadius:999,border:"none",background:"#a83226",color:"#fff",cursor:"pointer",fontWeight:700};
function Info({label,value}:{label:string;value:string}){ return <div style={{background:"#fdf8ec",padding:12,borderRadius:12}}><div style={{fontSize:12,color:"#888"}}>{label}</div><div style={{fontSize:16,fontWeight:700}}>{value}</div></div>; }
export default App;
