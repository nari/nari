import {readFileSync} from 'node:fs';
import {parseCalendar} from './fetch-contributions.ts';
import assert from 'node:assert/strict';
const data=JSON.parse(readFileSync(new URL('../data/contributions.json',import.meta.url),'utf8'));
const html=data.counts.map((n:number,i:number)=>{const d=new Date(Date.parse(data.start)+i*86400000).toISOString().slice(0,10);return `<td id="day-${i}" data-date="${d}" role="gridcell"></td><tool-tip for="day-${i}">${n?n+' contributions':'No contributions'} on ${d}.</tool-tip>`}).join('');
assert.deepEqual(parseCalendar(html,data.source),data);
assert.throws(()=>parseCalendar(html.slice(0,300),data.source));
console.log('Calendar parser roundtrip and incomplete-data rejection passed.');
