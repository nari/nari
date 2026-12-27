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
rect(0,0,1200,650,'#0c1d2c');rect(0,0,1200,3,'#22485d');rect(0,647,1200,3,'#22485d');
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
txt(48,398,'One building = one week · height = weekly contribution total',19,'#85a6b7');txt(1150,398,'Peak week: '+fmt(weekMax),19,'#85a6b7',500,'end');
// Familiar calendar grid: exact day-level values and month labels, not decorative data.
const y0=448, cellW=step-3, cellH=15, dy=19;
['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((d,i)=>txt(48,y0+i*dy+12,d,16,'#85a6b7'));
let lastMonth=-1;
for(let i=0;i<counts.length;i++){
 let d=dateAt(i),w=Math.floor((i+offset)/7),dow=d.getUTCDay(),x=X+w*step,y=y0+dow*dy, n=counts[i];
 if(d.getUTCDate()<=7&&d.getUTCMonth()!==lastMonth){txt(x,438,d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),16,'#85a6b7');lastMonth=d.getUTCMonth();}
 add(`<g><title>${d.toISOString().slice(0,10)} · ${n} contributions</title>`);rect(x,y,cellW,cellH,color(n));add('</g>');
}
txt(48,617,'Daily contributions',18,'#85a6b7');
const legend=['0','1–24','25–49','50–99','100+'];
legend.forEach((label,i)=>{let x=270+i*153;rect(x,603,20,16,colors[i]);txt(x+27,617,label,16,'#d5e0de')});
txt(1150,638,'GitHub public calendar',13,'#85a6b7',400,'end');
const render=(w:number,h:number)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d"><title id="t">Contribution City</title><desc id="d">${sum} contributions across ${counts.length} days, ${active} active days, busiest day ${peak}. Weekly totals drive building heights, and daily counts drive calendar colors.</desc><style>.glint{animation:glint 7s steps(1,end) infinite}@keyframes glint{0%,85%,100%{opacity:1}86%,91%{opacity:.55}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${shapes.join('')}</svg>\n`;
writeFileSync(resolve(root,'assets/activity.svg'),render(1200,650));
// Mobile: a 480px canvas with stacked metrics and the calendar split into two half-year rows.
shapes.length=0;
const MH=808, MB=430, half=Math.ceil(weeks.length/2), cell=432/half;
rect(0,0,480,MH,'#0c1d2c');rect(0,0,480,3,'#22485d');rect(0,MH-3,480,3,'#22485d');
rect(24,36,4,24,'#78d5dc');txt(40,57,'CONTRIBUTION CITY',24,'#78d5dc',700);
([[24,122,fmt(sum),'CONTRIBUTIONS',58],[24,200,fmt(active)+' / '+counts.length,'ACTIVE DAYS',36],[270,200,fmt(peak),'BUSIEST DAY',36]] as const).forEach(([x,y,v,label,size])=>{txt(x,y,v,size,'#d5e0de',700);txt(x,y+26,label,18,'#85a6b7',600)});
rect(24,250,432,180,'#0b2235');rect(24,250,432,50,'#0a1a2c');rect(24,300,432,45,'#0d283c');
add('<g class="sky-stars">');
for(let i=0;i<30;i++)rect(26+Math.floor(rand()*426),254+Math.floor(rand()*70),2,2,'#50798a','opacity=".38"');
add('</g><g id="sky-orb">');
rect(56,266,18,4,'#80b5c2');rect(52,270,26,14,'#80b5c2');rect(56,284,18,4,'#80b5c2');rect(66,264,12,14,'#0a1a2c');add('</g>');
drawBuildings(25,430/weeks.length,2,2,MB,150);
rect(24,MB,432,3,'#4b8c9c');rect(24,MB+3,432,8,'#0a1828');
txt(24,468,'One building = one week',18,'#85a6b7');txt(456,468,'Peak: '+fmt(weekMax),18,'#85a6b7',500,'end');
let labeled=-1;
counts.forEach((n,i)=>{
 const d=dateAt(i),w=Math.floor((i+offset)/7),lower=w>=half,x=24+(w%half)*cell,top=lower?656:516;
 if(d.getUTCDate()<=7&&d.getUTCMonth()!==labeled){txt(x,top-9,d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}),17,'#85a6b7');labeled=d.getUTCMonth()}
 rect(x,top+d.getUTCDay()*15,cell-3,12,color(n));
});
legend.forEach((label,i)=>{const x=[24,76,160,258,356][i];rect(x,774,16,14,colors[i]);txt(x+22,787,label,17,'#d5e0de')});
writeFileSync(resolve(root,'assets/activity-mobile.svg'),render(480,MH));
writeFileSync(resolve(root,'data/activity-summary.json'),JSON.stringify({start:data.start,end:data.end,sum,active,peak,peakDay,weekMax,days:counts.length})+'\n');
console.log({sum,active,peak,peakDay,weekMax,days:counts.length});
