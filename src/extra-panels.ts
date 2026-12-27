// Original animated About me panel. No image APIs, JavaScript in SVG, or external dependencies.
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
