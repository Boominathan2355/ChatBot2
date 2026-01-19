import SerperProvider from './providers/SerperProvider.js';
import PuppeteerProvider from './providers/PuppeteerProvider.js';

class SearchService {
    constructor(config = {}) {
        this.serperKey = config.serperKey || process.env.SERPER_API_KEY;
    }

    async search(query, options = {}) {
        // Strategy 1: Use API if available
        if (this.serperKey) {
            try {
                console.log('[SearchService] Using Serper API');
                const provider = new SerperProvider(this.serperKey);
                return await provider.search(query, options);
            } catch (error) {
                console.warn('[SearchService] API failed, failing over to scraper:', error.message);
                // Fall through to strategy 2
            }
        }

        // Strategy 2: Scraper Fallback
        console.log('[SearchService] Using Puppeteer Fallback');
        const provider = new PuppeteerProvider();
        return await provider.search(query, options);
    }
}

// Export class, usually instantiated per request or with user config
export default SearchService;
