import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';

const rawMaterialCategories = ['Metals', 'Copper', 'Aluminium', 'Other Metals', 'Plastic'];

function cleanText(value) {
    return typeof value === 'string' ? value.trim() : '';
}

export async function requestBulkQuote(req, res, next) {
    try {
        const fields = req.body ?? {};
        const name = cleanText(fields.name);
        const email = cleanText(fields.email);
        const organization = cleanText(fields.organization);
        const message = cleanText(fields.message);
        const { productId, quantity } = fields;
        const kilograms = typeof quantity === 'number' || typeof quantity === 'string' ? Number(quantity) : NaN;

        if (!name || name.length > 160 || !organization || organization.length > 160 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
            !Number.isFinite(kilograms) || kilograms <= 0 || message.length > 1200) {
            return res.status(400).json({ message: 'Enter your name, work email, organization and a positive quantity in kilograms.' });
        }
        if (typeof productId !== 'string' || !mongoose.isObjectIdOrHexString(productId)) {
            return res.status(400).json({ message: 'Select a raw material from the current catalogue.' });
        }

        const material = await Product.findOne({
            _id: productId,
            active: true,
            department: { $in: ['raw-materials', null] },
            category: { $in: rawMaterialCategories },
            unit: { $in: ['kg', null] },
        }).select('name').lean();
        if (!material) {
            return res.status(400).json({ message: 'That product is unavailable for bulk supply. Choose a recovered raw material.' });
        }

        const request = await Request.create({
            customer: req.customerId,
            type: 'quotation',
            reference: reference('QT'),
            name, email, organization, message,
            material: material.name,
            quantity: `${kilograms} kg`,
        });
        res.status(201).json({ reference: request.reference, status: request.status });
    } catch (error) {
        next(error);
    }
}
