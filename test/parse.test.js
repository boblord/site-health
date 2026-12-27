// The checker reads pages and sitemaps with cheerio. These tests load it the way
// src/live.js does and use the same selectors, so a dependency change that breaks
// parsing fails here and not only against a live site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as cheerio from 'cheerio';

const PAGE = `<!doctype html>
<html lang="en">
<head>
<title> Example page </title>
<meta name="description" content="A page for the parser test.">
<meta property="og:title" content="Example">
<link rel="canonical" href="https://example.org/page">
</head>
<body>
<h1>One</h1><h2>Two</h2><h3>Three</h3>
<img src="a.png" alt="A"><img src="b.png">
</body>
</html>`;

test('an HTML page parses and the page selectors work', () => {
  const $ = cheerio.load(PAGE);
  assert.equal($('head > title').first().text().trim(), 'Example page');
  assert.equal($('meta[name="description"]').attr('content'), 'A page for the parser test.');
  assert.equal($('meta[property="og:title"], meta[name="og:title"]').attr('content'), 'Example');
  assert.equal($('link[rel="canonical"]').attr('href'), 'https://example.org/page');
  assert.equal($('html').attr('lang'), 'en');
  assert.equal($('img:not([alt])').length, 1);
  assert.equal($('h1').length, 1);
  assert.deepEqual($('h1, h2, h3, h4, h5, h6').map((_, el) => Number(el.tagName[1])).get(), [1, 2, 3]);
});

test('a page with no head tag still has its title under head', () => {
  const $ = cheerio.load('<!doctype html><title>Bare</title><p>Text');
  assert.equal($('head > title').first().text().trim(), 'Bare');
});

test('a sitemap and a sitemap index parse as XML', () => {
  const map = cheerio.load(
    '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      '<url><loc> https://example.org/ </loc></url><url><loc>https://example.org/a</loc></url></urlset>',
    { xml: true },
  );
  const urls = [];
  map('urlset > url > loc').each((_, el) => urls.push(map(el).text().trim()));
  assert.deepEqual(urls, ['https://example.org/', 'https://example.org/a']);

  const index = cheerio.load(
    '<sitemapindex><sitemap><loc>https://example.org/sitemap-0.xml</loc></sitemap></sitemapindex>',
    { xml: true },
  );
  assert.deepEqual(index('sitemapindex > sitemap > loc').map((_, el) => index(el).text().trim()).get(), [
    'https://example.org/sitemap-0.xml',
  ]);
});
