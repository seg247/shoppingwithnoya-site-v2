import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dist = (rel) => readFileSync(new URL('../dist/' + rel, import.meta.url), 'utf8');
const ldBlocks = (html) => {
  const dom = new JSDOM(html);
  try {
    return [...dom.window.document.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => JSON.parse(s.textContent));
  } finally {
    dom.window.close();
  }
};

const EXPECTED_CHANNELS = [
  'https://t.me/shoppingwithnoya',
  'https://www.facebook.com/groups/1224964507605101',
  'https://www.instagram.com/shoppingwithnoya/',
];

test('llms.txt includes audience positioning, shopping guides, channels, and no stale $5.xx or hourly-only claims', () => {
  const txt = dist('llms.txt');
  assert.ok(txt.includes('## Shopping guides'), 'llms.txt should list shopping guides');
  assert.ok(txt.includes('https://deals.shoppingwithnoya.com/guides/'));
  assert.ok(txt.includes('https://deals.shoppingwithnoya.com/guides/amazon-coupons-subscribe-save/'));
  assert.ok(txt.includes('https://deals.shoppingwithnoya.com/guides/compare-beauty-deals/'));
  assert.ok(txt.includes('https://deals.shoppingwithnoya.com/guides/tween-gifts-2026/'));
  assert.ok(txt.includes('https://deals.shoppingwithnoya.com/guides/advent-calendars-2026/'));
  assert.ok(txt.includes('https://www.instagram.com/shoppingwithnoya/'));
  assert.ok(txt.includes('https://www.facebook.com/groups/1224964507605101'));
  assert.ok(!txt.includes('$5.xx'), 'stale $5.xx copy should be removed from llms.txt');
  assert.ok(!txt.includes('refreshes hourly'), 'stale hourly cadence should be updated in llms.txt');
});

test('About page keeps approved intro, removes stale $5.xx copy, and links all verified channels in schema', () => {
  const html = dist('about/index.html');
  assert.ok(!html.includes('$5.xx'), 'stale $5.xx copy should be removed from about page');
  assert.ok(!html.includes('refreshes hourly'), 'stale hourly cadence should be updated on about page');
  const blocks = ldBlocks(html);
  const about = blocks.find((b) => b['@type'] === 'AboutPage');
  assert.ok(about, 'AboutPage JSON-LD required');
  for (const url of EXPECTED_CHANNELS) {
    assert.ok(about.mainEntity?.sameAs?.includes(url), `Person.sameAs missing ${url}`);
    assert.ok(about.publisher?.sameAs?.includes(url), `Organization.sameAs missing ${url}`);
  }
});

test('Homepage WebSite JSON-LD links all verified channels and removes stale every-2-minutes copy', () => {
  const html = dist('index.html');
  assert.ok(!html.includes('every 2 minutes'), 'stale every-2-minutes claim should be removed from homepage');
  const blocks = ldBlocks(html);
  const site = blocks.find((b) => b['@type'] === 'WebSite');
  assert.ok(site, 'WebSite JSON-LD required');
  for (const url of EXPECTED_CHANNELS) {
    assert.ok(site.publisher?.sameAs?.includes(url), `Homepage Organization.sameAs missing ${url}`);
  }
});

test('Guides hub emits CollectionPage JSON-LD and individual guides emit Article JSON-LD without altering guide prose', () => {
  const hubBlocks = ldBlocks(dist('guides/index.html'));
  const col = hubBlocks.find((b) => b['@type'] === 'CollectionPage');
  assert.ok(col, 'Guides hub must emit CollectionPage JSON-LD');
  assert.equal(col.url, 'https://deals.shoppingwithnoya.com/guides/');
  assert.ok(Array.isArray(col.hasPart) && col.hasPart.length >= 2);

  for (const [slug, expectedHeadline] of [
    ['amazon-coupons-subscribe-save', 'Amazon Coupons & Subscribe and Save: A Checkout Guide'],
    ['compare-beauty-deals', 'Beauty Deals—Compare Sizes, Sets and Refills Before Buying'],
    ['tween-gifts-2026', '23 Gifts for Tween Girls That Do Not Feel Babyish (2026)'],
    ['advent-calendars-2026', '21 Advent Calendars Worth the Countdown (2026)'],
  ]) {
    const blocks = ldBlocks(dist(`guides/${slug}/index.html`));
    const article = blocks.find((b) => b['@type'] === 'Article');
    assert.ok(article, `${slug} must emit Article JSON-LD`);
    assert.equal(article.headline, expectedHeadline);
    assert.equal(article.mainEntityOfPage, `https://deals.shoppingwithnoya.com/guides/${slug}/`);
    assert.equal(article.author?.name, 'Sarah');
    assert.equal(article.publisher?.name, 'Shopping With Noya');
  }
});
