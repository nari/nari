import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const files=['header','cat','activity','about','footer'].flatMap(f=>[f+'.svg',f+'-mobile.svg']);
const themes=['morning','evening','night'] as const;
type Theme=typeof themes[number];
function jstTheme(date=new Date()):Theme{
 const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',hourCycle:'h23'}).format(date));
 return h>=6&&h<16?'morning':h>=16&&h<19?'evening':'night';
}
const requested=process.argv.find(x=>x.startsWith('--theme='))?.split('=')[1];
if(requested&&!themes.includes(requested as Theme))throw Error('Unknown theme');
const current=(requested as Theme|undefined)??jstTheme();
const base={
 morning:{'#0c1d2c':'#173746','#102638':'#23495a','#22485d':'#386b79','#78d5dc':'#a2e3dc','#d5e0de':'#edf4e9','#85a6b7':'#b7ced2','#315769':'#578795','#0d1117':'#172c36'},
 evening:{'#0c1d2c':'#302535','#102638':'#453145','#22485d':'#664750','#78d5dc':'#efba91','#d5e0de':'#f1e0d6','#85a6b7':'#cfabae','#315769':'#82515d','#0d1117':'#271e2e'}
};
const cat={
 morning:{'#07121e':'#2d4859','#0d2030':'#496a79','#102638':'#65818a','#132e42':'#799499','#102a3b':'#537783','#081824':'#344e5c','#091723':'#314b5a','#102636':'#46616b','#07111c':'#263f50','#091724':'#304b5d','#1b4255':'#5c8997','#071421':'#425f71','#0b263d':'#91c5d2','#0b2033':'#76a5c0','#102b43':'#90bdcf','#16364b':'#bbd8d5','#194254':'#d0e1d7','#1a3d52':'#83a9b8','#24485a':'#97b7c2','#173247':'#658c9f','#112c41':'#587f94','#122a40':'#5d8295','#153146':'#6491a4','#0e293c':'#5b8296','#142e44':'#678c9e','#122b3f':'#58788b','#132e40':'#638599','#0a1f30':'#436678','#0b2233':'#486d80','#0a2030':'#416476','#0a2132':'#496c7d','#2c4f60':'#a0c0c4','#30546a':'#a8c8c9','#376a7e':'#8ab7c1','#254c60':'#7096ab','#80c6c5':'#e0f1dc','#67e4e0':'#c9efde','#b0f5e9':'#e7f1dc','#47bdd6':'#b3d5df','#78dce4':'#d9e8e0','#1b3d51':'#557f8a','#426a79':'#a2b5b4','#163043':'#3a626f','#28495b':'#6d939b','#091a28':'#3b5a67','#193b4e':'#7598a2','#31586a':'#adc2c2','#0a1e2e':'#3b6475','#29495a':'#7597a3','#142b3d':'#395f74','#79aebb':'#c5e0db','#d5e0de':'#f1eee3','#a4b9c2':'#c9d5d3','#697a85':'#7e8a91','#455565':'#5b6b78','#8b9da4':'#a3b0b7','#b58b94':'#cb9b9d'},
 evening:{'#07121e':'#1e202d','#0d2030':'#352b39','#102638':'#483543','#132e42':'#614653','#102a3b':'#493447','#081824':'#241f2b','#091723':'#28232e','#102636':'#3b2e39','#07111c':'#1d1d2a','#091724':'#30232e','#1b4255':'#795061','#071421':'#37283b','#0b263d':'#b87879','#0b2033':'#67496b','#102b43':'#95627b','#16364b':'#cf8a87','#194254':'#e8ad86','#1a3d52':'#7a596d','#24485a':'#a7767f','#173247':'#62455c','#112c41':'#553f58','#122a40':'#684a5e','#153146':'#67465a','#0e293c':'#513b51','#142e44':'#69465c','#122b3f':'#563c50','#132e40':'#684556','#0a1f30':'#3c3045','#0b2233':'#493347','#0a2030':'#403044','#0a2132':'#4b3046','#2c4f60':'#a97880','#30546a':'#a47a86','#376a7e':'#ac7882','#254c60':'#805a70','#80c6c5':'#f7ca96','#67e4e0':'#ffcc9a','#b0f5e9':'#ffe0b2','#47bdd6':'#f6a88c','#78dce4':'#ffd5a2','#1b3d51':'#6b4656','#426a79':'#b17d78','#163043':'#4c3445','#28495b':'#8b5e64','#091a28':'#33272f','#193b4e':'#825867','#31586a':'#c18a80','#0a1e2e':'#493345','#29495a':'#775264','#142b3d':'#453349','#79aebb':'#d3a08e','#d5e0de':'#f6dec9','#a4b9c2':'#c9b1ae','#697a85':'#85717b','#455565':'#5e515f','#8b9da4':'#a48b8c','#b58b94':'#d59a9c'}
};
const city={
 morning:{...base.morning,'#0b2235':'#b5d5d4','#0a1a2c':'#78aec4','#0d283c':'#9fcbd1','#123249':'#769ca8','#183d53':'#426f87','#326579':'#88b6c0','#6bc1cd':'#bce5d8','#172f43':'#315161','#24516a':'#42798a','#2e8194':'#65a6af','#51bac5':'#8bd4d1','#a2e8e5':'#e3f3d7','#4b8c9c':'#9bc3bc','#0a1828':'#315461'},
 evening:{...base.evening,'#0b2235':'#d39388','#0a1a2c':'#694968','#0d283c':'#a76a7b','#123249':'#785367','#183d53':'#603f53','#326579':'#a87578','#6bc1cd':'#e8b38e','#172f43':'#493644','#24516a':'#795469','#2e8194':'#b77882','#51bac5':'#eba98b','#a2e8e5':'#ffe2ad','#4b8c9c':'#d59e83','#0a1828':'#493345'}
};
const orb=(x:number,y:number,size:number,fill:string)=>`<g id="sky-orb"><rect x="${x+size*.25}" y="${y}" width="${size*.5}" height="${size}" fill="${fill}"/><rect x="${x}" y="${y+size*.25}" width="${size}" height="${size*.5}" fill="${fill}"/><rect x="${x+size*.125}" y="${y+size*.125}" width="${size*.75}" height="${size*.75}" fill="${fill}"/></g>`;
// Drowsy half-open eyes, drawn over the closed ones. Hiding them for a moment makes a blink.
const eye=(x:number)=>`<rect x="${x}" y="62" width="3" height="1" fill="#273b49"/><rect x="${x}" y="63" width="3" height="1" fill="#e0b050"/><rect x="${x}" y="64" width="3" height="1" fill="#bd8a3a"/><rect x="${x+1}" y="63" width="1" height="2" fill="#273b49"/>`;
const awake=`<style>.awake{animation:cat-blink 8s step-end infinite}@keyframes cat-blink{0%{opacity:1}55%{opacity:0}60%{opacity:1}91%{opacity:0}94%{opacity:1}}@media(prefers-reduced-motion:reduce){.awake{animation:none}}</style><g class="awake">${eye(137)}${eye(147)}</g>`;
function convert(svg:string,name:string,theme:Theme){
 const mobile=name.endsWith('-mobile.svg'), file=name.replace('-mobile','');
 if(theme==='night')return svg;
 const palette=file==='cat.svg'?cat[theme]:file==='activity.svg'?city[theme]:base[theme];
 let out=svg.replace(/#[0-9a-f]{6}\b/gi,m=>(palette as Record<string,string>)[m.toLowerCase()]??m);
 if(file==='cat.svg'||file==='activity.svg'){
   out=out.replace(/<g class="sky-stars">[\s\S]*?<\/g>/,'');
   const sun=file==='cat.svg'?(theme==='morning'?orb(190,12,12,'#f2e9bd'):orb(116,25,16,'#ffce98')):mobile?(theme==='morning'?orb(48,162,32,'#f6edbd'):orb(110,200,48,'#ffd49a')):(theme==='morning'?orb(1030,173,32,'#f6edbd'):orb(730,230,48,'#ffd49a'));
   out=out.replace(/<g id="sky-orb"(?: [^>]+)?>[\s\S]*?<\/g>/,sun);
   // It only rains at night.
   if(file==='cat.svg')out=out.replace(/<rect [^>]*class="rain"[^>]*\/>\n?/g,'').replace('A sleeping long-haired gray-and-white cat beside a laptop, overlooking a cyan-lit city in the rain.',`A sleeping long-haired gray-and-white cat beside a laptop, overlooking the city in the ${theme}.`);
 }
 if(file==='cat.svg'&&theme==='morning')out=out.replace('Sleeping Cat','Drowsy Cat').replace('A sleeping long-haired','A drowsy long-haired').replace('</svg>',awake+'\n</svg>');
 if(file==='header.svg')out=out.replace('MIDNIGHT',theme==='morning'?'MORNING':'EVENING');
 return out;
}
for(const theme of themes){
 const dir=resolve(root,'assets/themes',theme);mkdirSync(dir,{recursive:true});
 for(const file of files){const s=convert(readFileSync(resolve(root,'assets',file),'utf8'),file,theme);writeFileSync(resolve(dir,file),s)}
}
const readme=readFileSync(resolve(root,'README.md'),'utf8').replace(/\.\/assets\/(?:themes\/(?:morning|evening|night)\/)?([\w-]+\.svg)/g,'./assets/themes/'+current+'/$1').replace(/An animated (?:rainy )?(?:night|city) with a (?:sleeping|drowsy)/,`An animated ${current==='night'?'rainy ':''}city with a ${current==='morning'?'drowsy':'sleeping'}`);
writeFileSync(resolve(root,'README.md'),readme);
// The preview shows exactly what README.md shows.
const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Midnight profile</title><style>body{margin:0;padding:24px 16px;background:#0d1117;color:#f0f6fc;font:16px/1.5 system-ui}main{width:min(860px,100%);margin:auto;display:grid;gap:8px}img[width]{width:100%;display:block}h2{margin:16px 0 0;padding-bottom:6px;border-bottom:1px solid #3d444d}p{margin:0 0 8px}</style><main>${readme}</main></html>`;
writeFileSync(resolve(root,'preview.html'),html);
console.log('Generated 3 themes; current JST theme:',current);
