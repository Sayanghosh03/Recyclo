import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Product from '../models/Product.js';
import seedCatalogue from '../services/seedCatalogue.js';

try {
    await connectDatabase();
    await seedCatalogue();
    console.log(`Catalogue ready in ${mongoose.connection.name} (${await Product.countDocuments()} products).`);
} finally {
    await mongoose.disconnect();
}
