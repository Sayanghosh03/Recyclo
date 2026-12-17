import mongoose from 'mongoose';
import developmentRecords from './developmentRecords.js';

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

    profilePhoto: String,
    addresses: [{ label: String, name: String, phone: String, email: String, pinCode: String, address: String }],
    methods: [{ kind: String, ending: String }],
    transactions: [{ kind: String, reference: String, relatedReference: String, amount: Number, date: Date, status: String }],
    preferences: { offers: Boolean, orders: Boolean, pickups: Boolean },
    workspace: {
        name: String, email: String, phone: String, compact: Boolean, impact: Boolean,
        stock: Boolean, orders: Boolean, tickets: Boolean, pickups: Boolean,
    },
    securityEvents: [{ title: String, date: Date }],
    passwordChangedAt: Date,
    secondFactor: { type: String, select: false },
    lastOtpStep: { type: Number, select: false },
    recoveryHashes: { type: [String], select: false },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, { timestamps: true });

userSchema.plugin(developmentRecords);
export default mongoose.model('User', userSchema);
