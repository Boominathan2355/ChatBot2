import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            index: true,
        },
        data: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
        status: {
            type: String,
            enum: ['waiting', 'active', 'completed', 'failed'],
            default: 'waiting',
            index: true,
        },
        progress: {
            type: Number,
            default: 0,
        },
        error: {
            type: String,
        },
        result: {
            type: mongoose.Schema.Types.Mixed,
        },
        attempts: {
            type: Number,
            default: 0,
        },
        maxAttempts: {
            type: Number,
            default: 3,
        },
        processAfter: {
            type: Date,
            default: Date.now,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

// Index for fetching pending jobs efficiently
jobSchema.index({ status: 1, processAfter: 1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;
