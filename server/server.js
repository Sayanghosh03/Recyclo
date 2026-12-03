import app from './app.js';
import { connectDatabase } from './config/db.js';
import { port } from './config/env.js';
import seedCatalogue from './services/seedCatalogue.js';

try {
    await connectDatabase();
    await seedCatalogue();
    app.listen(port, () => console.log(`Recyclo API listening on http://localhost:${port}`));
} catch (error) {
    console.error('Could not initialize MongoDB:', error.message);
    console.error('Set MONGO_URI in .env and ensure MongoDB is running.');
    process.exit(1);
}
