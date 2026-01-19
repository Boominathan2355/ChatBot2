/**
 * Utility to parse Ollama model metadata and detect capabilities
 */
const parseOllamaCapabilities = (model) => {
    const name = model.name.toLowerCase();
    const details = model.details || {};
    const families = details.families || [];

    // Detect Vision
    // Ollama vision models usually have 'vision' family or are known vision models like 'llava'
    const isVision = families.includes('vision') ||
        name.includes('vision') ||
        name.includes('llava') ||
        name.includes('moondream');

    // Detect Thinking
    // Models like deepseek-r1 or specifically tagged models
    const isThinking = name.includes('deepseek-r1') ||
        name.includes('thought') ||
        name.includes('thinking');

    // Detect Tool-Capable
    // Many newer models support tools, often indicated by specific families or tags
    const isToolCapable = families.includes('tools') ||
        name.includes('qwen') ||
        name.includes('llama3.1') ||
        name.includes('llama3.2') ||
        name.includes('mistral-nemo');

    return {
        vision: isVision,
        thinking: isThinking,
        tools: isToolCapable,
    };
};

export { parseOllamaCapabilities };
