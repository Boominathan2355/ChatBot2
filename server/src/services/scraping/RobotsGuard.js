import robotsParser from 'robots-parser';
import axios from 'axios';
import { URL } from 'url';

/**
 * Service to ensure ethical scraping by respecting robots.txt and rate limits
 */
class RobotsGuard {
    constructor() {
        this.cache = new Map(); // Domain -> RobotParser instance
        this.lastRequestTimes = new Map(); // Domain -> Timestamp
        this.minDelay = 2000; // 2 seconds between requests to same domain
    }

    /**
     * Check if a URL is allowed to be visited
     */
    async isAllowed(urlStr, userAgent = 'UniversalAgenticBot/1.0') {
        try {
            const url = new URL(urlStr);
            const origin = url.origin;
            const robotsUrl = `${origin}/robots.txt`;

            // Check rate limits first
            const lastTime = this.lastRequestTimes.get(origin) || 0;
            const now = Date.now();
            if (now - lastTime < this.minDelay) {
                // Enforce delay (caller should wait or fail)
                // For this implementation, we'll just wait automatically inside verify?
                // Or return false? Let's return true but update timestamp implies we proceeded?
                // Better: Wait here to enforce rate limit transparently
                await new Promise(r => setTimeout(r, this.minDelay - (now - lastTime)));
            }
            this.lastRequestTimes.set(origin, Date.now());

            // Fetch or get parsed robots.txt
            let robots = this.cache.get(origin);
            if (!robots) {
                try {
                    const response = await axios.get(robotsUrl, {
                        timeout: 5000,
                        validateStatus: null // Don't throw on 404
                    });

                    if (response.status === 200) {
                        robots = robotsParser(robotsUrl, response.data);
                    } else {
                        // If robots.txt missing, assume allowed
                        robots = robotsParser(robotsUrl, '');
                    }
                } catch (error) {
                    // Network error, assume allowed but cautious
                    robots = robotsParser(robotsUrl, '');
                }
                this.cache.set(origin, robots);
            }

            return robots.isAllowed(urlStr, userAgent);
        } catch (error) {
            console.warn(`[RobotsGuard] Invalid URL or check failed: ${urlStr}`, error);
            return false;
        }
    }
}

// Singleton
const robotsGuard = new RobotsGuard();
export default robotsGuard;
