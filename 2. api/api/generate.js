export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { topic, platform } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        return res.status(500).json({ error: 'API Key സെറ്റ് ചെയ്തിട്ടില്ല!' });
    }

    let prompt = "";
    if (platform === 'youtube') {
        prompt = `Generate 5 catchy, viral YouTube video titles, a short engaging video description, and 15 relevant tags/hashtags for the following topic (respond in English and Malayalam mix if appropriate for Kerala audience):\n\nTopic: "${topic}"`;
    } else if (platform === 'instagram') {
        prompt = `Write 5 attractive Instagram captions (mix of short, aesthetic, and engaging styles with emojis) and 15 trending hashtags for the following post idea:\n\nPost Idea: "${topic}"`;
    } else if (platform === 'script') {
        prompt = `Write a catchy 60-second YouTube Shorts / Instagram Reels script with a strong hook in the first 3 seconds for the following topic. Keep it natural and engaging:\n\nTopic: "${topic}"`;
    }

    try {
        const sub = "generativelanguage";
        const domain = "googleapis.com";
        const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent";
        const finalUrl = "https://" + sub + "." + domain + path;

        const response = await fetch(finalUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({ error: data.error?.message || 'Gemini API Error' });
        }

        const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text || "ഉത്തരം ലഭിച്ചില്ല.";
        return res.status(200).json({ result: resultText });

    } catch (error) {
        return res.status(500).json({ error: 'Server error occurred.' });
    }
}
