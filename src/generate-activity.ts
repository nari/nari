import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(resolve(root,'data/contributions.json'),'utf8'));
const counts:number[]=data.counts;
if(counts.length<364||counts.length>367||counts.some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Invalid daily contributions');
const start=new Date(data.start+'T00:00:00Z');
const dateAt=(i:number)=>new Date(start.getTime()+i*86400000);
const offset=start.getUTCDay();
const weeks:Array<{counts:number[],sum:number}>=Array.from({length:Math.ceil((counts.length+offset)/7)},()=>({counts:[],sum:0}));
counts.forEach((c,i)=>{const w=weeks[Math.floor((i+offset)/7)];w.sum+=c;w.counts.push(c)});
const sum=counts.reduce((a,b)=>a+b,0), active=counts.filter(n=>n>0).length, peak=Math.max(...counts), weekMax=Math.max(1,...weeks.map(w=>w.sum));
const peakDay=dateAt(counts.indexOf(peak)).toISOString().slice(0,10);
const fmt=(n:number)=>n.toLocaleString('en-US');
const shapes:string[]=[];
const add=(s:string)=>shapes.push(s);
const rect=(x:number,y:number,w:number,h:number,c:string,extra='')=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`);
const txt=(x:number,y:number,t:string,s:number,c:string,weight=400,anchor='start')=>add(`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${s}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}">${t}</text>`);
const colors=['#172f43','#24516a','#2e8194','#51bac5','#a2e8e5'];
const color=(n:number)=>colors[n===0?0:n<25?1:n<50?2:n<100?3:4];
const X=111, step=1037/weeks.length, base=363;
rect(0,0,1200,692,'#0c1d2c');rect(0,0,1200,3,'#22485d');rect(0,689,1200,3,'#22485d');
rect(48,35,4,24,'#78d5dc');txt(64,55,'CONTRIBUTION CITY',24,'#78d5dc',700);
const metrics=[[48,fmt(sum),'CONTRIBUTIONS'],[450,fmt(active)+' / '+counts.length,'ACTIVE DAYS'],[858,fmt(peak),'BUSIEST DAY']];
metrics.forEach(([x,v,label])=>{txt(Number(x),116,String(v),43,'#d5e0de',700);txt(Number(x),141,String(label),17,'#85a6b7',600)});
txt(1150,141,peakDay,16,'#85a6b7',400,'end');
rect(48,165,1104,211,'#0b2235');rect(48,165,1104,50,'#0a1a2c');rect(48,215,1104,45,'#0d283c');
let seed=4351;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
add('<g class="sky-stars">');
for(let i=0;i<60;i++)rect(50+Math.floor(rand()*1098),170+Math.floor(rand()*77),2,2,'#50798a','opacity=".38"');
add('</g><g id="sky-orb">');
rect(1060,179,18,4,'#80b5c2');rect(1056,183,26,14,'#80b5c2');rect(1060,197,18,4,'#80b5c2');rect(1070,177,12,14,'#0a1a2c');add('</g>');
for(let x=50;x<1150;){const w=14+Math.floor(rand()*24),h=18+Math.floor(rand()*44);rect(x,base-h,Math.min(w,1152-x),h,'#123249');x+=w+4}
// Each foreground building is one calendar week. Heights are linearly scaled to the busiest week.
function drawBuildings(X:number,step:number,gap:number,inset:number,base:number,maxH:number){weeks.forEach((w,i)=>{
 const x=X+i*step, width=step-gap, h=w.sum===0?3:Math.max(5,Math.round(w.sum/weekMax*maxH)), y=base-h;
 const fill=w.sum===0?'#1b3344':'#183d53';
 add(`<g><title>Week of ${dateAt(i*7-offset).toISOString().slice(0,10)}: ${w.sum} contributions</title>`);
 rect(x,y,width,h,fill);rect(x,y,Math.min(3,inset),h,'#326579');rect(x,y,width,2,w.sum?'#6bc1cd':'#24465a');
 if(h>18){let row=0;for(let yy=y+8;yy+3<base-1;yy+=10){let n=w.counts[row%w.counts.length]??0;rect(x+inset,yy,Math.max(2,width-inset-(inset>3?3:1)),3,color(n),n>=100&&row%5===0?`class="glint" style="animation-delay:-${(i*.37%7).toFixed(2)}s"`:'');row++}}
 if(h>135){rect(x+width/2-1,y-9,2,9,'#407b8e');rect(x+width/2-1,y-10,2,2,'#a2e8e5','class="glint"')}
 add('</g>');
})}
drawBuildings(X,step,4,5,base,168);
rect(48,base,1104,3,'#4b8c9c');rect(48,base+3,1104,10,'#0a1828');
for(let i=0;i<weeks.length;i++){let w=weeks[i],x=X+i*step;if(w.sum>0){rect(x,base+5,step-4,2,color(Math.round(w.sum/7)),'opacity=".55"');}}
// A separate transit line beneath the data skyline. The train never hides the graph.
function drawRail(x:number,y:number,w:number,mobile:boolean){
 const id=mobile?'rail-mobile':'rail-desktop';
 rect(x,y,w,30,'#0a1828');
 rect(x,y+23,w,2,'#326579');rect(x,y+28,w,2,'#4b8c9c');
 for(let xx=x+3;xx<x+w-5;xx+=14)rect(xx,y+25,6,3,'#183d53');
 add(`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="30"/></clipPath></defs>`);
 const carW=mobile?43:58, carGap=4, trainW=weeks.length*(carW+carGap)-carGap;
 const center=Math.round(x+(w-trainW)/2), start=x-trainW-4, end=x+w+4;
 const duration=Math.ceil((end-start)/(mobile?28:40))+3;
 add(`<g clip-path="url(#${id})"><g class="commuter-train" transform="translate(${center} ${y+2})" style="--start:${start}px;--end:${end}px;--track-y:${y+2}px;--duration:${duration}s">`);
 for(let car=0;car<weeks.length;car++){
  const cx=car*(carW+carGap), week=weeks[car], date=dateAt(car*7-offset).toISOString().slice(0,10);
  add(`<g><title>Week of ${date}: ${week.sum} contributions</title>`);
  rect(cx+2,1,carW-4,2,'#326579');rect(cx,3,carW,16,'#183d53');
  rect(cx+1,4,carW-2,2,'#6bc1cd');rect(cx+1,14,carW-2,2,'#51bac5');
  const pitch=(carW-8)/7;
  for(let j=0;j<7;j++){
   const day=car*7-offset+j, n=counts[day];
   rect(cx+4+j*pitch,7,pitch-1,5,n===undefined?'#0a1828':color(n));
  }
  rect(cx+5,18,7,3,'#0a1828');rect(cx+carW-12,18,7,3,'#0a1828');
  if(car<weeks.length-1)rect(cx+carW,12,carGap,3,'#326579');
  if(car===weeks.length-1)rect(cx+carW-2,10,2,3,'#d5e0de');
  add('</g>');
 }
 add('</g></g>');
}
drawRail(48,376,1104,false);
txt(48,432,'One building / car = one week · train windows = daily counts',19,'#85a6b7');txt(1150,432,'Peak week: '+fmt(weekMax),19,'#85a6b7',500,'end');
// Familiar calendar grid: exact day-level values and month labels, not decorative data.
const y0=482, cellW=step-3, cellH=15, dy=19;
['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((d,i)=>txt(48,y0+i*dy+12,d,16,'#85a6b7'));
let lastMonth=-1;
for(let i=0;i<counts.length;i++){
 let d=dateAt(i),w=Math.floor((i+offset)/7),dow=d.getUTCDay(),x=X+w*step,y=y0+dow*dy, n=counts[i];
 if(d.getUTCDate()<=7&&d.getUTCMonth()!==lastMonth){txt(x,472,d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),16,'#85a6b7');lastMonth=d.getUTCMonth();}
 add(`<g><title>${d.toISOString().slice(0,10)} · ${n} contributions</title>`);rect(x,y,cellW,cellH,color(n));add('</g>');
}
txt(48,651,'Daily contributions',18,'#85a6b7');
const legend=['0','1–24','25–49','50–99','100+'];
legend.forEach((label,i)=>{let x=270+i*153;rect(x,637,20,16,colors[i]);txt(x+27,651,label,16,'#d5e0de')});
txt(1150,672,'GitHub public calendar',13,'#85a6b7',400,'end');
const render=(w:number,h:number)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d"><title id="t">Contribution City</title><desc id="d">${sum} contributions across ${counts.length} days, ${active} active days, busiest day ${peak}. Weekly totals drive building heights. Each train car is one week and each window one day. Daily counts drive calendar colors.</desc><style>.glint{animation:glint 7s steps(1,end) infinite}@keyframes glint{0%,85%,100%{opacity:1}86%,91%{opacity:.55}}.commuter-train{animation:train-run var(--duration) linear infinite;animation-delay:-32s}@keyframes train-run{0%{transform:translate(var(--start),var(--track-y))}97%,100%{transform:translate(var(--end),var(--track-y))}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${shapes.join('')}</svg>\n`;
writeFileSync(resolve(root,'assets/activity.svg'),render(1200,692));
// Mobile: a 480px canvas with stacked metrics and the calendar split into two half-year rows.
shapes.length=0;
const MH=750, MB=330, half=Math.ceil(weeks.length/2), cell=432/half;
rect(0,0,480,MH,'#0c1d2c');rect(0,0,480,3,'#22485d');rect(0,MH-3,480,3,'#22485d');
rect(24,36,4,20,'#78d5dc');txt(38,52,'CONTRIBUTION CITY',18,'#78d5dc',700);
([[24,fmt(sum),'CONTRIBUTIONS'],[190,fmt(active)+' / '+counts.length,'ACTIVE DAYS'],[342,fmt(peak),'BUSIEST DAY']] as const).forEach(([x,v,label])=>{txt(x,102,v,27,'#d5e0de',700);txt(x,126,label,16,'#85a6b7',600)});
rect(24,150,432,180,'#0b2235');rect(24,150,432,50,'#0a1a2c');rect(24,200,432,45,'#0d283c');
add('<g class="sky-stars">');
for(let i=0;i<30;i++)rect(26+Math.floor(rand()*426),154+Math.floor(rand()*70),2,2,'#50798a','opacity=".38"');
add('</g><g id="sky-orb">');
rect(56,166,18,4,'#80b5c2');rect(52,170,26,14,'#80b5c2');rect(56,184,18,4,'#80b5c2');rect(66,164,12,14,'#0a1a2c');add('</g>');
drawBuildings(25,430/weeks.length,2,2,MB,150);
rect(24,MB,432,3,'#4b8c9c');rect(24,MB+3,432,8,'#0a1828');
drawRail(24,341,432,true);
txt(24,402,'Car / building = week',18,'#85a6b7');txt(456,402,'Peak: '+fmt(weekMax),18,'#85a6b7',500,'end');
let labeled=-1;
counts.forEach((n,i)=>{
 const d=dateAt(i),w=Math.floor((i+offset)/7),lower=w>=half,x=24+(w%half)*cell,top=lower?598:458;
 if(d.getUTCDate()<=7&&d.getUTCMonth()!==labeled){txt(Math.min(x,428),top-9,d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),17,'#85a6b7');labeled=d.getUTCMonth()}
 rect(x,top+d.getUTCDay()*15,cell-3,12,color(n));
});
legend.forEach((label,i)=>{const x=[24,76,160,258,356][i];rect(x,716,16,14,colors[i]);txt(x+22,729,label,17,'#d5e0de')});
txt(24,421,'Windows = daily activity',15,'#85a6b7');
writeFileSync(resolve(root,'assets/activity-mobile.svg'),render(480,MH));
writeFileSync(resolve(root,'data/activity-summary.json'),JSON.stringify({start:data.start,end:data.end,sum,active,peak,peakDay,weekMax,days:counts.length})+'\n');
console.log({sum,active,peak,peakDay,weekMax,days:counts.length});
