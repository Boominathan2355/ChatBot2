import MCPServer from '../../models/MCPServer.model.js';
import MCPClient from './MCPClient.js';
import SearchService from '../search/SearchService.js';
import scraperService from '../scraping/ScraperService.js';
import fileSystemService from '../tools/FileSystemService.js';
import gitHubService from '../tools/GitHubService.js';

/**
 * Service to manage tool discovery and aggregation
 */
class ToolRegistry {
    /**
     * Get all enabled tools for a user
     */
    static async getTools(userId) {
        const servers = await MCPServer.find({ userId, enabled: true });

        // 1. Native Tools
        const allTools = [
            {
                type: 'function',
                function: {
                    name: 'native__web_search',
                    description: 'Search the web for real-time information. Use this for current events, news, or facts not in your training data.',
                    parameters: {
                        type: 'object',
                        properties: {
                            query: { type: 'string', description: 'The search query' }
                        },
                        required: ['query']
                    }
                },
                _mcp: { serverName: 'native', originalName: 'web_search' }
            },
            {
                type: 'function',
                function: {
                    name: 'native__visit_page',
                    description: 'Visit a specific URL and extract its content. Use this when you have a link from a search result that looks promising.',
                    parameters: {
                        type: 'object',
                        properties: {
                            url: { type: 'string', description: 'The URL to visit' }
                        },
                        required: ['url']
                    }
                },
                _mcp: { serverName: 'native', originalName: 'visit_page' }
            },
            // File System Tools
            {
                type: 'function',
                function: {
                    name: 'native__fs_list',
                    description: 'List files in the current workspace directory.',
                    parameters: {
                        type: 'object',
                        properties: {
                            dirPath: { type: 'string', description: 'Relative path to list (default .)' }
                        }
                    }
                },
                _mcp: { serverName: 'native', originalName: 'fs_list' }
            },
            {
                type: 'function',
                function: {
                    name: 'native__fs_read',
                    description: 'Read contents of a file in the workspace.',
                    parameters: {
                        type: 'object',
                        properties: {
                            filePath: { type: 'string', description: 'Relative path to file' }
                        },
                        required: ['filePath']
                    }
                },
                _mcp: { serverName: 'native', originalName: 'fs_read' }
            },
            {
                type: 'function',
                function: {
                    name: 'native__fs_write',
                    description: 'Write content to a file in the workspace. Overwrites if exists.',
                    parameters: {
                        type: 'object',
                        properties: {
                            filePath: { type: 'string', description: 'Relative path to file' },
                            content: { type: 'string', description: 'Content to write' }
                        },
                        required: ['filePath', 'content']
                    }
                },
                _mcp: { serverName: 'native', originalName: 'fs_write', sensitive: true }
            },
            // GitHub Tools
            {
                type: 'function',
                function: {
                    name: 'native__github_repos',
                    description: 'List public repositories for a user.',
                    parameters: {
                        type: 'object',
                        properties: {
                            username: { type: 'string', description: 'GitHub username' }
                        },
                        required: ['username']
                    }
                },
                _mcp: { serverName: 'native', originalName: 'github_repos' }
            }
        ];

        const errors = [];

        // 2. MCP Tools
        await Promise.all(servers.map(async (server) => {
            try {
                const client = new MCPClient(server);
                const result = await client.listTools();

                if (result && result.tools) {
                    const tools = result.tools.map(tool => ({
                        type: 'function',
                        function: {
                            name: `${server.name}__${tool.name}`, // Namespacing to avoid collisions
                            description: tool.description,
                            parameters: tool.inputSchema || {}, // MCP uses inputSchema (JSON Schema)
                        },
                        // Metadata for internal routing
                        _mcp: {
                            serverId: server._id,
                            serverName: server.name,
                            originalName: tool.name,
                        }
                    }));
                    allTools.push(...tools);
                }
            } catch (error) {
                // Log error but don't fail entire request
                console.warn(`[ToolRegistry] Failed to fetch tools from ${server.name}:`, error.message);
                errors.push({ server: server.name, error: error.message });
            }
        }));

        return { tools: allTools, errors };
    }

    /**
     * Execute a namespaced tool
     */
    static async executeTool(userId, namespacedName, args) {
        const [serverName, ...toolNameParts] = namespacedName.split('__');
        const toolName = toolNameParts.join('__'); // Rejoin in case tool name had underscores

        // Handle Native Tools
        if (serverName === 'native') {
            if (toolName === 'web_search') {
                const searchService = new SearchService(); // Use env keys if available
                return await searchService.search(args.query);
            }
            if (toolName === 'visit_page') {
                return await scraperService.visit(args.url);
            }
            if (toolName === 'fs_list') {
                return await fileSystemService.listFiles(args.dirPath);
            }
            if (toolName === 'fs_read') {
                return await fileSystemService.readFile(args.filePath);
            }
            if (toolName === 'fs_write') {
                return await fileSystemService.writeFile(args.filePath, args.content);
            }
            if (toolName === 'github_repos') {
                return await gitHubService.listRepos(args.username);
            }
            throw new Error(`Unknown native tool: ${toolName}`);
        }

        // Handle MCP Tools
        const server = await MCPServer.findOne({ userId, name: serverName, enabled: true });
        if (!server) {
            throw new Error(`MCP Server '${serverName}' not found or disabled`);
        }

        const client = new MCPClient(server);
        const result = await client.callTool(toolName, args);

        return result;
    }
}

export default ToolRegistry;
