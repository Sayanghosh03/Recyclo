import Request from '../models/Request.js';
import { reference } from '../utils/requestReference.js';
import decodeWebpPhoto from '../utils/decodeWebpPhoto.js';

const wasteCategories = ['Computers & Laptops', 'Mobile Devices', 'Electronic Components', 'Other Electronics'];
const itemConditions = ['Working', 'Damaged', 'Not Working'];

export async function requestValuation(req, res, next) {
    const {
        material, productName, brandModel, deviceCondition, quantity, address, pinCode, phone, message,
        photos: submittedPhotos = [],
    } = req.body ?? {};
    const category = typeof material === 'string' ? material.trim() : '';
    const product = typeof productName === 'string' ? productName.trim() : '';
    const brand = typeof brandModel === 'string' ? brandModel.trim() : '';
    const count = typeof quantity === 'string' || typeof quantity === 'number' ? Number(quantity) : NaN;
    const pickupAddress = typeof address === 'string' ? address.trim() : '';
    const contactNumber = typeof phone === 'string' ? phone.trim() : '';
    const description = typeof message === 'string' ? message.trim() : '';
    const validPhone = /^[0-9+()\s.-]{7,20}$/.test(contactNumber);
    const validMessage = message === undefined || (typeof message === 'string' && description.length <= 1200);
    const validBrand = brandModel === undefined || (typeof brandModel === 'string' && brand.length <= 160);

    if (!wasteCategories.includes(category) || !product || product.length > 160 ||
        !itemConditions.includes(deviceCondition) || !Number.isSafeInteger(count) || count < 1 ||
        !validBrand || !pickupAddress || pickupAddress.length > 500 ||
        typeof pinCode !== 'string' || !/^[0-9]{6}$/.test(pinCode) ||
        !validPhone || !validMessage || !Array.isArray(submittedPhotos) || submittedPhotos.length > 3) {
        return res.status(400).json({ message: 'Enter a valid category, product, condition, quantity, pickup address, 6-digit PIN code and contact number.' });
    }

    const photos = submittedPhotos.map(decodeWebpPhoto);
    if (photos.some(photo => !photo)) {
        return res.status(400).json({ message: 'Upload up to three valid JPEG, PNG or WebP product photos.' });
    }

    try {
        const created = await Request.create({
            type: 'valuation',
            topic: 'Sell E-Waste',
            reference: reference('VAL'),
            status: 'submitted',
            material: category,
            productName: product,
            brandModel: brand,
            deviceCondition,
            quantity: String(count),
            address: pickupAddress,
            pinCode,
            phone: contactNumber,
            message: description,
            photos,
        });
        res.status(201).json({ reference: created.reference, status: created.status, message: 'Valuation request received.' });
    } catch (error) {
        next(error);
    }
}

export async function requestElectronicsValuation(req, res, next) {
    const { material, deviceCondition, quantity, pinCode, phone, message } = req.body ?? {};
    const validDevice = ['Laptop', 'Smartphone', 'Tablet', 'Desktop computer', 'Other electronics'].includes(material);
    const validCondition = ['Working', 'Repairable'].includes(deviceCondition);
    const count = typeof quantity === 'string' || typeof quantity === 'number' ? Number(quantity) : NaN;
    const contactNumber = typeof phone === 'string' ? phone.trim() : '';

    if (!validDevice || !validCondition || !Number.isSafeInteger(count) || count < 1 ||
        typeof pinCode !== 'string' || !/^[0-9]{6}$/.test(pinCode) || !contactNumber ||
        (message !== undefined && (typeof message !== 'string' || message.length > 1200))) {
        return res.status(400).json({ message: 'Choose a device and condition, and enter a quantity, 6-digit PIN code and phone number.' });
    }

    try {
        const valuation = await Request.create({
            type: 'valuation', topic: 'Sell electronics', reference: reference('EL'),
            material, deviceCondition, quantity: String(count), pinCode, phone: contactNumber, message,
        });
        res.status(201).json({ reference: valuation.reference, status: valuation.status });
    } catch (error) {
        next(error);
    }
}
