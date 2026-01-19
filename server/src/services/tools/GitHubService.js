import axios from 'axios';

class GitHubService {
    constructor() {
        // In a real app, we'd use req.user.githubToken
        // For now, we'll try process.env.GITHUB_TOKEN or just public access
        this.token = process.env.GITHUB_TOKEN;
    }

    _getHeaders() {
        return this.token ? { Authorization: `token ${this.token}`, Accept: 'application/vnd.github.v3+json' } : { Accept: 'application/vnd.github.v3+json' };
    }

    async listRepos(username) {
        const url = username ? `https://api.github.com/users/${username}/repos` : `https://api.github.com/user/repos`;
        const response = await axios.get(url, { headers: this._getHeaders() });
        return response.data.map(repo => ({ name: repo.name, full_name: repo.full_name, description: repo.description }));
    }

    async getReadme(owner, repo) {
        const url = `https://api.github.com/repos/${owner}/${repo}/readme`;
        const response = await axios.get(url, { headers: this._getHeaders() });
        // Content is base64 encoded
        const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
        return content.substring(0, 5000); // Truncate for LLM context
    }

    async createIssue(owner, repo, title, body) {
        if (!this.token) throw new Error('GitHub Token required for writing');
        const url = `https://api.github.com/repos/${owner}/${repo}/issues`;
        const response = await axios.post(url, { title, body }, { headers: this._getHeaders() });
        return { number: response.data.number, url: response.data.html_url };
    }
}

export default new GitHubService();
