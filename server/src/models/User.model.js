import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [8, 'Password must be at least 8 characters'],
            select: false,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        name: {
            type: String,
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        defaultSystemPrompt: {
            type: String,
            default: 'You are a helpful AI assistant.',
            trim: true,
        },
        customInstructions: {
            whatIDo: { type: String, default: '' },
            howToRespond: { type: String, default: '' },
        },
        defaultTone: {
            type: String,
            default: 'default',
            enum: ['default', 'formal', 'casual', 'technical', 'creative', 'concise', 'funny'],
        },
        refreshTokens: [
            {
                token: String,
                createdAt: {
                    type: Date,
                    default: Date.now,
                    expires: 60 * 60 * 24 * 7, // 7 days TTL
                },
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
        providerSettings: {
            openai: {
                apiKey: String,
                enabled: { type: Boolean, default: false },
            },
            anthropic: {
                apiKey: String,
                enabled: { type: Boolean, default: false },
            },
            gemini: {
                apiKey: String,
                enabled: { type: Boolean, default: false },
            },
            ollama: {
                baseURL: { type: String, default: 'http://localhost:11434' },
                enabled: { type: Boolean, default: true },
            },
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform: (_doc, ret) => {
                delete ret.password;
                delete ret.refreshTokens;
                delete ret.__v;
                // Never return raw API keys in JSON unless explicitly requested/decrypted elsewhere for specific purpose
                // We'll mask them here just in case
                if (ret.providerSettings) {
                    for (const key in ret.providerSettings) {
                        if (ret.providerSettings[key].apiKey) {
                            ret.providerSettings[key].apiKey = '********';
                        }
                    }
                }
                return ret;
            },
        },
    }
);

// Encryption Helpers
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default_secret_key_32_bytes_long!'; // Must be 32 chars
const IV_LENGTH = 16;

function encrypt(text) {
    if (!text) return text;
    // ensure key is 32 bytes
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest('base64').substring(0, 32);

    let iv = crypto.randomBytes(IV_LENGTH);
    let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
    if (!text || text.indexOf(':') === -1) return text; // Not encrypted or invalid
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest('base64').substring(0, 32);

    let textParts = text.split(':');
    let iv = Buffer.from(textParts.shift(), 'hex');
    let encryptedText = Buffer.from(textParts.join(':'), 'hex');
    let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
}

// Hash password before saving & Encrypt API Keys
userSchema.pre('save', async function (next) {
    // Password
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
    }

    // Encrypt API Keys if modified
    if (this.isModified('providerSettings')) {
        const providers = ['openai', 'anthropic', 'gemini'];
        for (const p of providers) {
            if (this.providerSettings[p]?.apiKey && !this.providerSettings[p].apiKey.includes(':')) {
                this.providerSettings[p].apiKey = encrypt(this.providerSettings[p].apiKey);
            }
        }
    }
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Decrypt Settings Method (Use this when passing to LLM Factory)
userSchema.methods.getDecryptedSettings = function () {
    const settings = this.providerSettings ? this.providerSettings.toObject() : {};
    const providers = ['openai', 'anthropic', 'gemini'];

    for (const p of providers) {
        if (settings[p]?.apiKey) {
            try {
                settings[p].apiKey = decrypt(settings[p].apiKey);
            } catch (e) {
                console.error(`Failed to decrypt key for ${p}`, e);
                settings[p].apiKey = '';
            }
        }
    }
    return settings;
};

// Add refresh token
userSchema.methods.addRefreshToken = function (token) {
    // Keep only last 5 refresh tokens per user
    if (this.refreshTokens.length >= 5) {
        this.refreshTokens.shift();
    }
    this.refreshTokens.push({ token });
    return this.save();
};

// Remove refresh token
userSchema.methods.removeRefreshToken = function (token) {
    this.refreshTokens = this.refreshTokens.filter(rt => rt.token !== token);
    return this.save();
};

// Clear all refresh tokens (logout from all devices)
userSchema.methods.clearRefreshTokens = function () {
    this.refreshTokens = [];
    return this.save();
};

const User = mongoose.model('User', userSchema);

export default User;
