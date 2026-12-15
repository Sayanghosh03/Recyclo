export default async function encodePhoto(file, { maxDimension = 760 } = {}) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8_000_000) {
        throw new Error('Choose JPEG, PNG or WebP photos under 8 MB each.');
    }

    const bitmap = await createImageBitmap(file);
    try {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('This photo could not be prepared. Choose another image.');
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

        for (const quality of [.84, .68, .48, .25]) {
            const url = canvas.toDataURL('image/webp', quality);
            if (url.startsWith('data:image/webp;') && url.length < 173_000) return url;
        }
        throw new Error('This photo is too detailed to upload. Choose a smaller image.');
    } finally {
        bitmap.close();
    }
}
