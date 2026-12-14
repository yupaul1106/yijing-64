
import React, { useMemo, useState, useEffect } from "react";
const BAGUA = ["乾","兌","離","震","巽","坎","艮","坤"] as const;
const HOU_TIAN = ["離","坤","兌","乾","坎","艮","震","巽"] as const;
const TRIGRAM_BITS: Record<string,number[]> = {乾:[1,1,1],兌:[1,1,0],離:[1,0,1],震:[1,0,0],巽:[0,1,1],坎:[0,1,0],艮:[0,0,1],坤:[0,0,0]};
const BAGUA_EN: Record<string,string> = {乾:"天",兌:"澤",離:"火",震:"雷",巽:"風",坎:"水",艮:"山",坤:"地"};
const HEX = [
{name:"乾",full:"乾為天",judge:"元亨，利貞",lower:"乾",upper:"乾",bits:[1,1,1,1,1,1]},
{name:"坤",full:"坤為地",judge:"元亨，利牝馬之貞",lower:"坤",upper:"坤",bits:[0,0,0,0,0,0]},
{name:"屯",full:"水雷屯",judge:"元亨，利貞，勿用有攸往",lower:"震",upper:"坎",bits:[1,0,0,0,1,0]},
{name:"蒙",full:"山水蒙",judge:"亨，匪我求童蒙",lower:"坎",upper:"艮",bits:[0,1,0,0,0,1]},
{name:"需",full:"水天需",judge:"有孚，光亨，貞吉",lower:"乾",upper:"坎",bits:[1,1,1,0,1,0]},
{name:"訟",full:"天水訟",judge:"有孚，窒惕，中吉",lower:"坎",upper:"乾",bits:[0,1,0,1,1,1]},
{name:"師",full:"地水師",judge:"貞，丈人吉，無咎",lower:"坎",upper:"坤",bits:[0,1,0,0,0,0]},
{name:"比",full:"水地比",judge:"吉，原筮元永貞",lower:"坤",upper:"坎",bits:[0,0,0,0,1,0]},
{name:"小畜",full:"風天小畜",judge:"亨，密雲不雨",lower:"乾",upper:"巽",bits:[1,1,1,0,1,1]},
{name:"履",full:"天澤履",judge:"履虎尾，不咥人，亨",lower:"兌",upper:"乾",bits:[1,1,0,1,1,1]},
{name:"泰",full:"地天泰",judge:"小往大來，吉亨",lower:"乾",upper:"坤",bits:[1,1,1,0,0,0]},
{name:"否",full:"天地否",judge:"否之匪人，不利君子貞",lower:"坤",upper:"乾",bits:[0,0,0,1,1,1]},
{name:"同人",full:"天火同人",judge:"同人于野，亨",lower:"離",upper:"乾",bits:[1,0,1,1,1,1]},
{name:"大有",full:"火天大有",judge:"元亨",lower:"乾",upper:"離",bits:[1,1,1,1,0,1]},
{name:"謙",full:"地山謙",judge:"亨，君子有終",lower:"艮",upper:"坤",bits:[0,0,1,0,0,0]},
{name:"豫",full:"雷地豫",judge:"利建侯，行師",lower:"坤",upper:"震",bits:[0,0,0,1,0,0]},
{name:"隨",full:"澤雷隨",judge:"元亨，利貞，無咎",lower:"震",upper:"兌",bits:[1,0,0,1,1,0]},
{name:"蠱",full:"山風蠱",judge:"元亨，利涉大川",lower:"巽",upper:"艮",bits:[0,1,1,0,0,1]},
{name:"臨",full:"地澤臨",judge:"元亨，利貞",lower:"兌",upper:"坤",bits:[1,1,0,0,0,0]},
{name:"觀",full:"風地觀",judge:"盥而不薦，有孚顒若",lower:"坤",upper:"巽",bits:[0,0,0,0,1,1]},
{name:"噬嗑",full:"火雷噬嗑",judge:"亨，利用獄",lower:"震",upper:"離",bits:[1,0,0,1,0,1]},
{name:"賁",full:"山火賁",judge:"亨，小利有攸往",lower:"離",upper:"艮",bits:[1,0,1,0,0,1]},
{name:"剝",full:"山地剝",judge:"不利有攸往",lower:"坤",upper:"艮",bits:[0,0,0,0,0,1]},
{name:"復",full:"地雷復",judge:"亨，出入無疾",lower:"震",upper:"坤",bits:[1,0,0,0,0,0]},
{name:"無妄",full:"天雷無妄",judge:"元亨，利貞",lower:"震",upper:"乾",bits:[1,0,0,1,1,1]},
{name:"大畜",full:"山天大畜",judge:"利貞，不家食吉",lower:"乾",upper:"艮",bits:[1,1,1,0,0,1]},
{name:"頤",full:"山雷頤",judge:"貞吉，觀頤，自求口實",lower:"震",upper:"艮",bits:[1,0,0,0,0,1]},
{name:"大過",full:"澤風大過",judge:"棟橈，利有攸往，亨",lower:"巽",upper:"兌",bits:[0,1,1,1,1,0]},
{name:"坎",full:"坎為水",judge:"有孚，維心亨，行有尚",lower:"坎",upper:"坎",bits:[0,1,0,0,1,0]},
{name:"離",full:"離為火",judge:"利貞，亨，畜牝牛吉",lower:"離",upper:"離",bits:[1,0,1,1,0,1]},
{name:"咸",full:"澤山咸",judge:"亨，利貞，取女吉",lower:"艮",upper:"兌",bits:[0,0,1,1,1,0]},
{name:"恆",full:"雷風恆",judge:"亨，無咎，利貞",lower:"巽",upper:"震",bits:[0,1,1,1,0,0]},
{name:"遯",full:"天山遯",judge:"亨，小利貞",lower:"艮",upper:"乾",bits:[0,0,1,1,1,1]},
{name:"大壯",full:"雷天大壯",judge:"利貞",lower:"乾",upper:"震",bits:[1,1,1,1,0,0]},
{name:"晉",full:"火地晉",judge:"康侯用錫馬蕃庶，晝日三接",lower:"坤",upper:"離",bits:[0,0,0,1,0,1]},
{name:"明夷",full:"地火明夷",judge:"利艱貞",lower:"離",upper:"坤",bits:[1,0,1,0,0,0]},
{name:"家人",full:"風火家人",judge:"利女貞",lower:"離",upper:"巽",bits:[1,0,1,0,1,1]},
{name:"睽",full:"火澤睽",judge:"小事吉",lower:"兌",upper:"離",bits:[1,1,0,1,0,1]},
{name:"蹇",full:"水山蹇",judge:"利西南，不利東北",lower:"艮",upper:"坎",bits:[0,0,1,0,1,0]},
{name:"解",full:"雷水解",judge:"利西南，無所往，其來復吉",lower:"坎",upper:"震",bits:[0,1,0,1,0,0]},
{name:"損",full:"山澤損",judge:"有孚，元吉，無咎",lower:"兌",upper:"艮",bits:[1,1,0,0,0,1]},
{name:"益",full:"風雷益",judge:"利有攸往，利涉大川",lower:"震",upper:"巽",bits:[1,0,0,0,1,1]},
{name:"夬",full:"澤天夬",judge:"揚于王庭，孚號有厲",lower:"乾",upper:"兌",bits:[1,1,1,1,1,0]},
{name:"姤",full:"天風姤",judge:"女壯，勿用取女",lower:"巽",upper:"乾",bits:[0,1,1,1,1,1]},
{name:"萃",full:"澤地萃",judge:"亨，王假有廟",lower:"坤",upper:"兌",bits:[0,0,0,1,1,0]},
{name:"升",full:"地風升",judge:"元亨，用見大人",lower:"巽",upper:"坤",bits:[0,1,1,0,0,0]},
{name:"困",full:"澤水困",judge:"亨，貞，大人吉，無咎",lower:"坎",upper:"兌",bits:[0,1,0,1,1,0]},
{name:"井",full:"水風井",judge:"改邑不改井，無喪無得",lower:"巽",upper:"坎",bits:[0,1,1,0,1,0]},
{name:"革",full:"澤火革",judge:"己日乃孚，元亨，利貞",lower:"離",upper:"兌",bits:[1,0,1,1,1,0]},
{name:"鼎",full:"火風鼎",judge:"元吉，亨",lower:"巽",upper:"離",bits:[0,1,1,1,0,1]},
{name:"震",full:"震為雷",judge:"亨，震來虩虩",lower:"震",upper:"震",bits:[1,0,0,1,0,0]},
{name:"艮",full:"艮為山",judge:"艮其背，不獲其身",lower:"艮",upper:"艮",bits:[0,0,1,0,0,1]},
{name:"漸",full:"風山漸",judge:"女歸吉，利貞",lower:"艮",upper:"巽",bits:[0,0,1,0,1,1]},
{name:"歸妹",full:"雷澤歸妹",judge:"征凶，無攸利",lower:"兌",upper:"震",bits:[1,1,0,1,0,0]},
{name:"豐",full:"雷火豐",judge:"亨，王假之，勿憂",lower:"離",upper:"震",bits:[1,0,1,1,0,0]},
{name:"旅",full:"火山旅",judge:"小亨，旅貞吉",lower:"艮",upper:"離",bits:[0,0,1,1,0,1]},
{name:"巽",full:"巽為風",judge:"小亨，利有攸往",lower:"巽",upper:"巽",bits:[0,1,1,0,1,1]},
{name:"兌",full:"兌為澤",judge:"亨，利貞",lower:"兌",upper:"兌",bits:[1,1,0,1,1,0]},
{name:"渙",full:"風水渙",judge:"亨，王假有廟",lower:"坎",upper:"巽",bits:[0,1,0,0,1,1]},
{name:"節",full:"水澤節",judge:"亨，苦節不可貞",lower:"兌",upper:"坎",bits:[1,1,0,0,1,0]},
{name:"中孚",full:"風澤中孚",judge:"豚魚吉，利涉大川",lower:"兌",upper:"巽",bits:[1,1,0,0,1,1]},
{name:"小過",full:"雷山小過",judge:"亨，利貞",lower:"艮",upper:"震",bits:[0,0,1,1,0,0]},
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
const TERM_DATES_2026:[number,number][]=[[1,5],[1,20],[2,4],[2,18],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,5],[6,21],[7,7],[7,22],[8,7],[8,23],[9,7],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,21]];
const TERM_NAMES_2026=["小寒","大寒","立春","雨水","驚蟄","春分","清明","穀雨","立夏","小滿","芒種","夏至","小暑","大暑","立秋","處暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至"];
function monthGanzhi(d:Date, yearStem:string, yearNum:number){
  // 找出目前所處節氣月：以 2026 節氣日近似，其他年份 +/-1 天誤差可接受，重點是月支正確
  // 月支順序：寅卯辰巳午未申酉戌亥子丑 對應節氣起點 立春/驚蟄/清明/立夏/芒種/小暑/立秋/白露/寒露/立冬/大雪/小寒
  const md = (d.getMonth()+1)*100 + d.getDate();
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
  const yinStemIdx = [2,4,6,8,0,2,4,6,8,0][yearStemIdx]; // 甲己0,1->2(丙)；乙庚2,3->4(戊)；丙辛4,5->6(庚)；丁壬6,7->8(壬)；戊癸8,9->0(甲)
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
  const md=(d.getMonth()+1)*100+d.getDate();
  if(md>=1221) return "冬至";
  if(md>=1207) return "大雪";
  if(md>=1122) return "小雪";
  if(md>=1107) return "立冬";
  if(md>=1023) return "霜降";
  if(md>=1008) return "寒露";
  if(md>=923) return "秋分";
  if(md>=907) return "白露";
  if(md>=823) return "處暑";
  if(md>=807) return "立秋";
  if(md>=722) return "大暑";
  if(md>=707) return "小暑";
  if(md>=621) return "夏至";
  if(md>=605) return "芒種";
  if(md>=521) return "小滿";
  if(md>=505) return "立夏";
  if(md>=420) return "穀雨";
  if(md>=404) return "清明";
  if(md>=320) return "春分";
  if(md>=305) return "驚蟄";
  if(md>=218) return "雨水";
  if(md>=204) return "立春";
  if(md>=120) return "大寒";
  if(md>=105) return "小寒";
  return "冬至";
}
// ---- 節氣國曆開始日：顯示「這個節氣是國曆幾月幾日起」 ----
// 2024-2027 各節氣國曆開始日（月,日），其餘年份用 2026 表近似，誤差約 ±1 天
const TERM_DATES_BY_YEAR: Record<number,[number,number][]> = {
  2024:[[1,6],[1,20],[2,4],[2,19],[3,5],[3,20],[4,4],[4,19],[5,5],[5,20],[6,5],[6,21],[7,6],[7,22],[8,7],[8,22],[9,7],[9,22],[10,8],[10,23],[11,7],[11,22],[12,6],[12,21]],
  2025:[[1,5],[1,20],[2,3],[2,18],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,5],[6,21],[7,7],[7,22],[8,7],[8,23],[9,7],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,21]],
  2026:[[1,5],[1,20],[2,4],[2,18],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,5],[6,21],[7,7],[7,22],[8,7],[8,23],[9,7],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,21]],
  2027:[[1,5],[1,20],[2,4],[2,18],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,5],[6,21],[7,7],[7,22],[8,7],[8,23],[9,7],[9,23],[10,8],[10,23],[11,7],[11,22],[12,7],[12,21]],
};
function solarTermStartFor(d:Date, termName:string){
  const idx = SOLAR_TERMS.indexOf(termName);
  if(idx<0) return null;
  const y = d.getFullYear();
  // 若查詢日在該節氣當年開始日之前（例如 1/1 查到冬至），開始年就是前一年
  const table = TERM_DATES_BY_YEAR[y] || TERM_DATES_BY_YEAR[2026];
  const [m, day] = table[idx];
  const startThisYear = new Date(y, m-1, day);
  const d0 = new Date(y, d.getMonth(), d.getDate());
  if(d0 < startThisYear){
    const prev = TERM_DATES_BY_YEAR[y-1] || TERM_DATES_BY_YEAR[2026];
    const [pm, pday] = prev[idx];
    return new Date(y-1, pm-1, pday);
  }
  return startThisYear;
}

function solarTermSelectedStartText(d:Date, termName:string){
  // 點小框看某個節氣：顯示「離查詢日最近的那一次」開始日
  // 若該節氣今年已開始且不是目前所在的節氣，顯示下一年的開始日，才不會顯示一個已過去的日期
  const cur = solarTermFor(d);
  const idx = SOLAR_TERMS.indexOf(termName);
  if(idx<0) return solarTermStartText(d, termName);
  const y = d.getFullYear();
  const table = TERM_DATES_BY_YEAR[y] || TERM_DATES_BY_YEAR[2026];
  const [m, day] = table[idx];
  const startThisYear = new Date(y, m-1, day);
  const d0 = new Date(y, d.getMonth(), d.getDate());
  if(termName===cur) return solarTermStartText(d, termName);
  if(d0 >= startThisYear){
    // 今年已過 -> 下一年
    const next = TERM_DATES_BY_YEAR[y+1] || TERM_DATES_BY_YEAR[2026];
    const [nm, nday] = next[idx];
    const nd = new Date(y+1, nm-1, nday);
    return `${nd.getFullYear()}年${nd.getMonth()+1}月${nd.getDate()}日（星期${weekday(nd)}）起`;
  }
  return solarTermStartText(d, termName);
}
function solarTermStartText(d:Date, termName:string){
  const s = solarTermStartFor(d, termName);
  if(!s) return "";
  return `${s.getFullYear()}年${s.getMonth()+1}月${s.getDate()}日（星期${weekday(s)}）起`;
}
function solarTermShortDate(year:number, termName:string){
  const idx = SOLAR_TERMS.indexOf(termName);
  if(idx<0) return "";
  const table = TERM_DATES_BY_YEAR[year] || TERM_DATES_BY_YEAR[2026];
  const [m, day] = table[idx];
  return `${m}/${day}`;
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

export function App(){
  const [queryDate,setQueryDate]=useState<string>(()=>fmtDate(new Date()));
  const [filterBagua,setFilterBagua]=useState<string>("全部");
  const [selected,setSelected]=useState<number>(14);
  const [changing,setChanging]=useState<number[]>([]);
  const [records,setRecords]=useState<any[]>(()=>{ try{ return JSON.parse(localStorage.getItem("yijing_records")||"[]"); }catch{ return []; }});
  const [coinResult,setCoinResult]=useState<string>("尚未搖卦");
  const [showTerms,setShowTerms]=useState(false);
  const [selectedTerm,setSelectedTerm]=useState<string|null>(null);
  const [coinLines,setCoinLines]=useState<number[]|null>(null);
  const [lastChange,setLastChange]=useState<{from:string,to:string,changing:number[],fromIdx:number,toIdx:number}|null>(null);
  const qDate = useMemo(()=>{ const p=queryDate.split("-").map(Number); return new Date(p[0],p[1]-1,p[2]); },[queryDate]);
  const isToday = queryDate === fmtDate(new Date());
  const gz = useMemo(()=>ganzhiFor(qDate),[qDate]);
  const term = useMemo(()=>solarTermFor(qDate),[qDate]);
  const termStartText = useMemo(()=>solarTermStartText(qDate, term),[qDate, term]);
  const termShort = useMemo(()=>{ const s=solarTermStartFor(qDate, term); return s? `${term} · ${s.getMonth()+1}/${s.getDate()} 起` : term; },[qDate, term]);
  const filtered = useMemo(()=> HEX.filter((h)=> filterBagua==="全部" || h.upper===filterBagua || h.lower===filterBagua),[filterBagua]);
  const cur = HEX[selected];
  const todayHex = HEX[(qDate.getDate()+qDate.getMonth()*31+qDate.getFullYear())%64];
  function toggleLine(i:number){ setChanging(prev=> prev.includes(i)? prev.filter(x=>x!==i): [...prev,i]); }
  function coinDivination(){
    const lines:number[]=[]; for(let i=0;i<6;i++){ const s=[0,1,2].map(()=> Math.random()<0.5?2:3).reduce((a,b)=>a+b,0); lines.push(s%2===0?0:1); }
    let best=0,bs=-1; HEX.forEach((h,idx)=>{ let sc=0; for(let k=0;k<6;k++) if((h as any).bits[k]===lines[k]) sc++; if(sc>bs){bs=sc;best=idx;} });
    setCoinLines(lines); setCoinResult(`搖卦完成：${HEX[best].full}`); setSelected(best); setChanging([]); setLastChange(null);
    setTimeout(()=>{ document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"}); }, 80);
  }
  function saveRecord(){
    const rec={date:queryDate, hex:cur.full, name:cur.name, ganzhi:`${gz.year} ${gz.month} ${gz.day}`, lunar:gz.lunar, changing, ts:Date.now()};
    const next=[rec,...records].slice(0,100); setRecords(next); localStorage.setItem("yijing_records",JSON.stringify(next)); alert("已儲存今日占卜紀錄");
  }
  const JUDGMENTS: Record<string,string> = {
    "乾為天": "天行健。處境在高位、主動權在你手上，宜自強不息、主動推進，但忌獨斷與逞強，進時也要留退路。",
    "坤為地": "地勢坤。處境宜柔順承載，不宜搶先出頭。先配合、後成就，厚德才能載物，急進反失。",
    "水雷屯": "萬物始生，難而後成。事情才剛起頭、根基未穩，宜忍耐紮根、找貴人協助，不宜貪快擴張。",
    "山水蒙": "蒙昧未開，需要啟蒙。現在不是逞能的時候，宜虛心求教、找老師與制度，先學再做。",
    "水天需": "需者待也。時機未到，宜等待與準備，養精蓄銳、備好糧草，時到自然水到渠成，躁進反誤事。",
    "天水訟": "有爭訟之象。利見大人、不利涉大川：宜找中間人講理、留書面證據，別意氣用事把小爭吵變大官司。",
    "地水師": "師者眾也。宜用制度與紀律帶隊，賞罰分明、選對將領。個人逞勇無用，團隊有章法才能勝。",
    "水地比": "親附之象。宜主動親近、結盟合作，找可靠的依靠。但親比要擇人，依附錯人反受牽連。",
    "風天小畜": "小有積蓄，力還不夠。宜小步積累、密而後發，現在只能做小事、養實力，不宜大舉進攻。",
    "天澤履": "履虎尾。如履薄冰，宜謹慎守禮、步步為營。處境有風險，禮與分寸就是你的護身符。",
    "地天泰": "天地交泰，通泰之時。上下溝通順暢，宜把握好運、積極布局，但泰極否來，要在順時留後手。",
    "天地否": "天地不交，閉塞之時。上下不通、溝通無效，宜收斂守靜、勿強行推動，等否極泰來。",
    "天火同人": "同人于野。宜廣結同道、公開合作，大事要靠眾人同心。獨行難成，開放才能成局。",
    "火天大有": "大有收穫，富有之時。宜守正分利、不獨佔，財聚要能散，謙遜才能保住大有。",
    "地山謙": "謙者有終。處境宜低調謙和，以退為進。謙不是弱，是讓對方放下戒心，你才有更大的空間。",
    "雷地豫": "豫者樂也。宜順勢而樂、借勢而動，但樂不可縱，預先準備、居安思危，否則樂極生悲。",
    "澤雷隨": "隨時而動。宜順勢跟隨、擇善而從，不要逆勢硬抗。跟對人、跟對時，比自己蠻幹重要。",
    "山風蠱": "蠱者事也，積弊已久。宜整頓革新、把舊問題翻出來修，逃避只會讓腐敗更深。",
    "地澤臨": "臨者大也，親臨之時。宜親自下去看、親自處理，教化與安撫並行，威與恩要兼備。",
    "風地觀": "觀者示也。宜先觀察、再行動，示範比說教有用。看清人心與局勢，動之前先看懂。",
    "火雷噬嗑": "噬嗑如咬合。遇到阻礙與小人，宜果斷清除、明斷是非。該斷就斷，拖泥帶水反受害。",
    "山火賁": "賁者飾也。宜修飾門面、重視形象與禮節，但文飾要適度，過度包裝反失真誠。",
    "山地剝": "剝落之象。處境在下行、根基被侵蝕，宜守靜止損、不再加碼，等剝極而復。",
    "地雷復": "復者返也。一陽來復，轉機已在腳下。宜把握小陽生的機會，慢慢回升，勿急於求成。",
    "天雷無妄": "无妄之災。宜誠實守正、不存僥倖。非分之想不要起，守本分才能避開無妄之災。",
    "山天大畜": "大有積蓄。宜厚積薄發、大量儲備，現在是充電期，把人才、資金、知識都存起來，時到再發。",
    "山雷頤": "頤者養也。宜養生、養德、養口德。吃什麼、說什麼、養什麼人，都要慎選，養正才能久安。",
    "澤風大過": "大過者，棟橈。壓力已超過負荷，宜找支撐、減負、分擔，硬撐下去棟樑會斷。",
    "坎為水": "習坎，重險。處境如入深水，宜守誠信、步步為營，心要定。險中求通，慌亂只會沉得更快。",
    "離為火": "離者麗也。宜依附光明、守正附麗，找對依靠與方向。火要有所附，才能明而不滅。",
    "澤山咸": "咸者感也。宜以心感人、以誠動人，感情與合作要靠真心感應，算計換不來真心。",
    "雷風恆": "恆者久也。宜守常道、持之以恆，感情與事業都要耐久。忽冷忽熱、朝三暮四，恆不久矣。",
    "天山遯": "遯者退也。處境宜退不宜進，退是為了保全，不是認輸。懂得退，才能全身而退。",
    "雷天大壯": "大壯者，陽剛過盛。力強但易折，宜收斂鋒芒、守禮而行。恃強硬衝，壯極則折，反受其害。",
    "火地晉": "晉者進也。宜光明正大往上進，靠實力與品德晉升，勿靠逢迎。晉升之後，更要謙和待人。",
    "地火明夷": "明入地中，光被遮蔽。宜韜光養晦、藏鋒守拙，現在不宜硬碰、不要出頭，先保全、等天明。",
    "風火家人": "家人之道。宜先齊家、重家教與分工，家和才能萬事興。對外再大的事，先把家裡理順。",
    "火澤睽": "睽者乖也。意見相左、同床異夢，宜求同存異、小事求同、大事各自保留，硬要統一反生爭端。",
    "水山蹇": "蹇者難也，前有險阻。宜停下來、不要硬闖，找貴人與退路，見險而止才是智慧。",
    "雷水解": "解者緩也。困局已解，宜把握時機解開結、赦過宥罪。拖延不解，結會重新打緊。",
    "山澤損": "損者減也。宜損有餘、補不足，適度減損慾望與開支，損己益人，反而得福。",
    "風雷益": "益者增也。宜積極進取、見善則遷，現在是加碼的好時機，利他就是利己，越施越益。",
    "澤天夬": "夬者決也。宜果斷決斷、揚於王庭，公開處理、勿留尾巴。但決要慎，過剛易斷。",
    "天風姤": "姤者遇也，邂逅之象。宜謹慎對待突如其來的緣分與機會，勿貪近利，防小人乘隙而入。",
    "澤地萃": "萃者聚也。人心聚集之時，宜聚眾成事、設壇祭祀、立規矩。聚而不散，要靠德與制度。",
    "地風升": "升者進也。宜順勢上升、步步高升，如木生地中，積小成大。升要穩，一步一步來。",
    "澤水困": "困者窮也。處境困頓、進退維谷，宜守志不移、安貧樂道。困時說話做事更要謹慎，等待脫困。",
    "水風井": "井者養也。宜修井養人、守本分、做長久事。井養而不窮，事業要像井一樣，持續滋養他人。",
    "澤火革": "革者變也。到了該變的時候，宜順天應人、果斷變革。革要得時、得民心，否則變成動亂。",
    "火風鼎": "鼎者新也。宜取新、立新器、納新人，穩重養賢。鼎新之後，要守正安穩，勿急於求成。",
    "震為雷": "震者動也。宜因震而警醒、修身省過，雷聲是提醒不是災難。動之前先驚懼修省，才能安。",
    "艮為山": "艮者止也。宜知止而止，該停就停。止於當止之處，不妄動、不貪進，止就是進。",
    "風山漸": "漸者進也，如女歸吉。宜循序漸進、按部就班，感情與事業都要慢慢來，漸進才穩固。",
    "雷澤歸妹": "歸妹之象。宜謹慎對待婚姻與合作，勿以情慾亂分寸，名分不正，終難長久。",
    "雷火豐": "豐者大也。宜把握盛大之時、積極作為，但豐極必虧，盛時要防滿、留餘地。",
    "火山旅": "旅者客也。身在異鄉、寄人籬下，宜低調守禮、謙和待人，旅途之中，柔順才能安身。",
    "巽為風": "巽者入也。宜柔順深入、謙遜入人，像風一樣無孔不入。用柔、用順、用耐心，才能入人心。",
    "兌為澤": "兌者說也。宜和悅溝通、以言悅人，但說要真誠、說要適度，巧言令色反失信。",
    "風水渙": "渙者散也。人心渙散之時，宜凝聚人心、設法收攏。散了要聚，聚要靠德與共同目標。",
    "水澤節": "節者止也。宜節制有度、守節不逾，慾望、開支、言行都要有節。節制不是吝嗇，是長久之道。此卦上坎（水）下兌（澤），水在澤上，有節有度。",
    "風澤中孚": "中孚者，誠信。宜以誠信待人、言出必行，誠能感豚魚。無信則不立，有信則無往不利。",
    "雷山小過": "小過者，小事可過。宜在小事上謹慎、小處用心，大事不可冒進，小過可為、大過不可為。",
    "水火既濟": "既濟者，已成。宜守成防亂，成功之後更要謹慎，思患而豫防之，否則既濟轉未濟。",
    "火水未濟": "未濟者，未成。事情還沒成，宜繼續努力、謹慎前行，未濟之時，正是奮起之時，勿放棄。",
  };
  const TERM_INFO: Record<string,string> = {
    "小寒": "一年最冷的開始。天寒地凍，宜保暖、藏精、早睡。農事：收成入倉，準備過冬。",
    "大寒": "一年最冷的結束，冷到極點。宜大掃除、備年貨、補身子。過了大寒，就是立春。",
    "立春": "春天的開始，萬物復甦。陽氣回升，宜立志、播種、開始新計畫。一年之計在於春。",
    "雨水": "雨水增多，雪化成水。宜春耕、灌溉，大地回濕，萬物開始喝水長大。",
    "驚蟄": "春雷驚醒冬眠的蟲。宜驚醒、行動，別再冬眠，該動起來了。農事開始忙碌。",
    "春分": "晝夜等長，陰陽平衡。宜調和作息、平衡飲食，春耕正忙，是播種的好時機。",
    "清明": "天清地明，掃墓祭祖。宜踏青、祭祖、慎終追遠。雨紛紛，正是插秧時。",
    "穀雨": "雨生百穀。雨水滋潤，穀物生長，宜播種、施肥，是農事最忙的時候。",
    "立夏": "夏天的開始，天氣轉熱。宜養心、吃苦瓜清熱，萬物進入旺盛生長期。",
    "小滿": "麥粒開始飽滿，但還沒全滿。宜小滿即足、知足常樂，別貪滿，留一點餘地。",
    "芒種": "有芒的麥子要收，有芒的稻子要種。宜忙收忙種，是農事最忙、也最有收穫的時候。",
    "夏至": "白天最長，陽到極點。宜避暑、養陰，陽極陰生，盛極要開始收斂。",
    "小暑": "小熱，開始熱了。宜防暑、吃清淡，蟬鳴開始，夏天正式進入熱季。",
    "大暑": "一年最熱。宜避暑、補水、午休，熱到極點，農作物最需要水。",
    "立秋": "秋天的開始，暑氣漸退。宜收斂、貼秋膘，雖然還熱，但秋意已在路上。",
    "處暑": "暑氣到此為止。宜告別酷暑，早晚轉涼，可以開始秋收準備。",
    "白露": "露水變白，天氣轉涼。宜添衣、收穫，早晚涼、中午熱，別著涼。",
    "秋分": "晝夜再一次等長。宜平衡、收穫，秋收正忙，陰陽又回到平衡點。",
    "寒露": "露水變寒，快要結霜。宜保暖、收穫晚稻，天氣明顯轉涼。",
    "霜降": "開始結霜，秋天的最後一個節氣。宜收穫、醃菜、準備過冬，萬物開始凋零。",
    "立冬": "冬天的開始，萬物收藏。宜進補、藏精、早睡晚起，把能量存起來過冬。",
    "小雪": "開始下小雪，天氣更冷。宜保暖、醃菜、藏冬，農事進入休息期。",
    "大雪": "雪下大了，天寒地凍。宜保暖、進補、少出門，大雪封山，萬物深藏。",
    "冬至": "白天最短，陰到極點。宜吃湯圓、補冬，冬至一陽生，黑暗過後就是回升。",
  };
  const YAO_NAMES=["初爻","二爻","三爻","四爻","五爻","上爻"];
  const YAO_TITLES=["初九 / 初六","九二 / 六二","九三 / 六三","九四 / 六四","九五 / 六五","上九 / 上六"];
  const BAGUA_SYMBOL: Record<string,string> = {乾:"☰",兌:"☱",離:"☲",震:"☳",巽:"☴",坎:"☵",艮:"☶",坤:"☷"};
  // 跳到某區塊標題：用絕對位置 + 扣 sticky 頂欄，跳完 350ms 再補跳一次（等 React 重渲染完高度才準）
  const jumpTo = (id:string, offset=110) => {
    const doJump = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      document.documentElement.scrollTop = Math.max(0, top);
      document.body.scrollTop = Math.max(0, top);
    };
    doJump();
    setTimeout(doJump, 350);
  };
  const jumpToHexDetail = () => jumpTo("hex-detail", 120);
  const jumpToTerms = () => jumpTo("terms-box", 110);
  return (
    <div style={{background:"#f6ecd8",minHeight:"100vh",color:"#1e3a2f",fontFamily:"'Noto Serif TC', serif, system-ui"}}>
      <style>{`
        * { box-sizing: border-box; }
        html, body { overflow-x: hidden; max-width: 100vw; }
        body { overflow-x: clip !important; }
        body { overflow-x: clip; }
        @media (max-width: 760px) {
          .m-today-hex { width: 100% !important; text-align: center !important; margin-top: 4px !important; }
          /* 頂部：上下兩排，不要左右硬擠，標題不准一字一排 */
          .m-header { padding: 10px 14px 8px !important; flex-direction: column !important; align-items: stretch !important; gap: 8px !important; }
          .m-header-top { width: 100% !important; flex-wrap: nowrap !important; }
          .m-header-title { font-size: 17px !important; white-space: nowrap !important; line-height: 1.3 !important; }
          .m-header-sub { font-size: 11px !important; white-space: nowrap !important; }
          .m-header nav { width: 100% !important; gap: 6px !important; justify-content: flex-start !important; flex-wrap: wrap !important; }
          .m-header nav { gap: 6px !important; }
          .m-header nav a { font-size: 12px !important; white-space: nowrap !important; padding: 8px 9px !important; background: #fff !important; border: 1px solid #e6d9b8 !important; border-radius: 999px !important; box-shadow: 0 1px 3px rgba(0,0,0,.06) !important; }
          .m-header nav a:active { background: #1e3a2f !important; color: #fff !important; }
          .m-header nav button { font-size: 14px !important; white-space: nowrap !important; padding: 8px 14px !important; min-height: 40px !important; }
          /* Hero：標題、按鈕、統計不要被切 */
          .m-hero { grid-template-columns: 1fr !important; padding: 16px 14px 8px !important; gap: 0 !important; overflow: hidden !important; max-width: 100vw !important; }
          .m-hero > div { min-width: 0 !important; max-width: 100% !important; overflow: hidden !important; }
          .m-hero > div:last-child { overflow: visible !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: flex-start !important; }
          .m-hero { overflow-x: clip !important; max-width: 100vw !important; }
          .m-hero > div:first-child { min-width: 0 !important; max-width: 100% !important; }
          .m-hero > div:last-child { width: 100% !important; overflow: visible !important; }
          .m-hero h1 { font-size: 30px !important; word-break: break-all !important; overflow-wrap: anywhere !important; max-width: 100% !important; line-height: 1.25 !important; white-space: normal !important; overflow-wrap: break-word !important; }
          .m-hero h2 { font-size: 19px !important; line-height: 1.4 !important; word-break: break-all !important; overflow-wrap: anywhere !important; white-space: normal !important; overflow-wrap: break-word !important; max-width: 100% !important; }
          .m-hero p { font-size: 15px !important; word-break: break-all !important; overflow-wrap: anywhere !important; line-height: 1.7 !important; max-width: none !important; }
          .m-hero-btns { flex-wrap: wrap !important; gap: 10px !important; }
          .m-hero-btns { width: 100% !important; }
          .m-info-grid { grid-template-columns: repeat(2,1fr) !important; gap: 10px !important; }
          .m-info-grid > div { padding: 12px !important; }
          .m-info-grid > div > div:first-child { white-space: nowrap !important; font-size: 12px !important; }
          .m-info-grid > div > div:last-child { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; font-size: 15px !important; line-height: 1.45 !important; word-break: break-all !important; overflow-wrap: anywhere !important; }
          .m-taiji-pill { display: block !important; width: 100% !important; text-align: center !important; margin-top: 12px !important; }
          .m-taiji-pill span { white-space: normal !important; word-break: break-all !important; line-height: 1.5 !important; }
          .m-hero-btns button, .m-hero-btns a { flex: 1 1 0 !important; min-width: 0 !important; white-space: nowrap !important; padding: 12px 6px !important; font-size: 14px !important; max-width: 50% !important; box-sizing: border-box !important; }
          .m-hero-stats { grid-template-columns: 1fr 1fr 1fr !important; max-width: none !important; gap: 8px !important; }
          .m-hero-stats > div { padding: 8px 4px !important; min-width: 0 !important; overflow-wrap: break-word !important; }
          .m-hero-stats > div:nth-child(2), .m-hero-stats > div:nth-child(3) { padding-left: 10px !important; }
          .m-hero-stats > div > div:first-child { font-size: 26px !important; }
          .m-hero-stats > div > div:last-child { font-size: 12px !important; white-space: nowrap !important; }
          /* 太極圖：置中、不要被切、下面留空不要疊到下一區 */
          .m-hero-visual { order: -1 !important; transform: none !important; zoom: 0.78 !important; margin: 8px auto 0 auto !important; max-width: none !important; width: 420px !important; height: 420px !important; flex-shrink: 0 !important; display: block !important; }
          .m-section { padding-left: 16px !important; padding-right: 16px !important; }
          .m-about-grid { grid-template-columns: 1fr !important; }
          .m-terms { grid-template-columns: repeat(4, 1fr) !important; }
          .m-hex-layout { grid-template-columns: 1fr !important; padding-left: 16px !important; padding-right: 16px !important; }
          .m-hex-list { grid-template-columns: repeat(2, 1fr) !important; max-height: none !important; overflow: visible !important; }
          .m-hex-list button { min-height: 54px !important; font-size: 15px !important; }
          .m-detail { padding: 14px !important; width: 100% !important; }
          .m-detail h2 { font-size: 22px !important; white-space: normal !important; }
          .m-pill { flex-wrap: wrap !important; white-space: normal !important; text-align: center !important; }
          button { min-height: 44px !important; }
        }
        @media (max-width: 420px) {
          .m-hero h1 { font-size: 30px !important; }
          .m-hero-visual { transform: none !important; zoom: 0.7 !important; margin: 8px auto 0 auto !important; }
          .m-terms { grid-template-columns: repeat(3, 1fr) !important; }
          .m-header nav a { font-size: 12px !important; }
        }
      `}</style>
      {/* 頂部導覽 - 跟截圖一樣 */}
      <header className="m-header" style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 28px",borderBottom:"1px solid #e6d9b8",position:"sticky",top:0,background:"#f6ecd8",zIndex:10}}>
        <div className="m-header-top" style={{display:"flex",gap:12,alignItems:"center"}}>
          <div style={{width:44,height:44,background:"#a83226",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,borderRadius:6}}>易</div>
          <div><div className="m-header-sub" style={{fontSize:12,letterSpacing:3,color:"#8a8a7a"}}>YI JING · 六十四卦</div><div className="m-header-title" style={{fontSize:20,fontWeight:800}}>易經古籍 · 互動讀本</div></div>
        </div>
        <nav style={{display:"flex",gap:22,fontSize:16,alignItems:"center"}}>
          <a href="#today" style={{color:"#1e3a2f",textDecoration:"none",background:"#fff",border:"1px solid #e6d9b8",borderRadius:999,padding:"8px 12px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",whiteSpace:"nowrap"}}>今日</a>
          <a href="#about" style={{color:"#1e3a2f",textDecoration:"none",background:"#fff",border:"1px solid #e6d9b8",borderRadius:999,padding:"8px 12px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",whiteSpace:"nowrap"}}>認識易經</a>
          <a href="#bagua" style={{color:"#1e3a2f",textDecoration:"none",background:"#fff",border:"1px solid #e6d9b8",borderRadius:999,padding:"8px 12px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",whiteSpace:"nowrap"}}>八卦</a>
          <a href="#hexagrams" style={{color:"#1e3a2f",textDecoration:"none",background:"#fff",border:"1px solid #e6d9b8",borderRadius:999,padding:"8px 12px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",whiteSpace:"nowrap"}}>六十四卦</a>
          <button onClick={coinDivination} style={{background:"#1e3a2f",color:"#fff",border:"none",padding:"10px 18px",borderRadius:999,cursor:"pointer",fontSize:16}}>起卦</button>
        </nav>
      </header>

      {/* Hero - 跟截圖一樣：左文字 右太極八卦 */}
      <section className="m-hero" style={{display:"grid",gridTemplateColumns:"1.3fr 0.9fr",gap:20,padding:"48px 40px 30px",maxWidth:1180,margin:"0 auto",alignItems:"center"}}>
        <div>
          <div style={{color:"#a83226",letterSpacing:3}}>─── 東方智慧 · 一頁讀懂</div>
          <h1 style={{fontSize:62,lineHeight:1.05,margin:"14px 0",fontWeight:900,whiteSpace:"nowrap",letterSpacing:0}}>易經 · 六十四卦</h1>
          <h2 style={{fontSize:26,margin:"0 0 16px"}}>乾坤始，變化生 ── 一頁讀懂六十四卦</h2>
          <p style={{fontSize:17,lineHeight:1.8,color:"#5a5a4a",maxWidth:560}}>從一個陰爻、一道陽爻開始，看天地如何交錯、人生如何轉折。這是一本可以翻閱、可以篩選、可以起卦的古籍讀本。</p>
          <div className="m-hero-btns" style={{display:"flex",gap:12,marginTop:22}}>
            <button onClick={()=>document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"})} style={{background:"#1e3a2f",color:"#fff",border:"none",padding:"14px 24px",borderRadius:999,fontSize:17,cursor:"pointer"}}>開始讀卦 →</button>
            <button onClick={coinDivination} style={{background:"#a83226",color:"#fff",border:"none",padding:"14px 24px",borderRadius:999,fontSize:17,cursor:"pointer"}}>✦ 擲筊 · 起卦</button>
          </div>
          <div className="m-hero-stats" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",marginTop:32,borderTop:"1px solid #d8c9a3",maxWidth:560}}>
            <div style={{padding:"14px 0"}}><div style={{fontSize:30,fontWeight:900}}>64</div><div style={{color:"#666"}}>卦象全收</div></div>
            <div style={{padding:"14px 0",borderLeft:"1px solid #d8c9a3",paddingLeft:18}}><div style={{fontSize:30,fontWeight:900}}>384</div><div style={{color:"#666"}}>爻辭詳解</div></div>
            <div style={{padding:"14px 0",borderLeft:"1px solid #d8c9a3",paddingLeft:18}}><div style={{fontSize:30,fontWeight:900}}>24</div><div style={{color:"#666"}}>節氣干支</div></div>
          </div>
        </div>
        {/* 太極 + 八卦圓 */}
        <div>
        <div className="m-hero-visual" style={{position:"relative",width:420,height:420,margin:"0 auto"}}>
          <div style={{position:"absolute",inset:0,borderRadius:"50%",border:"1.5px dashed #c9b98a"}}></div>
          <div style={{position:"absolute",inset:38,borderRadius:"50%",border:"1.5px solid #d8c9a3"}}></div>
          {HOU_TIAN.map((b,i)=>{
            const ang=(i/8)*Math.PI*2 - Math.PI/2; const x=210+Math.cos(ang)*182; const y=210+Math.sin(ang)*182;
            const bits = TRIGRAM_BITS[b];
            return <button key={b} onClick={()=>{setFilterBagua(b); document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"});}} title={`${b} · 點我篩選`} style={{position:"absolute",left:x-34,top:y-34,width:68,height:68,borderRadius:"50%",background:filterBagua===b?"#1e3a2f":"#fff",color:filterBagua===b?"#fff":"#1e3a2f",border:"2px solid #1e3a2f",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3}}>
              <span style={{display:"flex",flexDirection:"column",gap:2.5,width:26}}>{[2,1,0].map((k)=> bits[k]===1 ? <span key={k} style={{display:"block",height:3,background:filterBagua===b?"#fff":"#1e3a2f",borderRadius:2}}/> : <span key={k} style={{display:"flex",gap:5}}><span style={{flex:1,height:3,background:filterBagua===b?"#fff":"#1e3a2f",borderRadius:2}}/><span style={{flex:1,height:3,background:filterBagua===b?"#fff":"#1e3a2f",borderRadius:2}}/></span>)}</span>
              <span style={{fontSize:14,fontWeight:800,lineHeight:1}}>{b}</span>
            </button>
          })}
          <div style={{position:"absolute",left:105,top:105,width:210,height:210,borderRadius:"50%",overflow:"hidden",border:"3px solid #1e3a2f",boxShadow:"0 20px 40px rgba(0,0,0,.25)",background:"linear-gradient(90deg,#1e3a2f 50%,#fdf8ec 50%)"}}>
            <div style={{position:"absolute",left:0,top:0,width:105,height:210,background:"#1e3a2f",borderRadius:"105px 0 0 105px"}}></div>
            <div style={{position:"absolute",right:0,top:0,width:105,height:210,background:"#fdf8ec",borderRadius:"0 105px 105px 0"}}></div>
            <div style={{position:"absolute",left:52,top:12,width:106,height:106,borderRadius:"50%",background:"#fdf8ec"}}></div>
            <div style={{position:"absolute",left:52,top:92,width:106,height:106,borderRadius:"50%",background:"#1e3a2f"}}></div>
            <div style={{position:"absolute",left:88,top:48,width:32,height:32,borderRadius:"50%",background:"#1e3a2f"}}></div>
            <div style={{position:"absolute",left:88,top:128,width:32,height:32,borderRadius:"50%",background:"#fdf8ec"}}></div>
          </div>
        </div>
        <div className="m-taiji-pill" style={{textAlign:"center",marginTop:12,width:"100%"}}><span style={{background:"#fff",padding:"8px 16px",borderRadius:999,border:"1px solid #e6d9b8",fontSize:14,display:"inline-block",maxWidth:"100%",boxSizing:"border-box"}}>點任一卦篩選</span></div>
        </div>
      </section>
      {/* 今日干支 */}
      <section id="today" className="m-section" style={{maxWidth:1180,margin:"0 auto",padding:"0 40px 20px"}}>
        <div style={{background:"#fff",borderRadius:20,padding:20,boxShadow:"0 8px 30px rgba(0,0,0,.06)"}}>
          <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
            <label style={{fontSize:17}}>查詢日期：<input type="date" value={queryDate} onChange={e=>setQueryDate(e.target.value)} style={{padding:"10px 12px",borderRadius:10,border:"1px solid #ddd",fontSize:16}}/></label>
            <button onClick={()=>setQueryDate(fmtDate(new Date()))} style={btn}>回到今天</button>
            <button onClick={()=>{ const next=!showTerms; setShowTerms(next); if(next){ setTimeout(()=>jumpToTerms(), 150); } }} style={btn}>二十四節氣</button>
            <span className="m-today-hex" style={{background:"#a83226",color:"#fff",fontWeight:800,fontSize:15,padding:"9px 16px",borderRadius:999,border:"2px solid #f5c86b",boxShadow:"0 4px 14px rgba(168,50,38,.35)",display:"inline-block",lineHeight:1.4}}>{isToday ? "★ 今日值日卦" : "★ 查詢日值日卦"} · {todayHex.full}</span>
          </div>
          <div className="m-info-grid" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginTop:16}}>
            <Info label="農曆" value={gz.lunar}/>
            <Info label="年干支" value={gz.year}/>
            <Info label="月干支" value={gz.month}/>
            <Info label="日干支" value={gz.day}/>
            <Info label="節氣" value={termShort}/>
          </div>
          {showTerms && <div id="terms-box" style={{marginTop:12,background:"#fffdf5",border:"1px solid #e6d9b8",borderRadius:14,padding:14,scrollMarginTop:110}}>
            <div style={{fontSize:15,fontWeight:700}}>什麼是二十四節氣？</div>
            <p style={{fontSize:13,lineHeight:1.8,color:"#555",margin:"6px 0 12px"}}>二十四節氣是古人看太陽位置定出來的曆法，把一年分成 24 段，每段約 15 天。它不只告訴你冷熱，更告訴你什麼時候該播種、收穫、進補、休息。點下面任一個節氣，就可以看到它的簡短解釋。現在查詢的日期（{queryDate}）所在的節氣是 <b style={{color:"#a83226"}}>{term}</b>，從國曆 <b style={{color:"#a83226"}}>{termStartText}</b>。</p>
            <div className="m-terms" style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:8}}>{SOLAR_TERMS.map((tt)=><button key={tt} onClick={()=>setSelectedTerm(tt===selectedTerm?null:tt)} style={{padding:"10px 6px",borderRadius:10,border:selectedTerm===tt?"2px solid #a83226":term===tt?"2px solid #1e3a2f":"1px solid #e6d9b8",background:selectedTerm===tt?"#fff3e8":term===tt?"#1e3a2f":"#fff",color:selectedTerm===tt?"#a83226":term===tt?"#fff":"#1e3a2f",cursor:"pointer",fontSize:14,fontWeight:selectedTerm===tt||term===tt?700:400}}>{tt}<br/><span style={{fontSize:11,opacity:0.75}}>{solarTermShortDate(qDate.getFullYear(), tt)} 起</span>{term===tt?" · 今":""}</button>)}</div>
            {selectedTerm ? <div style={{marginTop:12,background:"#fff",border:"1px solid #e6d9b8",borderRadius:12,padding:"12px 14px",fontSize:14,lineHeight:1.8}}><b style={{fontSize:18}}>{selectedTerm}</b><div style={{margin:"6px 0 8px",background:"#fff3e8",border:"1px solid #e6c9a8",borderRadius:10,padding:"10px 12px",fontSize:15,fontWeight:800,color:"#a83226"}}>國曆開始：{solarTermSelectedStartText(qDate, selectedTerm)}</div>{TERM_INFO[selectedTerm]}</div> : <div style={{marginTop:12,fontSize:13,color:"#888"}}>點上面任一個節氣，這裡就會出現它的解釋。</div>}
          </div>}
        </div>
      </section>

      {/* 認識易經 */}
      <section id="about" className="m-section" style={{maxWidth:1180,margin:"0 auto",padding:"10px 40px"}}>
        <h2 style={{fontSize:30}}>認識易經</h2>
        <div className="m-about-grid" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
          <div style={{background:"#fff",padding:18,borderRadius:16}}><h3>什麼是卦？</h3><p style={{lineHeight:1.7,color:"#555"}}>六條爻，由下而上。陰爻「--」柔順，陽爻「—」剛健。六爻一組，就是一卦。</p></div>
          <div style={{background:"#fff",padding:18,borderRadius:16}}><h3>什麼是爻？</h3><p style={{lineHeight:1.7,color:"#555"}}>每一爻是一個位置、一個時機。初爻是開始，上爻是結束，384 爻就是 384 種處境。</p></div>
          <div style={{background:"#1e3a2f",color:"#fff",padding:18,borderRadius:16}}><h3>怎麼用？</h3><p style={{lineHeight:1.7}}>先選日期看干支，再點卦看爻辭。心有疑問時，按「擲筊 · 起卦」，讓卦給你一個方向。</p></div>
        </div>
      </section>

      {/* 八卦 */}
      <section id="bagua" className="m-section" style={{maxWidth:1180,margin:"0 auto",padding:"20px 40px"}}>
        <h2 style={{fontSize:30}}>八卦篩選</h2>
        <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
          {["全部",...BAGUA].map(b=>(
            <button key={b} onClick={()=>setFilterBagua(b)} style={{...btn, padding:"10px 16px", background: filterBagua===b?"#1e3a2f":"#fff", color: filterBagua===b?"#fff":"#1e3a2f", fontSize:16}}>{b!=="全部"?`${BAGUA_SYMBOL[b]} ${b} · ${BAGUA_EN[b]}`:"全部"}</button>
          ))}
        </div>
        <div style={{marginTop:8,color:"#666"}}>目前篩選：{filterBagua} · 共 {filtered.length} 卦</div>
      </section>

      {/* 六十四卦 */}
      <div id="hexagrams" className="m-hex-layout m-section" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,maxWidth:1180,margin:"0 auto",padding:"0 40px 20px"}}>
        <section className="m-detail" style={{background:"#fff",borderRadius:20,padding:18}}>
          <h3 style={{fontSize:22}}>六十四卦列表（文王卦序）</h3>
          <p style={{fontSize:14,color:"#555",lineHeight:1.7}}>{filterBagua==="全部" ? "顯示全部 64 卦，點上方八卦可篩選。" : `篩選：${filterBagua} · 上卦或下卦含「${filterBagua}」的卦，共 ${filtered.length} 卦：${filtered.map((x)=>x.full).join("、")}。點「全部」可回到 64 卦。`}</p>
          <button onClick={()=>setFilterBagua("全部")} style={{...btn, marginBottom:10}}>{filterBagua==="全部"?"目前：全部 64 卦":"清除篩選 · 回到全部 64 卦"}</button>
          {coinLines && <div style={{background:"#fff3e8",border:"2px solid #a83226",borderRadius:12,padding:"12px 14px",marginBottom:10}}><b>🪙 擲筊起卦結果 · {cur.full}</b><div style={{fontSize:13,color:"#555",marginTop:4}}>由下而上：{[0,1,2,3,4,5].map((i)=> coinLines[i]===1?"陽 —":"陰 - -").join(" · ")}（初爻在最下面）</div><div style={{fontSize:13,color:"#666",marginTop:4}}>已跳到右邊的卦詳解，可直接看斷語與六爻詳解。</div></div>}
          <div className="m-hex-list" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,maxHeight:520,overflow:"auto",paddingRight:4}}>
            {filtered.map((h)=>{
              const i = HEX.findIndex((x)=>x.full===h.full);
              return (
              <button key={h.full} onClick={(e)=>{e.currentTarget.blur(); setSelected(i); setChanging([]); setLastChange(null); setTimeout(()=>jumpToHexDetail(), 200); setTimeout(()=>jumpToHexDetail(), 700);}} style={{padding:12,borderRadius:14,border:selected===i?"2px solid #a83226":"1px solid #eee",background:selected===i?"#fff3e8":"#fff",cursor:"pointer",textAlign:"left"}}>
                <div style={{fontSize:11,color:"#999"}}>第{i+1}卦</div><div style={{fontSize:20,fontWeight:800}}>{h.name}</div><div style={{fontSize:12,color:"#666"}}>{h.full}</div><div style={{fontSize:11,color:"#999"}}>{h.upper}上 · {h.lower}下</div>
              </button>
              );
            })}
          </div>
        </section>
        <section id="hex-detail" className="m-detail" style={{background:"#fff",borderRadius:20,padding:18,scrollMarginTop:110}}>
          <h3 style={{fontSize:22}}>卦詳解 · 第{selected+1}卦 {cur.full}</h3>
          {lastChange && lastChange.toIdx===selected && <div style={{background:"#fff3e8",border:"2px solid #a83226",borderRadius:14,padding:"14px 16px",marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:15}}>變卦詳解 · 由「{lastChange.from}」變成「{cur.full}」</div>
            <div style={{fontSize:13,color:"#666",marginTop:4}}>你現在在看變卦「{cur.full}」的詳解。看完按下面的「收起」，會回到本卦「{lastChange.from}」那一頁，三爻還是變爻，右邊還是會看到變成「{cur.full}」。</div>
            <div style={{fontSize:14,lineHeight:1.8,marginTop:6}}>變爻：{lastChange.changing.map((i)=>YAO_NAMES[i]).join("、")} 變動（{lastChange.changing.map((i)=>{ const fromHex = HEX[lastChange.fromIdx]; const fb = (fromHex as any).bits[i]; return `${YAO_NAMES[i]}由${fb===1?"陽 —":"陰 - -"}變${fb===1?"陰 - -":"陽 —"}`; }).join("；")}）。本卦是現在的處境，變卦是變動後的走向。</div>
            <div style={{fontSize:14,lineHeight:1.8,marginTop:6}}><b>變卦斷語：</b>{cur.judge} — {JUDGMENTS[cur.full]}</div>
            <div style={{fontSize:14,lineHeight:1.8,marginTop:6}}><b>變了的那幾爻，在變卦裡怎麼解：</b><br/>{lastChange.changing.map((i)=>{ const fb = (HEX[lastChange.fromIdx] as any).bits[i]; const tb = (cur as any).bits[i]; const pos = ["初","二","三","四","五","上"][i]; return `${i===0?`初${tb===1?"九":"六"}`:i===5?`上${tb===1?"九":"六"}`:`${tb===1?"九":"六"}${pos}`}（變卦第${YAO_NAMES[i]}）：${tb===1?YAO_YANG[i]:YAO_YIN[i]} ${YAO_ADVICE[i]}`; }).join("；")}</div>
            <button onClick={()=>{ const lc = lastChange; setLastChange(null); if(lc){ setSelected(lc.fromIdx); setChanging(lc.changing); setTimeout(()=>jumpToHexDetail(), 200); setTimeout(()=>jumpToHexDetail(), 700); } }} style={{...btn,marginTop:8}}>收起變卦說明 · 回到「{lastChange.from}」變「{lastChange.to}」</button>
          </div>}
          <p><b>卦辭：</b>{cur.judge}</p>
          <p><b>上卦：</b>{cur.upper} · <b>下卦：</b>{cur.lower}（上坎下兌就是坎上、兌下，例如水澤節就是上坎下兌）</p>
          <div style={{display:"flex",gap:16,margin:"8px 0",flexWrap:"wrap"}}>
            <div style={{background:"#fdf9ef",borderRadius:12,padding:"10px 14px",border:"1px solid #e6d9b8"}}><div style={{fontSize:12,color:"#888"}}>上卦 · {cur.upper}</div><div style={{display:"flex",flexDirection:"column",gap:4,marginTop:6,width:100}}>{[5,4,3].map((pos)=> (cur as any).bits[pos]===1 ? <span key={pos} style={{display:"block",height:6,background:"#1e3a2f",borderRadius:3}}/> : <span key={pos} style={{display:"flex",gap:10}}><span style={{flex:1,height:6,background:"#1e3a2f",borderRadius:3}}/><span style={{flex:1,height:6,background:"#1e3a2f",borderRadius:3}}/></span>)}</div></div>
            <div style={{background:"#fdf9ef",borderRadius:12,padding:"10px 14px",border:"1px solid #e6d9b8"}}><div style={{fontSize:12,color:"#888"}}>下卦 · {cur.lower}</div><div style={{display:"flex",flexDirection:"column",gap:4,marginTop:6,width:100}}>{[2,1,0].map((pos)=> (cur as any).bits[pos]===1 ? <span key={pos} style={{display:"block",height:6,background:"#1e3a2f",borderRadius:3}}/> : <span key={pos} style={{display:"flex",gap:10}}><span style={{flex:1,height:6,background:"#1e3a2f",borderRadius:3}}/><span style={{flex:1,height:6,background:"#1e3a2f",borderRadius:3}}/></span>)}</div></div>
          </div>
          <p style={{fontSize:13,color:"#666",lineHeight:1.7,margin:"4px 0 10px"}}>點下面任一爻，就會把它設為變爻：那一爻會變紅、陰變陽 / 陽變陰，下面立刻出現「變卦」。再點一次可取消。例：選「天地否」再點「六二」，就變成「天水訟」。</p>
          <div style={{display:"flex",flexDirection:"column",gap:12,alignItems:"stretch"}}>
            <div style={{flex:"1 1 auto",width:"100%",background:"#fdf9ef",borderRadius:14,padding:"12px 14px",border:"1px solid #e6d9b8"}}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:8}}>本卦 · {cur.full}</div>
              {[5,4,3,2,1,0].map((pos)=>{
                const bit = (cur as any).bits[pos];
                const isChanging = changing.includes(pos);
                const lineColor = isChanging ? "#a83226" : "#1e3a2f";
                return <div key={pos} onClick={()=>toggleLine(pos)} title="點我設為變爻 / 取消變爻" style={{cursor:"pointer",padding:"2px 6px",borderRadius:8,background:isChanging?"#ffe9d9":"transparent",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:12,width:36,flexShrink:0,color:isChanging?"#a83226":"#555"}}>{YAO_NAMES[pos]}</span>
                  <span style={{width:120,flexShrink:0}}>{bit ? <span style={{display:"block",width:120,height:7,background:lineColor,borderRadius:4}} /> : <span style={{display:"flex",gap:14,width:120}}><span style={{flex:1,height:7,background:lineColor,borderRadius:4}} /><span style={{flex:1,height:7,background:lineColor,borderRadius:4}} /></span>}</span>
                  <span style={{fontSize:12,color:isChanging?"#a83226":"#999"}}>{isChanging?"● 變爻 · 點我取消":"點我設為變爻"}</span>
                </div>
              })}
            </div>
            {(()=> {
              if (changing.length === 0) return <div style={{flex:"1 1 auto",width:"100%",background:"#fff",borderRadius:14,padding:"12px 14px",border:"1px dashed #d9c9a8",fontSize:14,lineHeight:1.8,color:"#666"}}><b>變卦 · 尚未選變爻</b><br/>點左邊任一爻，這裡就會出現變卦的卦名、卦圖與上卦 / 下卦。例如天地否（乾上 · 坤下），變了六二之後，變卦是天水訟（乾上 · 坎下）。</div>;
              const changedBits = (cur as any).bits.map((b:number, i:number) => changing.includes(i) ? (b===1?0:1) : b);
              const foundIdx = HEX.findIndex((h:any) => h.bits.every((b:number,i:number)=> b===changedBits[i]));
              const changedHex = foundIdx>=0 ? HEX[foundIdx] : null;
              return <div style={{flex:"1 1 auto",width:"100%",background:"#fff3e8",borderRadius:14,padding:"12px 14px",border:"2px solid #a83226"}}>
                <div style={{fontSize:13,fontWeight:700}}>變卦 · {changedHex ? `${changedHex.full}（第${foundIdx+1}卦）` : "（找不到對應卦）"}</div>
                <div style={{fontSize:13,color:"#555",margin:"4px 0 8px"}}>{changing.length===1 ? `變爻：${YAO_NAMES[changing[0]]} 變動` : `變爻：${changing.map((i)=>YAO_NAMES[i]).join("、")} 共 ${changing.length} 爻變動`} · {changedHex ? `${changedHex.upper}上 · ${changedHex.lower}下` : ""}</div>
                <div style={{display:"flex",flexDirection:"column",gap:2}}>{[5,4,3,2,1,0].map((pos)=>{
                  const bit = changedBits[pos];
                  const wasChanging = changing.includes(pos);
                  const lineColor = wasChanging ? "#a83226" : "#1e3a2f";
                  return <div key={pos} style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:12,width:36,color:wasChanging?"#a83226":"#555"}}>{YAO_NAMES[pos]}</span><span style={{width:120}}>{bit ? <span style={{display:"block",width:120,height:7,background:lineColor,borderRadius:4}}/> : <span style={{display:"flex",gap:14,width:120}}><span style={{flex:1,height:7,background:lineColor,borderRadius:4}}/><span style={{flex:1,height:7,background:lineColor,borderRadius:4}}/></span>}</span><span style={{fontSize:12,color:wasChanging?"#a83226":"#999"}}>{wasChanging?"← 這爻變了":""}</span></div>
                })}</div>
                <div style={{fontSize:13,lineHeight:1.7,marginTop:10}}><b>怎麼看：</b>本卦是現在的處境，變卦是變動後的走向。{changedHex ? `由「${cur.full}」變成「${changedHex.full}」：${changedHex.judge}` : ""}</div>
                <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                  <button onClick={()=>{ if(foundIdx>=0){ setLastChange({from:cur.full,to:changedHex?changedHex.full:"",changing:[...changing],fromIdx:selected,toIdx:foundIdx}); setSelected(foundIdx); setChanging([]); setTimeout(()=>jumpToHexDetail(), 200); setTimeout(()=>jumpToHexDetail(), 700); } }} style={btnPrimary}>查看變卦詳解 →</button>
                  <button onClick={()=>setChanging([])} style={btn}>清除變爻</button>
                </div>
              </div>;
            })()}
          </div>
          <h4>384 爻 · 六爻詳解</h4>
          <div style={{fontSize:14,lineHeight:1.9}}>
            {[0,1,2,3,4,5].map((i)=> { const bit = (cur as any).bits[i]; const posName = ["初","二","三","四","五","上"][i]; const title = (i===0 ? `初${bit===1?"九":"六"}` : i===5 ? `上${bit===1?"九":"六"}` : `${bit===1?"九":"六"}${posName}`); return <div key={i} style={{background:i%2?"#fdf9ef":"#fff",padding:"8px 10px",borderRadius:10,marginBottom:6}}><b>{title} · {cur.name}卦第{YAO_NAMES[i]}：</b>{bit===1?YAO_YANG[i] : YAO_YIN[i]} <span style={{color:"#8a6d3b"}}>{YAO_ADVICE[i]}</span> {changing.includes(i)?"【變爻】此爻變動，吉凶轉化。":""}</div> })}
          </div>
          <div style={{background:"#1e3a2f",color:"#f7ead0",padding:12,borderRadius:12,marginTop:10,fontSize:13,lineHeight:1.7}}><b>斷語 · {cur.full}：</b>{cur.judge} — 上卦{cur.upper}，下卦{cur.lower}。<br/><span style={{color:"#ffe9a8"}}>{JUDGMENTS[cur.full] || "觀此卦象，宜觀時、順勢、守正。"}</span></div>
          <div style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>
            <button onClick={coinDivination} style={btnPrimary}>🪙 搖卦（擲銅錢）</button>
            <button onClick={saveRecord} style={btn}>儲存今日占卜</button>
          </div>
        </section>
      </div>

      <div style={{maxWidth:1180,margin:"0 auto",padding:"0 40px 24px",textAlign:"center"}}>
            <button onClick={()=>{ document.getElementById("hexagrams")?.scrollIntoView({behavior:"smooth"}); }} style={{padding:"14px 28px",borderRadius:999,border:"1px solid #a83226",background:"#fff",color:"#a83226",fontSize:16,fontWeight:700,cursor:"pointer",width:"100%",maxWidth:360}}>↑ 回到「六十四卦列表」</button>
            <div style={{fontSize:13,color:"#888",marginTop:8}}>看完這一卦，點這裡回到上面選下一卦</div>
          </div>
          <section className="m-section" style={{maxWidth:1180,margin:"0 auto",padding:"0 40px 40px"}}>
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
const btn: React.CSSProperties = {padding:"8px 14px",borderRadius:999,border:"1px solid #ddd",background:"#fff",cursor:"pointer",fontSize:14};
const btnPrimary: React.CSSProperties = {padding:"8px 16px",borderRadius:999,border:"none",background:"#a83226",color:"#fff",cursor:"pointer",fontWeight:700,fontSize:14};
function Info({label,value}:{label:string;value:string}){ return <div style={{background:"#fdf8ec",padding:"10px 12px",borderRadius:12,minWidth:0}}><div style={{fontSize:12,color:"#888"}}>{label}</div><div style={{fontSize:14,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{value}</div></div>; }
export default App;
