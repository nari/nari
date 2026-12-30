import {writeFileSync,readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
// Public GitHub calendar, the same data surfaced on the profile; no account token.
export function parseCalendar(html:string,source:string){
 function attr(tag:string,key:string){return tag.match(new RegExp('\\b'+key+'="([^"]+)"'))?.[1]}
 const tips=new Map<string,number>();
 for(const m of html.matchAll(/<tool-tip\b[^>]*>[\s\S]*?<\/tool-tip>/gi)){
  const id=attr(m[0],'for'), raw=m[0].replace(/<[^>]*>/g,'').trim();
  const count=raw.match(/^(\d[\d,]*) contributions?/i);
  if(id&&(count||/^No contribution/i.test(raw)))tips.set(id,count?Number(count[1].replaceAll(',','')):0);
 }
 const values=new Map<string,number>();
 for(const m of html.matchAll(/<td\b[^>]*>/gi)){
  const day=attr(m[0],'data-date'), id=attr(m[0],'id');
  if(day&&id&&tips.has(id))values.set(day,tips.get(id)!);
 }
 const dates=[...values.keys()].sort();
 if(dates.length<364||dates.length>372)throw new Error('Could not read complete public calendar: '+dates.length+' days');
 for(let i=1;i<dates.length;i++)if(Date.parse(dates[i])-Date.parse(dates[i-1])!==86400000)throw new Error('Gap in public calendar');
 // GitHub starts the calendar on a Sunday, so it holds up to a week more than a year.
 dates.splice(0,dates.length-365);
 return {start:dates[0],end:dates.at(-1),source,counts:dates.map(d=>values.get(d)!)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const cfg=JSON.parse(readFileSync(resolve(root,'profile.json'),'utf8'));
 const source='https://github.com/users/'+encodeURIComponent(cfg.handle)+'/contributions';
 const res=await fetch(source,{headers:{'User-Agent':'MidnightProfile/1.0','Accept':'text/html','Accept-Language':'en-US'},signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw new Error('GitHub HTTP '+res.status);
 const result=parseCalendar(await res.text(),source);
 writeFileSync(resolve(root,'data/contributions.json'),JSON.stringify(result)+'\n');
 console.log('Updated '+result.counts.length+' days');
}
