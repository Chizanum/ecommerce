import mongoose from 'mongoose';

const appConfigSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true }, // e.g., 'home_hero'
    value: { type: mongoose.Schema.Types.Mixed, required: true } // Flexible payload
}, { timestamps: true });

export const AppConfig = mongoose.model('AppConfig', appConfigSchema);
