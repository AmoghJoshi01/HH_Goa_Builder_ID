import { put } from '@vercel/blob';
import { kv } from '@vercel/kv';

export default async function handler(req, res) {
    // Add CORS headers
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { image, name } = req.body;

        if (!image) {
            return res.status(400).json({ error: 'Missing image data' });
        }

        // Generate a random unique ID for sharing (8 character base36 string)
        const shareId = Math.random().toString(36).substring(2, 10);

        // Convert base64 image data url to buffer
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');

        // Upload image to Vercel Blob
        const blob = await put(`badges/hh-goa-2026-${shareId}.png`, buffer, {
            contentType: 'image/png',
            access: 'public',
        });

        // Store mapping in Vercel KV (expires in 30 days to save space)
        await kv.set(`share:${shareId}`, {
            imageUrl: blob.url,
            name: name || 'Anonymous Builder'
        }, { ex: 30 * 24 * 60 * 60 }); // 30 days in seconds

        return res.status(200).json({ shareId });
    } catch (error) {
        console.error('Error sharing image:', error);
        return res.status(500).json({ error: 'Failed to share image' });
    }
}
