import mongoose from 'mongoose';

const rememberedSessionSchema = new mongoose.Schema({
    device: String,
    createdAt: { type: Date, default: Date.now },
    digest: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, required: true },
    scope: { type: String, enum: ['customer', 'admin'], required: true },
    credentialVersion: { type: Number, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.model('RememberedSession', rememberedSessionSchema);
