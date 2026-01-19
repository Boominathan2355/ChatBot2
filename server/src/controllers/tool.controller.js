import ToolExecution from '../models/ToolExecution.model.js';
import ToolRegistry from '../services/mcp/ToolRegistry.js';

/**
 * @route   POST /api/tools/execute
 * @desc    Approve and execute a pending tool call
 * @access  Private
 */
export const executeTool = async (req, res, next) => {
    try {
        const { executionId } = req.body;

        const execution = await ToolExecution.findOne({
            _id: executionId,
            userId: req.user._id,
        });

        if (!execution) {
            return res.status(404).json({ success: false, message: 'Execution not found' });
        }

        if (execution.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Execution is not pending' });
        }

        // Execute logic
        try {
            console.log(`[ToolController] Approving and executing ${execution.toolName}...`);
            const result = await ToolRegistry.executeTool(req.user._id, execution.toolName, execution.arguments);

            execution.status = 'completed';
            execution.result = result;
            execution.approvedAt = new Date();
            execution.executedAt = new Date();
            await execution.save();

            res.status(200).json({
                success: true,
                data: execution,
                result: result
            });
        } catch (err) {
            execution.status = 'failed';
            execution.error = err.message;
            await execution.save();
            throw err;
        }

    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/tools/reject
 * @desc    Reject a pending tool call
 * @access  Private
 */
export const rejectTool = async (req, res, next) => {
    try {
        const { executionId } = req.body;

        const execution = await ToolExecution.findOneAndUpdate(
            { _id: executionId, userId: req.user._id, status: 'pending' },
            { status: 'rejected' },
            { new: true }
        );

        if (!execution) {
            return res.status(404).json({ success: false, message: 'Execution not found or not pending' });
        }

        res.status(200).json({ success: true, message: 'Tool execution rejected' });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/tools/pending
 * @desc    List pending tool approvals
 * @access  Private
 */
export const getPendingTools = async (req, res, next) => {
    try {
        const pending = await ToolExecution.find({
            userId: req.user._id,
            status: 'pending'
        }).sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: pending });
    } catch (error) {
        next(error);
    }
};
