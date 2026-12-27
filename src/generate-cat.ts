import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

// An original, deterministic pixel-art scene. One logical unit = one art pixel.
const W = 240, H = 96;
const shapes: string[] = [];
const add = (s: string) => shapes.push(s);
const r = (x:number, y:number, w:number, h:number, fill:string, attrs='') => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`);
const p = (d:string, fill:string, attrs='') => add(`<path d="${d}" fill="${fill}" ${attrs}/>`);
const group = (attrs:string, fn:()=>void) => { add(`<g ${attrs}>`); fn(); add('</g>'); };
let seed = 20261227;
function rand() { seed = (Math.imul(1664525,seed)+1013904223) >>> 0; return seed / 4294967296; }
const pal = { dark:'#07121e', wall:'#0c1d2c', blue:'#12344a', muted:'#286175', cyan:'#54c9d5', light:'#a0f1e9' };

// Room architecture: blue-black walls, baseboards, an inset picture window.
r(0,0,W,H,pal.dark);
r(0,0,W,76,'#102638'); r(0,1,W,2,'#132e42');
r(0,3,68,70,'#0d2030'); r(1,3,2,70,'#102a3b');
r(0,73,W,3,'#081824'); r(0,76,W,20,'#091723');
for(let x=0;x<W;x+=24) r(x,84,1,12,'#102636');
r(0,94,W,2,'#07111c');
// Shadow cast by the broad window and cool reflected light on wall.
r(66,5,161,66,'#091724'); r(69,3,157,67,'#1b4255');
r(72,6,151,60,'#071421');
add('<defs><clipPath id="glass"><rect x="74" y="8" width="147" height="56"/></clipPath></defs>');
// Three depth layers of quiet urban skyline.
group('clip-path="url(#glass)"',()=>{
  r(74,8,147,56,'#0b263d'); r(74,8,147,9,'#0b2033');r(74,17,147,11,'#102b43');r(74,28,147,17,'#16364b');
  r(74,44,147,20,'#194254');
  add('<g id="sky-orb"></g>');
  group('class="sky-stars"',()=>{for(let i=0;i<22;i++){ const x=75+Math.floor(rand()*144), y=9+Math.floor(rand()*16); r(x,y,1,1,'#386276', 'opacity=".65"'); }});
  for(let x=73;x<225;){ const w=5+Math.floor(rand()*10), h=12+Math.floor(rand()*21);r(x,64-h,w,h,'#1a3d52');r(x+1,64-h-1,w-2,1,'#24485a');x+=w+2; }
  function building(x:number,y:number,w:number,h:number,color:string,edge:string,step=4){
    r(x,y,w,h,color);r(x,y,1,h,edge);r(x,y,w,1,edge);r(x+2,y-2,w-4,2,color);
    for(let yy=y+4;yy<y+h-1;yy+=4) for(let xx=x+3;xx<x+w-2;xx+=step){
      const roll=rand(); if(roll<.66) r(xx,yy,2,1,roll<.13?'#80c6c5':roll<.38?'#376a7e':'#254c60',roll<.11?`class="twinkle" style="animation-delay:-${(rand()*8).toFixed(2)}s"`:'');
    }
  }
  building(76,35,17,29,'#173247','#2c4f60'); building(95,25,15,39,'#112c41','#30546a');
  r(102,17,1,8,'#3e677b');r(102,16,1,1,'#70dae0','class="beacon"');
  building(112,43,12,21,'#122a40','#254c61'); building(126,31,21,33,'#153146','#31586b');
  building(149,40,16,24,'#0e293c','#2b5268'); building(168,21,17,43,'#142e44','#386578');
  r(174,14,2,7,'#2c5c71');r(174,13,2,1,'#5ad5db','class="beacon"');
  building(187,34,13,30,'#122b3f','#315b70'); building(203,28,20,36,'#132e40','#376274');
  // Foreground rooftops and two abstract neon signs, without lettering.
  building(73,51,21,13,'#0a1f30','#1d4257');building(117,50,17,14,'#0b2233','#1d4054');building(153,54,15,10,'#0a2030','#1e4154');building(193,47,25,17,'#0a2132','#244d60');
  group('class="neon"',()=>{r(94,35,2,17,'#1c6a80');r(94,36,1,15,'#67e4e0');r(95,37,1,3,'#b0f5e9');r(95,43,1,4,'#b0f5e9');});
  group('class="neon2"',()=>{r(193,45,15,3,'#1a5b72');r(194,45,13,1,'#47bdd6');r(196,46,8,1,'#78dce4');});
  r(137,33,7,1,'#60b5c8');r(206,31,10,1,'#559fb6');
  // Rain: self-contained CSS motion; random positions and phases are reproducible.
  for(let i=0;i<48;i++){
    const x=72+Math.floor(rand()*153), y=-20+Math.floor(rand()*83), len=2+Math.floor(rand()*4);
    r(x,y,1,len,i%5===0?'#8be0e3':'#5aa1ba',`class="rain" style="animation-duration:${(.8+rand()*.65).toFixed(2)}s;animation-delay:-${(rand()*1.5).toFixed(2)}s;opacity:${(.15+rand()*.25).toFixed(2)}"`);
  }
  // Window reflection, kept restrained so the skyline remains legible.
  p('M77 8 H83 V12 H82 V18 H80 V24 H78 V30 H76 V26 H77 Z','#83c1d5','opacity=".10"');
  p('M211 9 H215 V17 H213 V25 H211 V33 H209 V26 H210 Z','#83c1d5','opacity=".10"');
});
// Mullions and sill foreground.
r(71,6,153,2,'#326177');r(72,8,2,56,'#1b4255');r(221,8,3,56,'#102c3c');
r(146,8,3,56,'#173c50');r(146,8,1,56,'#36677b');r(149,8,1,56,'#0b2534');
r(71,64,153,3,'#193b4e');r(68,67,159,2,'#31586a');r(68,69,159,2,'#0a1e2e');
// Left wall details: framed tiny lunar print, low shelf, books, plant.
r(13,12,21,28,'#081724');r(14,12,19,26,'#29495a');r(16,14,15,22,'#142b3d');
r(20,18,6,1,'#79aebb');r(19,19,7,5,'#79aebb');r(20,24,5,1,'#79aebb');r(23,18,4,3,'#142b3d');r(25,20,2,3,'#142b3d');
p('M16 32 L21 26 H23 L27 30 L31 25 V36 H16Z','#244a60');
r(8,55,43,2,'#315366');r(8,57,43,2,'#0a1825');
[[11,45,4,10,'#31596b'],[16,43,5,12,'#24475b'],[22,47,3,8,'#436e7d'],[26,44,6,11,'#1a394d']].forEach(([x,y,w,h,c])=>r(x as number,y as number,w as number,h as number,c as string));
r(12,47,2,1,'#66919a');r(17,46,3,1,'#548796');r(27,46,4,1,'#3d6477');
r(41,49,7,6,'#274d60');r(40,49,9,2,'#416877');r(44,41,1,8,'#487e83');
p('M44 46 H40 V43 H37 V40 H41 V41 H44Z','#34696e');p('M45 46 V41 H47 V38 H51 V41 H49 V44Z','#48858b');p('M44 43 H42 V38 H43 V35 H45 V40Z','#39777e');
// Work desk, solid silhouette with a cool cyan edge catching window light.
r(52,72,176,4,'#1b3d51');r(52,72,176,1,'#426a79');r(52,76,176,2,'#091a28');
r(60,78,4,16,'#163043');r(61,79,1,15,'#28495b');r(216,78,4,16,'#163043');r(217,79,1,15,'#28495b');
r(66,79,148,2,'#0b1c29');
// Laptop, screen angled slightly, no fake text: tiny code-line blocks.
p('M78 44 H119 V46 H120 V68 H77 V46 H78Z','#071621');r(79,45,39,22,'#456c7c');r(80,46,37,20,'#091e2c');r(81,47,35,18,'#123248');
r(81,47,35,2,'#1e4c62');r(83,48,1,1,'#76c2c7');r(85,48,1,1,'#407a8d');r(87,48,1,1,'#407a8d');
r(83,51,3,1,'#437788');r(87,51,12,1,'#69c4ce');r(85,53,8,1,'#4a9aa7');r(94,53,12,1,'#82b6b9');r(85,55,4,1,'#73cace');r(90,55,8,1,'#438ca6');r(99,55,11,1,'#5ca5b3');r(83,57,15,1,'#477f9c');r(86,59,12,1,'#70b7c2');r(99,59,5,1,'#346878');r(85,61,2,1,'#9be6e1');r(88,61,1,2,'#a7f2ed','class="cursor"');
r(98,45,1,1,'#abc4c7');p('M77 67 H120 L126 70 V71 H71 V70Z','#355c70');p('M79 68 H118 L122 70 H75Z','#19384a');r(91,70,14,1,'#597b87');r(72,71,53,1,'#0a1925');
// Soft pool of screen light on desktop / behind cat.
r(126,71,53,1,'#4a7a87','opacity=".35"');
// The user's long-haired gray-and-white cat, in a curled sleeping pose.
// Slate gray fur, a white blaze and ruff, tufted ears, white paws, pink nose.
const fur = {edge:'#243b4b', shadow:'#455565', mid:'#697a85', tip:'#8b9da4', whiteShade:'#a4b9c2', white:'#d5e0de', pink:'#b58b94'};
r(134,70,50,2,'#102a3a');
// The body moves one pixel up during the inhale. Overlapping shapes keep it connected.
group('class="breath"',()=>{
  p('M146 61 H148 V58 H151 V56 H155 V54 H164 V55 H169 V56 H173 V58 H176 V61 H179 V64 H181 V68 H179 V71 H148 V70 H143 V66 H145Z',fur.edge);
  p('M148 61 H151 V58 H155 V56 H164 V57 H169 V58 H173 V60 H176 V63 H178 V66 H176 V68 H173 V70 H151 V68 H146 V65Z',fur.shadow);
  p('M151 60 H154 V58 H158 V57 H165 V58 H169 V60 H172 V61 H173 V64 H169 V63 H166 V61 H162 V60 H156 V62 H153 V64 H150Z',fur.mid);
  p('M156 57 H164 V58 H168 V60 H165 V59 H158 V60 H154 V59 H156Z',fur.tip);
  p('M164 62 H168 V64 H170 V66 H168 V67 H164 V65 H161 V64 H164Z','#586b78');
  // A spot of the white underside peeks out below the gray flank.
  p('M152 65 H156 V66 H160 V67 H166 V69 H164 V70 H153 V69 H150 V68 H152Z',fur.whiteShade);
});
// Two hand-drawn tail poses, switched with discrete keyframes.
group('class="tail-rest"',()=>{
  p('M176 61 H180 V62 H182 V65 H183 V67 H182 V70 H179 V71 H163 V70 H160 V69 H161 V67 H164 V68 H173 V67 H176 V65 H175 V63 H176Z',fur.edge);
  p('M177 62 H180 V64 H181 V68 H179 V69 H176 V70 H164 V69 H168 V68 H175 V67 H178 V65 H177Z',fur.shadow);
  p('M179 63 H180 V66 H179 V68 H176 V69 H172 V68 H176 V66 H178Z',fur.mid);
});
group('class="tail-flick"',()=>{
  p('M176 61 H179 V62 H181 V64 H183 V63 H185 V65 H184 V68 H182 V70 H178 V71 H163 V70 H160 V69 H161 V67 H164 V68 H173 V67 H176 V65 H175 V63 H176Z',fur.edge);
  p('M177 62 H179 V64 H181 V66 H183 V65 H184 V66 H182 V69 H178 V70 H164 V69 H168 V68 H175 V67 H178 V65 H177Z',fur.shadow);
  p('M180 65 H182 V66 H183 V65 H184 V66 H181 V68 H177 V69 H172 V68 H176 V66 H178Z',fur.mid);
});
// Resting face, with pointed ears and a broad white chest ruff.
p('M132 61 H134 V57 H135 V53 H136 V54 H138 V56 H140 V58 H146 V56 H148 V54 H150 V52 H151 V55 H152 V59 H154 V61 H156 V64 H157 V66 H155 V68 H153 V70 H150 V71 H136 V70 H133 V68 H131 V65 H132Z',fur.edge);
// Soft silver-grey cheek fur, with the fluffy outline rising around the ears.
p('M134 60 H136 V56 H137 V57 H139 V59 H146 V58 H148 V56 H150 V55 H151 V60 H153 V62 H154 V65 H153 V67 H150 V69 H137 V68 H134 V66 H133 V64 H134Z',fur.mid);
p('M136 56 H137 V58 H139 V60 H137 V59 H136Z','#b09498');
p('M149 56 H150 V60 H148 V59 H149Z','#b09498');
p('M134 61 H136 V60 H139 V62 H136 V64 H134Z',fur.tip);
p('M150 61 H152 V63 H154 V65 H151 V64 H149 V62Z',fur.shadow);
// White blaze widens down the nose, then joins the white muzzle and chest.
p('M142 59 H145 V60 H144 V62 H145 V64 H147 V65 H150 V67 H152 V68 H150 V70 H148 V71 H139 V70 H136 V69 H135 V67 H137 V65 H140 V64 H141 V62 H142Z',fur.whiteShade);
p('M142 60 H144 V63 H145 V64 H146 V65 H149 V67 H147 V68 H139 V67 H137 V66 H140 V65 H141 V63 H142Z',fur.white);
p('M140 69 H143 V70 H146 V69 H149 V70 H146 V71 H140Z','#c5d5d7');
// Both eyes closed; a small dusty-pink nose and a tiny mouth.
r(137,63,1,1,'#273b49');r(138,64,2,1,'#273b49');
r(147,64,2,1,'#273b49');r(149,63,1,1,'#273b49');
r(142,65,2,1,fur.pink);r(143,66,1,1,'#8e6876');r(142,67,2,1,'#657781');
// Small white paws tucked under the chin.
p('M131 69 H134 V68 H137 V69 H140 V71 H131Z',fur.whiteShade);r(132,69,5,1,fur.white);
p('M146 70 H150 V69 H154 V70 H156 V71 H146Z',fur.whiteShade);r(148,70,5,1,fur.white);
// Right edge: small mug, and a book with a cool reflective edge.
r(197,63,9,8,'#274d60');r(197,63,9,1,'#77a9b3');r(198,64,7,1,'#142b3a');r(198,65,2,5,'#436c7a');p('M206 65 H209 V66 H210 V69 H206 V68 H208 V66 H206Z','#477482');
r(196,71,12,1,'#0b1a27');
group('class="steam"',()=>{p('M201 60 H202 V58 H203 V55 H204 V57 H203 V59 H202 V61 H201Z','#80c4cf','opacity=".32"');});
r(184,69,10,3,'#2c5266');r(185,70,8,1,'#7395a0');
// A tiny idle power light below the table and reflected floor pixels.
r(64,84,2,2,'#0d2636');r(64,84,1,1,'#3ca6b7','class="beacon"');
r(86,93,31,1,'#102d3e');r(142,94,32,1,'#123040');r(190,91,14,1,'#102b3c');

const css = `
.rain { animation: rain 1.1s steps(24,end) infinite; }
@keyframes rain { from { transform:translate(0,-28px) } to { transform:translate(-7px,45px) } }
.neon { animation: neon 7s steps(1,end) infinite; }
.neon2 { animation: neon 9s steps(1,end) -3s infinite; }
@keyframes neon { 0%, 47%, 52%, 100% { opacity:1 } 48%, 50% { opacity:.55 } 49%, 51% { opacity:.85 } }
.twinkle { animation: twinkle 11s steps(1,end) infinite; }
@keyframes twinkle { 0%, 68%, 100% { opacity:1 } 69%, 84% { opacity:.35 } }
.beacon { animation: beacon 3s steps(1,end) infinite; }
@keyframes beacon { 0%, 100% { opacity:1 } 50% { opacity:.35 } }
.cursor { animation: cursor 1.2s steps(1,end) infinite; }
@keyframes cursor { 0%, 100% { opacity:1 } 50% { opacity:0 } }
.breath { animation: breath 5s steps(1,end) infinite; }
@keyframes breath { 0%, 100% { transform:translateY(0) } 42%, 64% { transform:translateY(-1px) } }
.tail-rest { animation: tailRest 12s steps(1,end) infinite; }
.tail-flick { opacity:0; animation: tailFlick 12s steps(1,end) infinite; }
@keyframes tailRest { 0%, 83%, 87%, 91%, 100% { opacity:1 } 84%, 89% { opacity:0 } }
@keyframes tailFlick { 0%, 83%, 87%, 91%, 100% { opacity:0 } 84%, 89% { opacity:1 } }
.steam { animation: steam 3.6s steps(5,end) infinite; }
@keyframes steam { 0% { transform:translateY(0);opacity:0 } 25% { opacity:.8 } 100% { transform:translateY(-5px);opacity:0 } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="480" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img" aria-labelledby="title desc">\n<title id="title">Sleeping Cat</title><desc id="desc">A sleeping long-haired gray-and-white cat beside a laptop, overlooking a cyan-lit city in the rain.</desc>\n<style>${css}</style>\n${shapes.join('\n')}\n</svg>\n`;
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../assets');
mkdirSync(out,{recursive:true});
writeFileSync(resolve(out,'cat.svg'),svg);
// Phones get the same scene cropped to the laptop, cat and window.
writeFileSync(resolve(out,'cat-mobile.svg'),svg.replace(`width="1200" height="480" viewBox="0 0 ${W} ${H}"`,`width="480" height="320" viewBox="68 0 144 ${H}"`));
// The standalone preview embeds the same SVG as an image, just like a GitHub README.
const preview = `<!doctype html>
<html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Midnight Cat — Animated SVG</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1117;color:#a5b4c4;font:14px system-ui}main{width:min(1200px,100%);text-align:center}img{display:block;width:100%;height:auto}p{margin:18px}</style>
<main><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" alt="雨の夜、ノートPCのそばで眠るグレーと白の長毛猫"><p>Midnight Cat · Animated SVG · 12秒ほど眺めると、しっぽが小さく動きます。</p></main></html>`;
writeFileSync(resolve(out,'../cat-preview.html'),preview);
console.log(`Generated ${svg.length} bytes of SVG.`);
