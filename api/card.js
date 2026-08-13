import { Redis } from '@upstash/redis';

// Initialize Upstash Redis client with support for both Vercel KV and direct Upstash credentials
const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '',
    token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '',
});

export default async function handler(req, res) {
    const { id } = req.query;

    if (!id) {
        res.setHeader('Content-Type', 'text/html');
        return res.status(200).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <script>window.location.href = "/";</script>
            </head>
            <body>Redirecting...</body>
            </html>
        `);
    }

    try {
        // Verify database credentials exist
        if (!process.env.UPSTASH_REDIS_REST_URL && !process.env.KV_REST_API_URL) {
            throw new Error('Database credentials (KV or Upstash Redis) are missing in environment variables.');
        }

        // Retrieve dynamic image URL from Redis
        const shareData = await redis.get(`share:${id}`);

        if (!shareData || !shareData.imageUrl) {
            // Redirect to home page if ID not found
            res.setHeader('Content-Type', 'text/html');
            return res.status(200).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <script>window.location.href = "/";</script>
                </head>
                <body>Redirecting...</body>
                </html>
            `);
        }

        const imageUrl = shareData.imageUrl;
        const name = shareData.name;

        // Render HTML with dynamic OpenGraph and Twitter tags
        res.setHeader('Content-Type', 'text/html');
        return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HH Goa 2026 | Builder Profile - ${name}</title>
    
    <!-- OpenGraph / Facebook Previews -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="HH Goa 2026 Builder Card - ${name}">
    <meta property="og:description" content="Check out my customized Builder ID Card for Hacker House Goa 2026! Let's build! 🌊🚀">
    <meta property="og:image" content="${imageUrl}">
    
    <!-- Twitter Previews -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="HH Goa 2026 Builder Card - ${name}">
    <meta name="twitter:description" content="Check out my customized Builder ID Card for Hacker House Goa 2026! Let's build! 🌊🚀">
    <meta name="twitter:image" content="${imageUrl}">

    <!-- Immediate Redirect for Human Visitors -->
    <script>
        setTimeout(() => {
            window.location.href = "/";
        }, 80);
    </script>
</head>
<body style="background:#FAF5D6; font-family:sans-serif; display:flex; justify-content:center; align-items:center; height:100vh; margin:0;">
    <div style="text-align:center; color:#0A243F; padding:2rem;">
        <h2>Redirecting you to the generator...</h2>
        <p>If you are not redirected, <a href="/" style="color:#D9267C; font-weight:bold;">click here</a>.</p>
    </div>
</body>
</html>`);
    } catch (error) {
        console.error('Error rendering card preview:', error.message || error);
        // Fallback redirection
        res.setHeader('Content-Type', 'text/html');
        return res.status(200).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <script>window.location.href = "/";</script>
            </head>
            <body>Redirecting...</body>
            </html>
        `);
    }
}
