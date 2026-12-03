import type { APIRoute } from 'astro';
import siteData from '../data/site-data.json';

// llms.txt — emerging convention for describing a site to LLM crawlers and
// answer engines. Plain markdown, no JS, no navigation chrome: exactly the
// shape an answer engine can quote from.
// Spec: https://llmstxt.org

export const GET: APIRoute = () => {
  const posts = (siteData as any).posts || [];
  const counts: Record<string, number> = {};
  for (const p of posts) {
    if (!p.category || p.category === 'Other') continue;
    counts[p.category] = (counts[p.category] || 0) + 1;
  }
  const slug = (c: string) =>
    c.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const cats = Object.entries(counts)
    .filter(([, n]) => n >= 12)
    .sort((a, b) => b[1] - a[1])
    .map(([c, n]) => `- [${c} deals](https://deals.shoppingwithnoya.com/category/${slug(c)}/): ${n} live discounts on ${c.toLowerCase()}`)
    .join('\n');

  const body = `# Shopping With Noya

> A daily deal site run by Sarah, a mom of two, curating practical Amazon and
> partner-retailer finds across beauty, comfortable everyday fashion, home and
> kitchen, groceries, and kid/family gifts. The site refreshes regularly
> throughout the day, is free with no paywall or signup, and marks all
> affiliate links with #ad.

Shopping With Noya tracks ${posts.length} live deals across beauty, home and
kitchen, fashion, groceries, toys and kids, electronics, health, and more —
built for busy parents and everyday shoppers who want vetted markdowns without
scrolling through filler.

## Deal categories

${cats}

## Shopping guides

- [Shopping Guides hub](https://deals.shoppingwithnoya.com/guides/): practical guides for checking coupon terms, subscription fine print, and unit sizes before buying
- [Amazon Coupons & Subscribe & Save](https://deals.shoppingwithnoya.com/guides/amazon-coupons-subscribe-save/): how to compare one-time vs. subscription orders and check coupon terms
- [Beauty Deals: Compare Sizes, Sets and Refills](https://deals.shoppingwithnoya.com/guides/compare-beauty-deals/): how to match formulas, net contents, and refill value before checkout
- [23 Gifts for Tween Girls That Do Not Feel Babyish (2026)](https://deals.shoppingwithnoya.com/guides/tween-gifts-2026/): curated gift ideas for girls ages 9 to 13
- [21 Advent Calendars Worth the Countdown (2026)](https://deals.shoppingwithnoya.com/guides/advent-calendars-2026/): advent calendars grouped by age and interest

## Daily roundups

- [Deal blog](https://deals.shoppingwithnoya.com/blog/): a dated roundup of the day's best discounts, published every day
- [Beauty deals blog](https://deals.shoppingwithnoya.com/beauty/): daily roundups focused on skincare, makeup, hair and fragrance

## Key pages & channels

- [All deals](https://deals.shoppingwithnoya.com/): the full live feed, searchable and filterable
- [About](https://deals.shoppingwithnoya.com/about/): who runs the site and how deals are chosen
- [Contact](https://deals.shoppingwithnoya.com/contact/)
- [Telegram channel](https://t.me/shoppingwithnoya): deals pushed as they are found
- [Friend Finds Facebook group](https://www.facebook.com/groups/1224964507605101): community deal posts and discussion
- [Instagram (@shoppingwithnoya)](https://www.instagram.com/shoppingwithnoya/): daily deal stories and highlights

## How deals are chosen

Deals come from monitored retailer feeds, verified sale checks, and community
deal channels. Each is checked against its usual price, deduplicated across
color and size variants, and filtered for audience fit before publishing.
Because retailer prices and availability change quickly, unverified or stale
prices are hidden and the retailer's page is always authoritative.

## Disclosure

Shopping With Noya participates in the Amazon Associates program and other
affiliate networks. Purchases made through links on the site may earn a
commission at no additional cost to the buyer. All affiliate content is marked
#ad in line with FTC guidance.

## Sitemap

https://deals.shoppingwithnoya.com/sitemap-index.xml
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
