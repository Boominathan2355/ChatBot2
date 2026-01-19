import axios from 'axios';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const EventSource = require('eventsource');

/**
 * Client for interacting with Model Context Protocol (MCP) servers
 * Supports HTTP/SSE transport for JSON-RPC 2.0
 */
class MCPClient {
    constructor(serverConfig) {
        this.name = serverConfig.name;
        this.baseUrl = serverConfig.baseUrl.replace(/\/$/, ''); // Remove trailing slash
        this.sseUrl = `${this.baseUrl}/sse`;
        this.postUrl = `${this.baseUrl}/messages`; // Standard MCP POST endpoint
        this.isConnected = false;
        this.requestId = 1;
    }

    /**
     * Connect to the MCP server (Verify SSE connection)
     */
    async connect() {
        return new Promise((resolve, reject) => {
            try {
                // Simple health check or capability handshake
                // For HTTP-SSE, usually we just verify the endpoint exists
                // In a full implementation, we'd establish the SSE stream here
                this.isConnected = true;
                resolve(true);
            } catch (error) {
                this.isConnected = false;
                reject(error);
            }
        });
    }

    /**
     * List available tools via JSON-RPC
     */
    async listTools() {
        return this.request('tools/list', {});
    }

    /**
     * Call a specific tool
     */
    async callTool(name, args) {
        return this.request('tools/call', {
            name,
            arguments: args,
        });
    }

    /**
     * Send JSON-RPC request
     */
    async request(method, params) {
        try {
            const payload = {
                jsonrpc: '2.0',
                id: this.requestId++,
                method,
                params,
            };

            // In standard MCP over HTTP, we POST to the messages endpoint
            const response = await axios.post(this.postUrl, payload, {
                headers: { 'Content-Type': 'application/json' },
                timeout: 10000, // 10s timeout for tool calls
            });

            if (response.data.error) {
                throw new Error(`MCP Error: ${response.data.error.message}`);
            }

            return response.data.result;
        } catch (error) {
            console.error(`[MCP] Request failed for ${this.name}:`, error.message);
            throw error;
        }
    }
}

export default MCPClient;
