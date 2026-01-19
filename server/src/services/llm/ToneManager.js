class ToneManager {
    constructor() {
        this.tones = {
            default: {
                id: 'default',
                name: 'Default',
                instruction: '',
            },
            formal: {
                id: 'formal',
                name: 'Formal',
                instruction: 'Use professional, academic language. Avoid slang, contractions, and casual expressions. Maintain a respectful and objective tone.',
            },
            casual: {
                id: 'casual',
                name: 'Casual',
                instruction: 'Be friendly, conversational, and relaxed. Use natural language, idioms, and faster pacing. Feel free to use emojis where appropriate.',
            },
            technical: {
                id: 'technical',
                name: 'Technical',
                instruction: 'Be precise, detailed, and technically accurate. Use correct terminology and jargon where relevant. Focus on facts, logic, and implementation details.',
            },
            creative: {
                id: 'creative',
                name: 'Creative',
                instruction: 'Be imaginative, descriptive, and engaging. Use frequent metaphors, varied sentence structures, and vivid imagery. Prioritize storytelling and flair.',
            },
            concise: {
                id: 'concise',
                name: 'Concise',
                instruction: 'Be extremely brief and to the point. Omit unnecessary pleasantries and elaboration. Use bullet points or short sentences. Prioritize density of information.',
            },
            funny: {
                id: 'funny',
                name: 'Humorous',
                instruction: 'Be witty, sarcastic, or humorous. Incorporate jokes or lighthearted comments where possible, but still answer the core query.',
            }
        };
    }

    /**
     * Get instruction for a specific tone
     * @param {string} toneId 
     * @returns {string}
     */
    getInstruction(toneId) {
        const tone = this.tones[toneId?.toLowerCase()];
        return tone ? tone.instruction : '';
    }

    /**
     * Get list of available tones
     * @returns {Array}
     */
    getAvailableTones() {
        return Object.values(this.tones).map(t => ({ id: t.id, name: t.name }));
    }
}

export default new ToneManager();
