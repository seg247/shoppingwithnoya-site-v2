import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {archiveEntries} from '../src/lib/deal-archive.mjs';
test('Sol intake displacement retains exact 30 oz Nectarine Stanley route (active or safe archive)',()=>{
const d=JSON.parse(readFileSync(new URL('../src/data/site-data.json',import.meta.url)));
const slug='b0cv64341s-stanley-quencher-h2-0-flow-state-tumbler-30-oz-nectarine-han';
const p=[...d.posts,...archiveEntries(d)].find(x=>x.slug===slug);
assert.ok(p,'prior route must survive displacement');
assert.equal(p.asin,'B0CV64341S');
assert.equal(p.url,'https://www.amazon.com/dp/B0CV64341S?tag=noya0b-20');
if(p.status==='archived'){
 assert.equal(p.category,'Home & Kitchen');
 const canonical=t=>typeof t==='string' && Number.isFinite(Date.parse(t)) && new Date(t).toISOString()===t;
 assert.ok(canonical(p.ts) && canonical(p.archivedAt) && '2026-11-17T04:21:18.440Z'<=p.ts && p.ts<=p.archivedAt,
  'invalid Stanley publication or archive order');
 assert.equal(p.price,undefined);
 assert.equal(p.imageUrl,undefined);
}else{
 // A legitimate fresh repost may carry the merchandising category.
 assert.ok(['Home & Kitchen','Gold Box Deal'].includes(p.category));
}
});
