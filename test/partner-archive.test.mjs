import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveEntries} from '../src/lib/deal-archive.mjs';
const item={...{"slug": "gfc-ngwbuild-20261211-lego-digital-gift-card", "asin": "GFC-NGWBUILD-20261211", "url": "https://mavely.app.link/gwcjHt2KM8b", "title": "LEGO Digital Gift Card", "category": "Toys & Kids", "ts": "2026-12-11T15:06:02.227Z"},status:'archived',archivedAt:'2026-12-20T17:55:00.000Z'};
test('partner archive preserves only reviewed product and destination',()=>{
 const read=delta=>archiveEntries({posts:[],archivedPosts:[{...item,...delta}]});
 assert.equal(read({})[0]?.url,item.url);
 for(const change of [{url:item.url+'x'},{slug:'other'},{title:'Different product name'},{asin:'B000000000'}])assert.deepEqual(read(change),[]);
});
