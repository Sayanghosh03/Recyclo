import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    mobile: {
        type: String,
        required() { return this.role !== 'admin'; },
        unique: true,
        sparse: true,
        trim: true
    },
    
    passwordHash: {
        type: String,
        required() { return !this.firebaseIdentity && !this.localAdmin; },
    },
    localAdmin: { type: Boolean, default: false },
    credentialVersion: { type: Number, default: 0 },
    firebaseIdentity: { type: String, unique: true, sparse: true },

    accountType: {
        type: String,
        enum: ['individual', 'business'],
        default: 'individual'
    },

    companyName: {
        type: String,
        trim: true,
        default: ''
    },

    address: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ''
    },

    deliveryContact: {
        name: String,
        email: String,
        phone: String,
        pinCode: String,
    },

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
