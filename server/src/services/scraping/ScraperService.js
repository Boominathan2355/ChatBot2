import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';
import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import robotsGuard from './RobotsGuard.js';
import UserAgent from 'user-agents';

/**
 * Service for scraping and extracting clean content from web pages
 */
class ScraperService {
    constructor() {
        this.browser = null;
    }

    /**
     * Initialize Puppeteer browser
     */
    async initBrowser() {
        if (!this.browser) {
            this.browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox'], // Required for some environments
            });
        }
        return this.browser;
    }

    /**
     * Visit a page and extract its main content
     */
    async visit(url) {
        // 1. Check Ethical Rules
        const isAllowed = await robotsGuard.isAllowed(url);
        if (!isAllowed) {
            throw new Error(`Access to ${url} is disallowed by robots.txt`);
        }

        // 2. Launch/Get Browser
        const browser = await this.initBrowser();
        const page = await browser.newPage();

        try {
            // Rotate User Agent
            const userAgent = new UserAgent({ deviceCategory: 'desktop' }).toString();
            await page.setUserAgent(userAgent);

            // Block resources to speed up
            await page.setRequestInterception(true);
            page.on('request', (req) => {
                if (['image', 'stylesheet', 'font', 'media'].includes(req.resourceType())) {
                    req.abort();
                } else {
                    req.continue();
                }
            });

            // Navigate
            await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });

            // Get HTML
            const content = await page.content();

            // 3. Extract Content
            const dom = new JSDOM(content, { url });
            const reader = new Readability(dom.window.document);
            const article = reader.parse();

            if (!article) {
                // Fallback to simpler cheerio text extraction if readability fails
                const $ = cheerio.load(content);
                $('script, style, nav, footer, iframe').remove();
                return {
                    title: $('title').text().trim(),
                    content: $('body').text().replace(/\s+/g, ' ').trim(),
                    url,
                    source: 'cheerio-fallback'
                };
            }

            return {
                title: article.title,
                content: article.textContent.trim(), // Plain text
                excerpt: article.excerpt,
                url,
                source: 'readability'
            };

        } finally {
            await page.close();
            // Keep browser open for reuse (or close if memory constrained)
            // For this implementation, we keep it open.
        }
    }

    /**
     * Cleanup
     */
    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }
}

// Singleton
const scraperService = new ScraperService();
export default scraperService;
