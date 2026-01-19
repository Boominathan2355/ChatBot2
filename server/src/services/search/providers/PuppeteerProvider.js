import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import UserAgent from 'user-agents';

class PuppeteerProvider {
    /**
     * Scrape DuckDuckGo for search results (fallback)
     */
    async search(query, options = {}) {
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        try {
            const page = await browser.newPage();
            const userAgent = new UserAgent({ deviceCategory: 'desktop' }).toString();
            await page.setUserAgent(userAgent);

            // Go to DuckDuckGo HTML version (easier to scrape)
            await page.goto(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
                waitUntil: 'networkidle2',
                timeout: 15000,
            });

            const content = await page.content();
            const $ = cheerio.load(content);
            const results = [];

            $('.result').each((i, el) => {
                if (results.length >= (options.limit || 5)) return;

                const title = $(el).find('.result__title a').text().trim();
                const link = $(el).find('.result__url').text().trim(); // Note: DDG HTML sometimes truncates
                const fullLink = $(el).find('.result__title a').attr('href'); // This handles redirects often
                const snippet = $(el).find('.result__snippet').text().trim();

                if (title && fullLink) {
                    results.push({
                        title,
                        link: fullLink,
                        snippet,
                        source: 'scraping-puppeteer',
                    });
                }
            });

            return results;

        } catch (error) {
            console.error('[PuppeteerProvider] Search failed:', error.message);
            return []; // Return empty on failure for safety
        } finally {
            await browser.close();
        }
    }
}

export default PuppeteerProvider;
