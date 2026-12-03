import { test, expect } from '../fixtures/base';

test.describe('XML sitemap', () => {
  let xml: string;

  test.beforeAll(async ({ playwright, baseURL }) => {
    const request = await playwright.request.newContext({ baseURL });
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    xml = await response.text();
    await request.dispose();
  });

  test('is served by simple_sitemap', () => {
    expect(xml).toContain('Simple XML Sitemap');
    expect(xml).toContain('<urlset');
  });

  test('lists the site pages', () => {
    const locs = xml.match(/<loc>[^<]+<\/loc>/g) ?? [];
    // Live had 337 URLs when xmlsitemap was replaced.
    expect(locs.length).toBeGreaterThanOrEqual(300);
    expect(xml).toMatch(/<loc>https?:\/\/[^/]+\/medical-qualifications\/?<\/loc>/);
  });

  test('leaves noindex landing pages out', () => {
    // xmlsitemap excluded these through metatag_exclude_noindex.
    expect(xml).not.toMatch(/<loc>https?:\/\/[^/]+\/ss\/?<\/loc>/);
    expect(xml).not.toMatch(/<loc>https?:\/\/[^/]+\/ssi\/thank-you\/?<\/loc>/);
  });
});
