/*import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    address: { type: String, trim: true, maxlength: 500, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
*/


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
        required: true,
        unique: true,
        sparse: true,
        trim: true
    },
    
    passwordHash: {
        type: String,
        required() { return !this.firebaseIdentity; },
    },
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

    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
