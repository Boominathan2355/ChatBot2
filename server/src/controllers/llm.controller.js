import ProviderFactory from '../services/llm/ProviderFactory.js';
import Conversation from '../models/Conversation.model.js';
import Message from '../models/Message.model.js';
import RAGOrchestrator from '../services/agents/RAGOrchestrator.js';
import visionRouter from '../services/llm/VisionRouter.js';
import toneManager from '../services/llm/ToneManager.js';
import { extractReasoning } from '../utils/reasoningParser.js';
import path from 'path';
import fs from 'fs';

/**
 * @route   GET /api/llm/models
 * @desc    List all models for enabled providers
 * @access  Private
 */
const getModels = async (req, res, next) => {
    try {
        const providerSettings = req.user.getDecryptedSettings();
        const { provider } = req.query; // Optional filter

        let providersToFetch = ['openai', 'anthropic', 'gemini', 'ollama'];
        if (provider) {
            providersToFetch = [provider];
        }

        const modelPromises = providersToFetch.map(async p => {
            const settings = providerSettings[p];
            if (!settings || (!settings.enabled && p !== 'ollama')) return [];

            try {
                const adapter = ProviderFactory.create(p, settings);
                return await adapter.listModels();
            } catch (err) {
                console.error(`Error fetching models for ${p}:`, err.message);
                return [];
            }
        });

        const results = await Promise.all(modelPromises);
        const allModels = results.flat();

        res.status(200).json({
            success: true,
            data: allModels,
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/llm/upload-image
 * @desc    Upload image for chat
 * @access  Private
 */
const uploadImage = async (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No image uploaded' });
    }

    // Return relative path or full URL depending on client need
    // For now, returning absolute local path for VisionRouter to consume
    res.status(200).json({
        success: true,
        imagePath: req.file.path,
        filename: req.file.filename
    });
};

/**
 * @route   GET /api/llm/models
 * @desc    Execute a chat completion (non-streaming)
 * @access  Private
 */
const chat = async (req, res, next) => {
    try {
        const { provider, model, messages, options, conversationId } = req.body;
        const providerSettings = req.user.getDecryptedSettings();
        const settings = providerSettings[provider];

        if (!settings || (!settings.enabled && provider !== 'ollama')) {
            return res.status(400).json({
                success: false,
                message: `Provider ${provider} is not enabled or configured`,
            });
        }

        // 1. Get or Create conversation
        let conversation;
        if (conversationId) {
            conversation = await Conversation.findOne({ _id: conversationId, userId: req.user._id });
        }

        if (!conversation) {
            conversation = await Conversation.create({
                userId: req.user._id,
                lastProvider: provider,
                lastModel: model,
            });
        }

        // 2. Save user message
        const lastUserMessage = messages[messages.length - 1];

        // Handle Vision / Images
        const { images } = req.body;

        let processedContent = lastUserMessage.content;
        let finalImages = images;

        if (images && images.length > 0) {
            const visionResult = await visionRouter.process(lastUserMessage.content, images, model);

            if (visionResult.type === 'text_enriched') {
                // Fallback (OCR)
                processedContent = visionResult.content;
                finalImages = []; // Treat as text-only for DB storage perspective or keep images but LLM sees text
            } else if (visionResult.type === 'vision') {
                // Native Vision
                // For providers needing special format, we might adjust 'messages' here
                // But generally we pass the images to the adapter if it supports it
                // OR we construct a special message object.
                // For OpenAI, 'content' becomes an array.
                // Let's assume the Adapter handles the final formatting if we pass 'images' in options
                // Or we update the history right here.

                // For now, let's keep it simple: Controller passes 'images' in options to adapter
            }
        }

        await Message.create({
            conversationId: conversation._id,
            role: 'user',
            content: lastUserMessage.content, // Original text
            images: images || [], // Store original images
            provider,
            model,
        });

        // 3. Get history for context
        // If OCR happened, we should replace the last message content in history with enriched text
        let history = [...messages];
        if (processedContent !== lastUserMessage.content) {
            history[history.length - 1].content = processedContent;
        }

        // --- SYSTEM PROMPT INJECTION START ---
        // Priority: Conversation > User > Default
        let systemContent = conversation.systemPrompt || req.user.defaultSystemPrompt || 'You are a helpful AI assistant.';

        // Append Tone Instruction
        const activeTone = conversation.tone || req.user.defaultTone || 'default';
        const toneInstruction = toneManager.getInstruction(activeTone);
        if (toneInstruction) {
            systemContent += `\n\n[Tone Instruction]: ${toneInstruction}`;
        }

        // Ensure system prompt is the first message
        if (history.length > 0 && history[0].role !== 'system') {
            history.unshift({ role: 'system', content: systemContent });
        } else if (history.length > 0 && history[0].role === 'system') {
            // If client sent a system message, do we override it or keep it?
            // Usually backend should control system prompt for consistency.
            // Let's enforce our resolved prompt unless it's identical.
            history[0].content = systemContent;
        } else if (history.length === 0) {
            history = [{ role: 'system', content: systemContent }];
        }
        // --- SYSTEM PROMPT INJECTION END ---

        // --- RAG INTEGRATION START ---
        let result;
        const { useRAG } = options || {};

        if (useRAG) {
            const orchestrator = new RAGOrchestrator({
                userId: req.user._id,
                lastProvider: provider,
                lastModel: model,
                embeddingProvider: 'openai'
            }, providerSettings);

            const ragResult = await orchestrator.process({
                query: lastUserMessage.content,
                history,
                conversationId: conversation._id // Pass for tool auditing
            });

            if (!ragResult.fallbackToStandard) {
                result = {
                    content: ragResult.content,
                    usage: { total_tokens: 0 }, // Placeholder usage
                    citations: ragResult.citations
                };
            }
        }

        // Fallback to standard chat if RAG was bypassed or disabled
        if (!result) {
            const adapter = ProviderFactory.create(provider, settings);
            // Pass images in options for native vision adapters to handle
            result = await adapter.chat(history, { ...options, model, images: finalImages });
        }
        // --- RAG INTEGRATION END ---

        // 4. Save assistant message
        const { reasoning, content } = extractReasoning(result.content);

        await Message.create({
            conversationId: conversation._id,
            role: 'assistant',
            content: content,
            reasoning: reasoning, // Save extracted thought chain
            provider,
            model,
            usage: result.usage,
            metadata: result.citations ? { citations: result.citations } : undefined,
        });

        // 5. Update conversation state
        conversation.lastProvider = provider;
        conversation.lastModel = model;
        await conversation.save();

        res.status(200).json({
            success: true,
            data: {
                ...result,
                conversationId: conversation._id,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/llm/stream
 * @desc    Execute a streaming chat completion
 * @access  Private
 */
const stream = async (req, res, next) => {
    try {
        const { provider, model, messages, options, conversationId } = req.body;
        const providerSettings = req.user.getDecryptedSettings();
        const settings = providerSettings[provider];

        if (!settings || (!settings.enabled && provider !== 'ollama')) {
            return res.status(400).json({
                success: false,
                message: `Provider ${provider} is not enabled or configured`,
            });
        }

        // 1. Get or Create conversation
        let conversation;
        if (conversationId) {
            conversation = await Conversation.findOne({ _id: conversationId, userId: req.user._id });
        }

        if (!conversation) {
            conversation = await Conversation.create({
                userId: req.user._id,
                lastProvider: provider,
                lastModel: model,
            });
        }

        // 2. Save user message
        const lastUserMessage = messages[messages.length - 1];
        await Message.create({
            conversationId: conversation._id,
            role: 'user',
            content: lastUserMessage.content,
            provider,
            model,
        });

        // --- SYSTEM PROMPT INJECTION START ---
        let history = [...messages];
        let systemContent = conversation.systemPrompt || req.user.defaultSystemPrompt || 'You are a helpful AI assistant.';

        // Append Tone Instruction
        const activeTone = conversation.tone || req.user.defaultTone || 'default';
        const toneInstruction = toneManager.getInstruction(activeTone);
        if (toneInstruction) {
            systemContent += `\n\n[Tone Instruction]: ${toneInstruction}`;
        }

        if (history.length > 0 && history[0].role !== 'system') {
            history.unshift({ role: 'system', content: systemContent });
        } else if (history.length > 0 && history[0].role === 'system') {
            history[0].content = systemContent;
        } else if (history.length === 0) {
            history = [{ role: 'system', content: systemContent }];
        }
        // --- SYSTEM PROMPT INJECTION END ---

        const adapter = ProviderFactory.create(provider, settings);

        // Set headers for SSE
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const stream = adapter.streamChat(messages, { ...options, model });

        let fullContent = '';
        for await (const chunk of stream) {
            if (chunk.content) {
                fullContent += chunk.content;
            }
            res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }

        // 3. Save assistant message after stream ends
        const { reasoning, content } = extractReasoning(fullContent);

        await Message.create({
            conversationId: conversation._id,
            role: 'assistant',
            content: content,
            reasoning: reasoning,
            provider,
            model,
        });

        // 4. Update conversation state
        conversation.lastProvider = provider;
        conversation.lastModel = model;
        await conversation.save();

        res.write(`data: ${JSON.stringify({ done: true, conversationId: conversation._id })}\n\n`);
        res.end();
    } catch (error) {
        console.error('Streaming error:', error);
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
    }
};

/**
 * @route   PUT /api/llm/settings
 * @desc    Update per-user provider settings
 * @access  Private
 */
const updateSettings = async (req, res, next) => {
    try {
        const { provider, settings } = req.body;

        if (!req.user.providerSettings[provider]) {
            return res.status(400).json({
                success: false,
                message: `Invalid provider: ${provider}`,
            });
        }

        // Merge settings
        req.user.providerSettings[provider] = {
            ...req.user.providerSettings[provider].toObject(),
            ...settings,
        };

        await req.user.save();

        res.status(200).json({
            success: true,
            message: `${provider} settings updated`,
            data: req.user.providerSettings[provider],
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   POST /api/llm/validate
 * @desc    Validate provider connectivity
 * @access  Private
 */
const validateProvider = async (req, res, next) => {
    try {
        const { provider, baseURL, apiKey } = req.body;

        const adapter = ProviderFactory.create(provider, { baseURL, apiKey });

        let isValid = false;
        if (provider === 'ollama') {
            isValid = await adapter.validateConnection();
        } else {
            // For other providers, listing models is a good validation
            try {
                await adapter.listModels();
                isValid = true;
            } catch (err) {
                isValid = false;
            }
        }

        res.status(200).json({
            success: true,
            data: { isValid },
        });
    } catch (error) {
        next(error);
    }
};

export { getModels, chat, stream, updateSettings, validateProvider, uploadImage };
