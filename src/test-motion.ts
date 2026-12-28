import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../data/contributions.json',import.meta.url),'utf8'));
const summary=JSON.parse(readFileSync(new URL('../data/activity-summary.json',import.meta.url),'utf8'));
assert.equal(summary.sum,data.counts.reduce((a:number,b:number)=>a+b,0));
const weeks=Math.ceil((data.counts.length+new Date(data.start+'T00:00:00Z').getUTCDay())/7);
for(const theme of ['morning','evening','night'])for(const suffix of ['','-mobile']){
 const file=(name:string)=>readFileSync(new URL('../assets/themes/'+theme+'/'+name+suffix+'.svg',import.meta.url),'utf8');
 const activity=file('activity'),about=file('about');
 assert.equal((file('cat').match(/class="rain"/g)||[]).length>0,theme==='night');
 assert.equal(file('cat').includes('class="awake"'),theme==='morning');
 assert(!activity.includes("CONTRIBUTION CONSTELLATION"));
 assert(!activity.includes("Lunar age"));
 assert.equal((activity.match(/<title>Week of /g)||[]).length,weeks*2);
 for(const svg of [activity,about])assert(svg.includes('prefers-reduced-motion'));
 assert(activity.includes('train-run'));assert(about.includes('>$</tspan>'));
 const footer=file('footer');
 for(const pose of ['back','front','relax','groom1','groom2','yawn1','yawn2'])assert.equal(footer.split(`class="${pose}"`).length-1,6);
 assert.equal(footer.split('class="halo"').length-1,1);assert(footer.includes('prefers-reduced-motion'));
}
console.log('Weekly encoding, totals, 3 themes × 2 layouts passed.');
