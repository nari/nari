import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const cfg=JSON.parse(readFileSync(resolve(root,'profile.json'),'utf8'));
const out=resolve(root,'assets');
mkdirSync(out,{recursive:true});
const esc=(s:string)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
const bg='#0c1d2c', panel='#102638', edge='#22485d', cyan='#78d5dc', pale='#d5e0de', muted='#85a6b7', dim='#315769';
const rect=(x:number,y:number,w:number,h:number,fill:string)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const txt=(x:number,y:number,v:string,size:number,fill:string,weight=400,mono=false)=>`<text x="${x}" y="${y}" font-family="${mono?'monospace':'system-ui, sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(v)}</text>`;
function svg(h:number,title:string,body:string,w=1200){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${rect(0,0,w,h,bg)}${rect(0,0,w,3,edge)}${rect(0,h-3,w,3,edge)}${body}</svg>\n`;
}
function save(name:string,s:string){writeFileSync(resolve(out,name),s)}
let header=rect(48,40,3,24,cyan)+txt(64,59,'HELLO, I’M',22,muted,600,true);
header+=txt(48,128,cfg.handle,62,pale,700)+txt(51,171,cfg.name,24,cyan,500,true)+txt(51,224,cfg.headline,28,muted);
header+=rect(934,45,216,178,panel)+rect(934,45,216,3,edge)+rect(958,72,10,10,cyan)+txt(978,83,'MIDNIGHT',17,muted,400,true);
header+=txt(959,127,'>_ ',54,cyan,500,true)+rect(960,153,98,6,dim)+rect(960,170,140,6,dim)+rect(960,187,65,6,dim);
header+=`<rect x="1043" y="107" width="17" height="6" fill="${cyan}"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.2s" repeatCount="indefinite"/></rect>`;
save('header.svg',svg(264,cfg.name+' (@'+cfg.handle+')',header));
// Mobile panels use a 480px canvas shown about 320px wide on a phone, so 1.5 units = 1px.
// Sizes follow GitHub's own mobile type scale: name 24px, heading 16px, body 14px, label 12px.
const MW=480, MX=24, F={name:36,heading:24,body:21,label:18};
const cursor=(x:number,y:number)=>`<rect x="${x}" y="${y}" width="14" height="5" fill="${cyan}"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.49;0.5;0.99;1" dur="1.2s" repeatCount="indefinite"/></rect>`;
let headerM=rect(MX,36,4,20,cyan)+txt(38,52,'HELLO, I’M',F.label,muted,600,true)+txt(MX,100,cfg.handle,F.name,pale,700)+txt(MX,134,cfg.name,F.body,cyan,500,true)+txt(MX,172,cfg.headline,F.body,muted);
headerM+=rect(322,36,134,100,panel)+rect(322,36,134,3,edge)+rect(336,54,9,9,cyan)+txt(352,64,'MIDNIGHT',16,muted,400,true)+txt(336,104,'>_',38,cyan,500,true)+cursor(392,92)+rect(336,118,90,5,dim);
save('header-mobile.svg',svg(198,cfg.name+' (@'+cfg.handle+')',headerM,MW));
let about=rect(48,40,4,24,cyan)+txt(64,60,'ABOUT ME',22,cyan,600,true)+txt(48,115,cfg.role,36,pale,650);
cfg.about.forEach((s:string,i:number)=>about+=txt(49,161+i*36,s,25,muted));
save('about.svg',svg(Math.max(228,190+cfg.about.length*36),'About me',about));
function wrap(s:string,max:number){
 const lines=[''];
 for(const word of s.split(' ')){const last=lines.at(-1)!;if(last&&(last+' '+word).length>max)lines.push(word);else lines[lines.length-1]=last?last+' '+word:word}
 return lines;
}
let aboutM=rect(MX,36,4,20,cyan)+txt(38,52,'ABOUT ME',F.label,cyan,600,true), ay=94;
for(const line of cfg.role.split(' · ')){aboutM+=txt(MX,ay,line,F.heading,pale,650);ay+=32}
for(const paragraph of cfg.about){ay+=10;for(const line of wrap(paragraph,40)){aboutM+=txt(MX,ay,line,F.body,muted);ay+=30}}
save('about-mobile.svg',svg(ay+4,'About me',aboutM,MW));
type Badge={name:string,color:string,logo?:string};
type Category={title:string,items:Badge[]};
// The tech stack uses Shields.io badges instead of an SVG panel, so it wraps naturally on any screen.
const badge=(b:Badge)=>{
 const label=encodeURIComponent(b.name.replace(/-/g,'--').replace(/_/g,'__').replace(/ /g,'_'));
 return `<img src="${esc(`https://img.shields.io/badge/${label}-${b.color}?style=flat-square${b.logo?`&logo=${b.logo}&logoColor=white`:''}`)}" alt="${esc(b.name)}">`;
};
const stack=cfg.stack.length?'\n\n<h2>Tech Stack</h2>\n\n'+cfg.stack.map((c:Category)=>`<p><strong>${esc(c.title)}</strong><br>\n${c.items.map(badge).join('\n')}</p>`).join('\n\n'):'';
const parts:Array<{file:string,alt:string,url?:string}>=[
 {file:'header.svg',alt:cfg.name+' (@'+cfg.handle+') — '+cfg.headline},
 {file:'cat.svg',alt:'An animated rainy night with a sleeping gray-and-white cat'},
 {file:'about.svg',alt:cfg.role+' — '+cfg.about.join(' ')}
];
const activity=JSON.parse(readFileSync(resolve(root,'data/activity-summary.json'),'utf8'));
parts.splice(2,0,{file:'activity.svg',alt:`Contribution City: ${activity.sum} contributions across ${activity.days} days (${activity.start} to ${activity.end}); ${activity.active} active days; peak day ${activity.peak}. Weekly totals are building heights; daily counts are calendar colors.`});
// A small pixel-paw trail closes the profile. Paw stamps appear in sequence and fade.
function makeFooter(w:number,h:number){
 const count=w===480?8:17, scale=w===480?1.25:1.5, spacing=(w-64)/(count-1);
 const prints=Array.from({length:count},(_,i)=>{
   const x=32+i*spacing,y=h/2+(i%2?8:-8), delay=(i*.48).toFixed(2);
   return `<g transform="translate(${x} ${y}) rotate(90) scale(${scale})"><g class="paw" style="animation-delay:${delay}s"><path d="M-4 -2 H4 V0 H6 V5 H4 V7 H-4 V5 H-6 V0 H-4 Z" fill="${cyan}"/><rect x="-7" y="-7" width="3" height="4" rx="1" fill="${cyan}"/><rect x="-3" y="-10" width="3" height="5" rx="1" fill="${cyan}"/><rect x="1" y="-10" width="3" height="5" rx="1" fill="${cyan}"/><rect x="5" y="-7" width="3" height="4" rx="1" fill="${cyan}"/></g></g>`;
 }).join('');
 const cycle=(count*.48+3).toFixed(2);
 const css=`<style>.paw{opacity:.32;animation:paw-step ${cycle}s linear infinite;animation-fill-mode:backwards}@keyframes paw-step{0%{opacity:0}2%{opacity:.9}22%{opacity:.65}53%{opacity:0}100%{opacity:0}}@media(prefers-reduced-motion:reduce){.paw{animation:none;opacity:.45}}</style>`;
 return svg(h,'A quiet trail of animated cat pawprints',css+prints,w);
}
save('footer.svg',makeFooter(1200,85));save('footer-mobile.svg',makeFooter(480,78));
const md=parts.map(p=>{const img=`<picture><source media="(max-width: 600px)" srcset="./assets/${p.file.replace('.svg','-mobile.svg')}"><img src="./assets/${p.file}" width="100%" alt="${esc(p.alt)}"></picture>`;return p.url?`<a href="${esc(p.url)}">${img}</a>`:img}).join('\n\n');
writeFileSync(resolve(root,'README.md'),md+stack+'\n\n<picture><source media="(max-width: 600px)" srcset="./assets/footer-mobile.svg"><img src="./assets/footer.svg" width="100%" alt="Animated cat pawprints"></picture>\n');
console.log(parts.map(p=>p.file).join(', '));
