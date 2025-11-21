/**
 * Vercel Serverless Function for LLM API
 * 
 * This endpoint proxies OpenAI API calls securely.
 * Requires OPENAI_API_KEY environment variable.
 */

import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    // Check for API key
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
        return res.status(500).json({
            error: 'OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.'
        })
    }

    try {
        const { prompt, model = 'gpt-4o', jsonMode = false } = req.body

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' })
        }

        // Call OpenAI API
        const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: 'system',
                        content: jsonMode
                            ? 'You are a helpful assistant that responds with valid JSON only. Do not include any markdown formatting, code blocks, or explanations. Return only the JSON object.'
                            : 'You are a helpful assistant.',
                    },
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                response_format: jsonMode ? { type: 'json_object' } : undefined,
                temperature: 0.7,
                max_tokens: 2000,
            }),
        })

        if (!openaiResponse.ok) {
            const error = await openaiResponse.text()
            console.error('OpenAI API error:', error)
            return res.status(openaiResponse.status).json({
                error: `OpenAI API error: ${error}`
            })
        }

        const data = await openaiResponse.json()
        const response = data.choices[0]?.message?.content || ''

        return res.status(200).json({ response })
    } catch (error) {
        console.error('LLM API error:', error)
        return res.status(500).json({
            error: error instanceof Error ? error.message : 'Internal server error'
        })
    }
}

