import Product from '../models/Product.js';

export default async function seedCatalogue() {
    if (await Product.countDocuments()) return;

    await Product.insertMany([
        { name: 'Recovered Copper', category: 'Copper', description: 'Sorted, clean and ready for use', price: 820, unit: 'kg', image: 'copper.webp', stock: 100 },
        { name: 'Recycled Plastic (Pellets)', category: 'Plastic', description: 'Processed plastic for manufacturing', price: 62, unit: 'kg', image: 'plastic.webp', stock: 500 },
        { name: 'Recovered Aluminium', category: 'Aluminium', description: 'Aluminium scrap, sorted by grade', price: 210, unit: 'kg', image: 'aluminium.webp', stock: 250 },
        { name: 'Electronic Components', category: 'E-Waste', description: 'Selected boards and reusable parts', price: 78, unit: 'kg', image: 'electronics.webp', stock: 80 },
    ]);
}
