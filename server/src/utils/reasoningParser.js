/**
 * Extracts reasoning content from <think> tags.
 * Common in generic reasoning models (e.g., DeepSeek-R1).
 * 
 * @param {string} text 
 * @returns {object} { reasoning, content }
 */
export const extractReasoning = (text) => {
    if (!text) return { reasoning: null, content: '' };

    // Match <think>...</think> (dotAll mode /s)
    const thinkRegex = /<think>(.*?)<\/think>/s;
    const match = thinkRegex.exec(text);

    if (match) {
        return {
            reasoning: match[1].trim(),
            content: text.replace(match[0], '').trim()
        };
    }

    return {
        reasoning: null,
        content: text
    };
};
