import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {archiveEntries} from '../src/lib/deal-archive.mjs';
const d=JSON.parse(readFileSync(new URL('../src/data/site-data.json',import.meta.url),'utf8'));
test('Taco Cat displacement preserves exact historic Stanley route (active or safe no-offer archive)',()=>{
const slug='b0cn1mvgwk-stanley-quencher-h2-o-flowstate-tumbler-40-oz-forrest-gloss-';
const p=[...d.posts,...archiveEntries(d)].find(x=>x.slug===slug);
assert.ok(p,'historic Stanley URL must survive');
assert.equal(p.asin,'B0CN1MVGWK');
assert.equal(p.url,'https://www.amazon.com/dp/B0CN1MVGWK?tag=noya0b-20');
assert.equal(p.category,'Home & Kitchen');
if(p.status==='archived'){
 // A repost reuses the route. Keep its publication date when it rolls off again.
 assert.ok(validPublication(p.ts,p.archivedAt), 'invalid Stanley publication or archive order');
 assert.equal(p.price,undefined);
 assert.equal(p.imageUrl,undefined);
}
});

const original='2026-11-17T02:00:57.797Z';
function validPublication(ts,archivedAt){
 const canonical=t=>typeof t==='string' && Number.isFinite(Date.parse(t)) && new Date(t).toISOString()===t;
 return canonical(ts) && canonical(archivedAt) && original<=ts && ts<=archivedAt;
}
test('Stanley archive keeps the original or a valid later repost date',()=>{
 const archived='2026-12-25T04:30:02.469Z';
 assert.ok(validPublication(original,archived));
 assert.ok(validPublication('2026-12-16T15:00:29.654Z',archived));
 for(const bad of [null,'invalid','2026-11-16T00:00:00.000Z','2026-12-26T00:00:00.000Z'])
  assert.equal(validPublication(bad,archived),false);
 assert.equal(validPublication(original,'invalid'),false);
});
