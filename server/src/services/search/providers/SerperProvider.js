import axios from 'axios';

class SerperProvider {
    constructor(apiKey) {
        this.apiKey = apiKey;
    }

    async search(query, options = {}) {
        try {
            const response = await axios.post(
                'https://google.serper.dev/search',
                {
                    q: query,
                    num: options.limit || 5,
                },
                {
                    headers: {
                        'X-API-KEY': this.apiKey,
                        'Content-Type': 'application/json',
                    },
                }
            );

            const { organic } = response.data;

            return organic.map(result => ({
                title: result.title,
                link: result.link,
                snippet: result.snippet,
                source: 'api-serper',
            }));
        } catch (error) {
            console.error('[SerperProvider] Search failed:', error.message);
            throw error;
        }
    }
}

export default SerperProvider;
