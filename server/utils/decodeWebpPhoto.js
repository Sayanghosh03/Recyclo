const photoPattern = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/;

export default function decodeWebpPhoto(value) {
    if (typeof value !== 'string' || value.length > 176000) return null;
    const match = photoPattern.exec(value);
    if (!match) return null;
    const bytes = Buffer.from(match[1], 'base64');
    const chunk = bytes.toString('ascii', 12, 16);
    if (bytes.length < 20 || bytes.length > 130000 || bytes.toString('ascii', 0, 4) !== 'RIFF' ||
        bytes.toString('ascii', 8, 12) !== 'WEBP' || !['VP8 ', 'VP8L', 'VP8X'].includes(chunk) ||
        bytes.readUInt32LE(4) + 8 !== bytes.length) return null;
    return bytes;
}
