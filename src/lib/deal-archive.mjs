import { cleanText } from './deal-metadata.mjs';
const categories=new Set(['Grocery & Food','Home & Kitchen','Beauty','Electronics','Fashion','Garden & Outdoor','Health','Toys & Kids','Cleaning Supplies','Pet Supplies']);
const fields=['slug','asin','title','url','category','ts','archivedAt','status'];
const queryKeys=new Set(['tag','th','psc','linkCode','linkId','camp','creative','creativeASIN','ascsubtag','ref_','language','smid','gaOptInStatus']);
export function amazonProductAsin(value) {
 if(typeof value!=='string')return null;
 let url;try{url=new URL(value);}catch{return null;}
 if(url.protocol!=='https:' || url.username || url.password || url.port || !['amazon.com','www.amazon.com'].includes(url.hostname))return null;
 if([...url.searchParams.keys()].some(k=>!queryKeys.has(k)))return null;
 const match=url.pathname.match(new RegExp('^/(?:dp/|gp/product/|[^/]+/dp/)([A-Za-z0-9]{10})(?:/ref=[^/]+)?/?$','i'));
 return match ? match[1].toUpperCase() : null;
}
function validTimestamp(value) {
 if(typeof value!=='string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:[.][0-9]{1,3})?Z$/.test(value))return false;
 const n=Date.parse(value);if(!Number.isFinite(n))return false;
 const canonical=value.includes('.') ? value.replace(/[.]([0-9]{1,3})Z$/,(_,ms)=>'.'+ms.padEnd(3,'0')+'Z') : value.replace('Z','.000Z');
 return new Date(n).toISOString()===canonical;
}
// Only reviewed, previously published partner destinations. Never trust an arbitrary short link.
const reviewedPartners = new Set([
  ["manual-walmart-gift-sets-on-clearance", null, "https://mavely.app.link/i4NjaFhra9b", "2026-12-27T15:24:08.465Z", "Walmart Gift Sets", "Home & Kitchen"],
  ["manual-kohl-s-clearance-is-on", null, "https://mavely.app.link/OT6LmpR398b", "2026-12-25T16:08:16.389Z", "Kohl\u2019s Shopping Collection", "Fashion"],
  ["manual-walmart-christmas-tree-clearance", null, "https://mavely.app.link/z6z0Sy0W98b", "2026-12-25T14:42:09.452Z", "Walmart Christmas Trees", "Home & Kitchen"],
  ["gfc-crumbl-lastcrum-20261220-crumbl-50-dollar-digital-gift-card", "GFC-CRUMBL-LASTCRUM-20261220", "https://mavely.app.link/EwUEW1nH18b", "2026-12-20T18:41:41.854Z", "Crumbl 50 Dollar Digital Gift Card", "Grocery & Food"],
  ["ulta-osea-2626617-20261227-osea-undaria-algae-body-wash-8-oz", "ULTA-OSEA-2626617-20261227", "https://mavely.app.link/ecWI5Kvjd9b", "2026-12-27T15:06:59.180Z", "OSEA Undaria Algae Body Wash 8 oz", "Beauty"],
  ["gfc-pfchangs-eoypfc15-20261226-p-f-chang-s-50-dollar-digital-gift-card", "GFC-PFCHANGS-EOYPFC15-20261226", "https://mavely.app.link/hfABEsFEb9b", "2026-12-26T15:08:53.604Z", "P.F. Chang\u2019s 50 Dollar Digital Gift Card", "Other"],
  ["gfc-wayfair-lastway-20261225-wayfair-100-dollar-digital-gift-card", "GFC-WAYFAIR-LASTWAY-20261225", "https://mavely.app.link/BQGSofFZ98b", "2026-12-25T15:07:29.812Z", "Wayfair 100 Dollar Digital Gift Card", "Other"],
  ["lego-10353-20261224-lego-icons-williams-racing-fw14b-and-nigel-mansell-10353", "LEGO-10353-20261224", "https://mavely.app.link/UEPQZeTk88b", "2026-12-24T15:08:05.747Z", "LEGO Icons Williams Racing FW14B and Nigel Mansell 10353", "Toys & Kids"],
  ["gfc-uber-lastride-20261223-uber-100-dollar-digital-gift-card", "GFC-UBER-LASTRIDE-20261223", "https://mavely.app.link/57bEfkZF68b", "2026-12-23T15:09:10.881Z", "Uber 100 Dollar Digital Gift Card", "Other"],
  ["gfc-davebusters-lastgame-20261222-dave-and-busters-50-dollar-digital-gift-card", "GFC-DAVEBUSTERS-LASTGAME-20261222", "https://mavely.app.link/EFBa6b3048b", "2026-12-22T15:08:09.624Z", "Dave and Busters 50 Dollar Digital Gift Card", "Toys & Kids"],
  ["gfc-bath-lastbath-20261221-bath-and-body-works-100-dollar-digital-gift-card", "GFC-BATH-LASTBATH-20261221", "https://mavely.app.link/h6nt0j2l38b", "2026-12-21T15:06:07.625Z", "Bath and Body Works 100 Dollar Digital Gift Card", "Beauty"],
  ["gfc-ngwbuild-20261211-lego-digital-gift-card", "GFC-NGWBUILD-20261211", "https://mavely.app.link/gwcjHt2KM8b", "2026-12-11T15:06:02.227Z", "LEGO Digital Gift Card", "Toys & Kids"],
  ["manual-supergoop-triple-prep-weightless-multitasking-moisturizer-sp", null, "https://mavely.app.link/g40HPDYnp8b", "2026-11-27T19:23:41.000Z", "Supergoop! Triple Prep Weightless Multitasking Moisturizer SPF 40 — 1.7 fl oz", "Beauty"],
  ["manual-tula-24-7-moisture-hydrating-day-night-cream-classic-1-5-oz", null, "https://mavely.app.link/oGXAeEdbr8b", "2026-11-30T07:27:00.000Z", "TULA 24-7 Moisture Hydrating Day & Night Cream — Classic, 1.5 oz.", "Beauty"],
  ["manual-stanley-1913-iceflow-flip-straw-tumbler-2-0-30-oz-peat-moss-", null, "https://mavely.app.link/Y9v5Q8ssJ8b", "2026-12-09T15:35:05.000Z", "Stanley 1913 IceFlow Flip Straw Tumbler 2.0 (30 oz, Peat Moss Plaid)", "Kitchen & Dining"],
  ["manual-medicube-zero-pore-pad-ulta-beauty", null, "https://mavely.app.link/hEKF8p1sJ8b", "2026-12-09T15:35:15.000Z", "medicube Zero Pore Pad (Ulta Beauty)", "Beauty"],
  ["dyson-airwrap-id-49230401-20261219-dyson-airwrap-i-d-straight-wavy-plum-and-copper", "DYSON-AIRWRAP-ID-49230401-20261219", "https://mavely.app.link/u4mpPnh2Z8b", "2026-12-19T15:07:45.190Z", "Dyson Airwrap i.d. Straight+Wavy, Plum and Copper", "Beauty"],
  ["manual-k-h-elevated-pet-cot-large-realtree-edge-camo-42-x-30-inches", null, "https://mavely.app.link/Zh2EnRN3U8b", "2026-12-17T15:10:04.009Z", "K&H Elevated Pet Cot Large Realtree Edge Camo 42 x 30 Inches", "Pet Supplies"],
  ["manual-lego-pokemon-arcanine-72160-building-set-1190-pieces", null, "https://mavely.app.link/5ZNE7GH3U8b", "2026-12-16T15:10:57.833Z", "LEGO Pokemon Arcanine 72160 Building Set 1190 Pieces", "Toys & Kids"],
  ["walmart-ninja-dz100wmwh-dove-16412759179-20261215-ninja-dualzone-8-quart-air-fryer-dz100wmwh-dove", "WALMART-NINJA-DZ100WMWH-DOVE-16412759179-20261215", "https://mavely.app.link/OPeJFaUoT8b", "2026-12-15T15:10:34.064Z", "Ninja DualZone 8 Quart Air Fryer DZ100WMWH Dove", "Kitchen & Dining"],
  ["ulta-theragun-mini3-black-2647331-20261214-therabody-theragun-mini-3rd-generation-portable-massage-gun-", "ULTA-THERAGUN-MINI3-BLACK-2647331-20261214", "https://mavely.app.link/cHnyTNLJR8b", "2026-12-14T15:10:29.241Z", "Therabody Theragun Mini 3rd Generation Portable Massage Gun Black", "Health"],
  ["gfc-buildabear-holiday10-20261213-build-a-bear-digital-gift-card", "GFC-BUILDABEAR-HOLIDAY10-20261213", "https://mavely.app.link/W87OJvL4P8b", "2026-12-13T15:05:21.439Z", "Build A Bear Digital Gift Card", "Toys & Kids"],
  ["gfc-ngwchewy-20261212-chewy-digital-gift-card", "GFC-NGWCHEWY-20261212", "https://mavely.app.link/HQTpuTMpO8b", "2026-12-12T15:04:07.976Z", "Chewy Digital Gift Card", "Pet Supplies"]
].map(row => JSON.stringify(row)));
function reviewedPartner(p) {
  return reviewedPartners.has(JSON.stringify([p.slug, p.asin, p.url, p.ts, p.title, p.category]));
}
export function archiveEntries(data) {
 const posts=Array.isArray(data?.posts)?data.posts:[];
 const currentSlugs=new Set(posts.filter(p=>p&&typeof p==='object').map(p=>p.slug));
 const entries=new Map();
 for(const p of Array.isArray(data?.archivedPosts)?data.archivedPosts:[]) {
  if(!p || typeof p!=='object' || Array.isArray(p) || p.status!=='archived' || typeof p.slug!=='string' || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(p.slug) || currentSlugs.has(p.slug))continue;
  const partner=reviewedPartner(p);
  if(!partner && (typeof p.asin!=='string' || !/^[A-Z0-9]{10}$/.test(p.asin) || !p.slug.startsWith(p.asin.toLowerCase()+'-')))continue;
  if(!validTimestamp(p.ts) || !validTimestamp(p.archivedAt))continue;
  const title=cleanText(p.title);
  if(title.length<15 || /[$%]|(?:^|[^a-z0-9])(?:coupon|promo code|today only|price drop|free shipping|half price|limited time|on sale|clearance|save big)(?:[^a-z0-9]|$)/i.test(title))continue;
  if(!partner && amazonProductAsin(p.url)!==p.asin)continue;
  const record=Object.fromEntries(fields.map(k=>[k,p[k]]));
  record.title=title;record.category=cleanText(p.category);
  if(!entries.has(p.slug))entries.set(p.slug,record);
 }
 return [...entries.values()];
}
export function archiveCategoryLink(category,posts) {
 if(!categories.has(category) || posts.filter(p=>p.category===category).length<12)return null;
 return '/category/'+category.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'/';
}
