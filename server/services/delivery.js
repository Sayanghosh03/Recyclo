import mongoose from 'mongoose';
import { getPincodeCount, lookupPincode } from 'india-post-pincode';

const Exclusion = mongoose.model('DeliveryExclusion', new mongoose.Schema({
    _id: String, updatedBy: mongoose.Schema.Types.ObjectId,
}, { timestamps: true }));

const area = pin => typeof pin === 'string' && /^[1-9]\d{5}$/.test(pin) && lookupPincode(pin);

export async function deliveryStatus(pin) {
    const office = area(pin);
    if (!office) return { available: false, message: 'Delivery unavailable. Enter a valid six-digit Indian PIN code or try another location.' };
    if (await Exclusion.exists({ _id: pin })) {
        return { available: false, message: 'Delivery is currently unavailable to ' + pin + '. Try another PIN code.' };
    }
    return { available: true, message: 'Delivery available in ' + office.district + ', ' + office.state + '.' };
}

export async function checkDelivery(req, res) {
    res.set('Cache-Control', 'no-store').json(await deliveryStatus(req.params.pin));
}

export async function coverage(req, res) {
    const paused = await Exclusion.find().sort('_id').lean();
    res.set('Cache-Control', 'no-store').json({
        total: getPincodeCount(), paused: paused.map(({ _id }) => ({ pin: _id, district: area(_id)?.district })),
    });
}

export async function changeCoverage(req, res) {
    const { pins, pause } = req.body ?? {};
    if (!Array.isArray(pins) || !pins.length || pins.length > 500 || typeof pause !== 'boolean')
        return res.status(400).json({ message: 'Enter between 1 and 500 Indian PIN codes.' });
    const invalid = pins.filter(pin => !area(pin));
    if (invalid.length) return res.status(400).json({ message: 'Unknown Indian PIN codes — ' + invalid.slice(0, 8).join(', ') });
    if (pause) await Exclusion.bulkWrite([...new Set(pins)].map(_id => ({
        updateOne: { filter: { _id }, update: { $set: { updatedBy: req.user.id } }, upsert: true },
    })));
    else await Exclusion.deleteMany({ _id: { $in: pins } });
    return coverage(req, res);
}
