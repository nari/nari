import {readFileSync} from 'node:fs';
// Original animated About me and footer panels. No image APIs, JavaScript in SVG, or external dependencies.
const esc=(s:string)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
const bg='#0c1d2c', panel='#102638', edge='#22485d', cyan='#78d5dc', pale='#d5e0de', muted='#85a6b7', dim='#315769';
// GitHub's own code font stack. Bare monospace falls back to Courier in Safari.
const mono='ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const rect=(x:number,y:number,w:number,h:number,fill:string,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const text=(x:number,y:number,v:string,size:number,fill:string,weight=400,code=false)=>`<text x="${x}" y="${y}" font-family="${code?mono:'system-ui,sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(v)}</text>`;
const svg=(w:number,h:number,title:string,body:string)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${rect(0,0,w,h,bg)}${rect(0,0,w,3,edge)}${rect(0,h-3,w,3,edge)}${body}</svg>\n`;

function wrap(s:string,max:number){
 const lines=[''];
 for(const word of s.split(' ')){const last=lines.at(-1)!;if(last&&(last+' '+word).length>max)lines.push(word);else lines[lines.length-1]=last?last+' '+word:word}
 return lines;
}
// About me as a terminal session: commands are typed, then their output appears line by line.
export function aboutTerminal(role:string,about:string[],mobile:boolean){
 const w=mobile?480:1200, x=mobile?24:48, size=mobile?20:25, step=mobile?30:36, top=mobile?74:84, bar=mobile?28:32, tx=x+16;
 // A monospace glyph is at most about 0.62em wide.
 const max=Math.floor((w-2*tx)/(size*.62));
 const cycle=30, pct=(t:number)=>(t/cycle*100).toFixed(2);
 let t=.6, y=top+bar+step, n=0, body='', style='';
 // Text is visible without animation, so reduced-motion viewers see the finished session.
 const reveal=(prop:string)=>{
  const id='show'+n++;
  style+=`@keyframes ${id}{0%{${prop}:0}${pct(t)}%{${prop}:1}98%,100%{${prop}:0}}`;
  return `class="show" style="animation-name:${id}"`;
 };
 const textAt=(fill:string,weight:number,content:string,extra='')=>`<text x="${tx}" y="${y}" font-family="${mono}" font-size="${size}" font-weight="${weight}" fill="${fill}" xml:space="preserve" ${extra}>${content}</text>`;
 const command=(value:string)=>{
  // fill-opacity rather than opacity: not every browser applies opacity to a tspan.
  body+=textAt(cyan,400,Array.from('$ '+value).map((c,i)=>{if(i>1)t+=.09;return `<tspan ${reveal('fill-opacity')}>${esc(c)}</tspan>`}).join(''));
  y+=step;t+=.4;
 };
 const output=(lines:string[],fill:string,weight:number)=>{for(const line of lines){body+=textAt(fill,weight,esc(line),reveal('opacity'));y+=step;t+=.15}};
 command('whoami');
 output(mobile?role.split(' · '):[role],pale,700);
 y+=step*.4;t+=.5;
 command('cat about.txt');
 for(const paragraph of about){output(wrap(paragraph,max),muted,400);if(mobile)y+=8}
 y+=step*.4;t+=.5;
 body+=`<g ${reveal('opacity')}>${textAt(cyan,400,'$ <tspan class="cursor">█</tspan>')}</g>`;
 const h=Math.ceil(y+(mobile?40:46));
 const frame=rect(x,mobile?36:40,4,mobile?20:24,cyan)+text(x+(mobile?14:16),mobile?52:60,'ABOUT ME',mobile?18:22,cyan,600,true)
  +rect(x,top,w-2*x,h-top-24,panel)+rect(x,top,w-2*x,bar,edge)
  +['#c68485','#d4a878','#7bbcab'].map((c,i)=>rect(x+12+i*16,top+bar/2-4,8,8,c)).join('')
  +text(x+68,top+bar/2+5,'nari@dev ~',mobile?14:16,muted,400,true);
 const css=`<style>.show{animation-duration:${cycle}s;animation-iteration-count:infinite;animation-timing-function:step-end}.cursor{animation:blink 1.1s step-end infinite}@keyframes blink{0%{fill-opacity:1}50%{fill-opacity:0}}@media(prefers-reduced-motion:reduce){.show,.cursor{animation:none!important}}${style}</style>`;
 return svg(w,h,'About me: '+role+' — '+about.join(' '),css+frame+body);
}

// One 48x56 sprite per cat and pose; the feet stand on y=52.
function pixels(name:string){
 const grid=new Map<string,string>();
 const source=readFileSync(new URL(`./cats/${name}.svg`,import.meta.url),'utf8');
 for(const [,x,y,w,h,fill] of source.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#[0-9a-f]{6})"/gi))
  for(let dy=0;dy<+h;dy++)for(let dx=0;dx<+w;dx++)grid.set(`${+x+dx} ${+y+dy}`,fill);
 if(!grid.size)throw Error('Empty sprite: '+name);
 return grid;
}
// One path per colour, made of horizontal runs. With a base pose, only the pixels that differ are drawn on top of it.
function sprite(name:string,baseName?:string){
 const grid=pixels(name), base=baseName?pixels(baseName):new Map<string,string>(), paths=new Map<string,string>();
 for(const key of base.keys())if(!grid.has(key))throw Error(name+' clears a pixel of '+baseName);
 for(let y=0;y<56;y++)for(let x=0;x<48;){
  const fill=grid.get(`${x} ${y}`), start=x;
  if(!fill||base.get(`${x} ${y}`)===fill){x++;continue}
  while(grid.get(`${x} ${y}`)===fill&&base.get(`${x} ${y}`)!==fill)x++;
  paths.set(fill,(paths.get(fill)??'')+`M${start} ${y}h${x-start}v1h-${x-start}z`);
 }
 return Array.from(paths,([fill,d])=>`<path fill="${fill}" d="${d}"/>`).join('');
}
// The seven cats: mostly seen from behind, each turning around, yawning, lying down and grooming on its own clock.
const cats=[['01-monaka',34,-3],['02-nenemaru',41,-27],['03-yubeshi',37,-14],['04-daifuku',43,-8],['05-kintsuba',31,-21],['06-mitarashi',39,-1],['07-karintou',35,-31]] as const;
// When each pose is visible, in percent of a cat's cycle. Grooming and yawning are drawn over the front pose.
const poses:Record<string,number[][]>={
 back:[[0,30],[42,60],[97,100]], front:[[30,42],[82,97]], relax:[[60,82]],
 yawn1:[[33,34.5],[38.5,39.5]], yawn2:[[34.5,38.5]],
 groom1:[[84,85.2],[86.4,87.6],[88.8,90],[91.2,92.4],[93.6,94.8]], groom2:[[85.2,86.4],[87.6,88.8],[90,91.2],[92.4,93.6]]
};
const poseFrames=(name:string)=>`@keyframes ${name}{${poses[name][0][0]?'0%{opacity:0}':''}${poses[name].map(([on,off])=>`${on}%{opacity:1}${off<100?off+'%{opacity:0}':''}`).join('')}}`;
export function catFooter(mobile:boolean){
 const w=mobile?480:1200, h=mobile?326:228, perRow=mobile?4:7, scale=mobile?2.5:3, slot=(w-48)/perRow, message='Thanks for stopping by!';
 let body='';
 cats.forEach(([name,seconds,delay],i)=>{
  const row=Math.floor(i/perRow), inRow=Math.min(perRow,cats.length-row*perRow);
  const x=Math.round(w/2+(i%perRow-inRow/2)*slot+(slot-48*scale)/2), y=mobile?[-14,130][row]:12;
  const clock=(pose:string)=>`class="${pose}" style="animation-duration:${seconds}s;animation-delay:${delay}s"`;
  if(i%perRow===0)body+=rect(24,y+52*scale,w-48,3,edge);
  body+=`<g transform="translate(${x} ${y}) scale(${scale})" shape-rendering="crispEdges">`
   +Object.keys(poses).map(pose=>`<g ${clock(pose)}>${sprite(name+'-'+pose,/\d$/.test(pose)?name+'-front':undefined)}</g>`).join('')
   // Mitarashi's halo floats, and comes down when the cat lies down.
   +(name==='06-mitarashi'?`<g ${clock('halo')}><g class="float">${sprite(name+'-halo')}</g></g>`:'')+'</g>';
 });
 const cycle=30, size=mobile?21:22, pct=(t:number)=>(t/cycle*100).toFixed(2);
 let style='';
 const typed=Array.from(message+'█').map((c,i)=>{
  const id='bye'+i;
  // The cursor (last character) blinks once a second; fill-opacity because tspans may ignore opacity.
  const blinks=c==='█'?Array.from({length:25},(_,k)=>`${pct(4+k)}%{fill-opacity:0}${pct(4.5+k)}%{fill-opacity:1}`).join(''):'';
  style+=`@keyframes ${id}{0%{fill-opacity:0}${pct(1+i*.09)}%{fill-opacity:1}${blinks}98%,100%{fill-opacity:0}}`;
  return `<tspan class="typed" style="animation-name:${id}">${esc(c)}</tspan>`;
 }).join('');
 body+=`<text x="${w/2+size*.3}" y="${h-24}" text-anchor="middle" font-family="${mono}" font-size="${size}" font-weight="600" fill="${pale}" xml:space="preserve">${typed}</text>`;
 const names=Object.keys(poses), all=names.map(n=>'.'+n).join(',');
 const css=`<style>${all},.halo{animation-timing-function:step-end;animation-iteration-count:infinite}${all}{opacity:0}.back{opacity:1}.halo{animation-name:halo}`
  +names.map(n=>`.${n}{animation-name:${n}}${poseFrames(n)}`).join('')+`@keyframes halo{0%{transform:translateY(0)}${poses.relax[0][0]}%{transform:translateY(7px)}${poses.relax[0][1]}%{transform:translateY(0)}}`
  +`.float{animation:float 4s ease-in-out infinite}@keyframes float{50%{transform:translateY(-1px)}}.typed{animation:${cycle}s step-end infinite}`
  +`@media(prefers-reduced-motion:reduce){${all},.halo,.float,.typed{animation:none!important}}${style}</style>`;
 return svg(w,h,'Seven cats sitting together, one of them wearing a halo. '+message,css+body);
}
