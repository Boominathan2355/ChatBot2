import BaseAgent from './BaseAgent.js';
import ToolRegistry from '../mcp/ToolRegistry.js';
import ToolExecution from '../../models/ToolExecution.model.js';

/**
 * Tool Decision Agent
 * Decides if a tool should be used to answer the query.
 */
class ToolAgent extends BaseAgent {
    constructor(config) {
        super(config);
    }

    /**
     * Execute with tool detection
     */
    async execute({ query, history = [], userId, conversationId }) {
        // 1. Fetch available tools
        const { tools } = await ToolRegistry.getTools(userId);

        if (tools.length === 0) {
            return { usedTool: false, content: null };
        }

        const messages = [
            ...history.slice(-3),
            { role: 'user', content: query }
        ];

        // 2. Call LLM with tools
        const response = await this.callLLM(messages, {
            tools: tools,
            tool_choice: 'auto',
        });

        const toolCalls = response.tool_calls;

        if (!toolCalls || toolCalls.length === 0) {
            return { usedTool: false, content: response.content }; // LLM decided not to use tools
        }

        // 3. Execute Tools
        const toolResults = [];
        for (const call of toolCalls) {
            try {
                const fnName = call.function.name;
                const args = JSON.parse(call.function.arguments);

                // Find tool definition to check sensitivity
                const toolDef = tools.find(t => t.function.name === fnName);
                const isSensitive = toolDef?._mcp?.sensitive || false;

                if (isSensitive) {
                    console.log(`[ToolAgent] Sensitive tool detected: ${fnName}. Pausing for approval.`);

                    // Create Pending Execution
                    const execution = await ToolExecution.create({
                        userId,
                        conversationId: conversationId,
                        toolName: fnName,
                        arguments: args,
                        status: 'pending',
                        requiresApproval: true
                    });

                    // Create Notification
                    try {
                        const Notification = (await import('../../models/Notification.model.js')).default;
                        await Notification.create({
                            userId,
                            type: 'tool_approval',
                            title: 'Tool Approval Required',
                            message: `Agent wants to use ${fnName}.`,
                            link: `/tools/review/${execution._id}`,
                            metadata: { executionId: execution._id }
                        });
                    } catch (err) {
                        console.error('[ToolAgent] Failed to create notification:', err);
                    }

                    toolResults.push({
                        tool_call_id: call.id,
                        role: 'tool',
                        name: fnName,
                        content: JSON.stringify({
                            status: 'pending_approval',
                            executionId: execution._id,
                            message: `Tool execution paused. Approval required for ${fnName}.`
                        }),
                        isPending: true // Flag for Orchestrator
                    });
                    continue;
                }

                console.log(`[ToolAgent] Executing ${fnName}...`);
                const result = await ToolRegistry.executeTool(userId, fnName, args);

                toolResults.push({
                    tool_call_id: call.id,
                    role: 'tool',
                    name: fnName,
                    content: JSON.stringify(result),
                });

                // Log successful automatic execution
                // We could also store this in ToolExecution as 'completed' auto-approved
            } catch (error) {
                console.error(`[ToolAgent] Tool execution failed:`, error);
                toolResults.push({
                    tool_call_id: call.id,
                    role: 'tool',
                    name: call.function.name,
                    content: JSON.stringify({ error: error.message }),
                });
            }
        }

        // 4. Return results (caller will need to start Final Synthesis with these results)
        return {
            usedTool: true,
            toolCalls: toolCalls,
            toolResults: toolResults,
        };
    }
}

export default ToolAgent;
