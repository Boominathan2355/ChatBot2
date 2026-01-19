import MCPServer from '../models/MCPServer.model.js';
import ToolRegistry from '../services/mcp/ToolRegistry.js';

/**
 * @route   POST /api/mcp/servers
 * @desc    Register a new MCP server
 * @access  Private
 */
export const addServer = async (req, res, next) => {
    try {
        const { name, baseUrl, type } = req.body;

        // Validate simple URL
        try {
            new URL(baseUrl);
        } catch {
            return res.status(400).json({ success: false, message: 'Invalid URL format' });
        }

        const server = await MCPServer.create({
            userId: req.user._id,
            name,
            baseUrl,
            type,
        });

        res.status(201).json({ success: true, data: server });
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ success: false, message: 'Server with this name already exists' });
        } else {
            next(error);
        }
    }
};

/**
 * @route   GET /api/mcp/servers
 * @desc    List all MCP servers
 * @access  Private
 */
export const listServers = async (req, res, next) => {
    try {
        const servers = await MCPServer.find({ userId: req.user._id });
        res.status(200).json({ success: true, data: servers });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/mcp/tools
 * @desc    List all discovered tools across servers
 * @access  Private
 */
export const listTools = async (req, res, next) => {
    try {
        const { tools, errors } = await ToolRegistry.getTools(req.user._id);

        res.status(200).json({
            success: true,
            data: tools,
            warnings: errors.length > 0 ? errors : undefined
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   delete /api/mcp/servers/:id
 * @desc    Remove an MCP server
 * @access  Private
 */
export const removeServer = async (req, res, next) => {
    try {
        await MCPServer.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        res.status(200).json({ success: true, message: 'Server removed' });
    } catch (error) {
        next(error);
    }
};
