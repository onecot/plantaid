import { InferenceClient } from '@huggingface/inference'

/**
 * AI Service - handles plant disease analysis using Hugging Face API
 */
const AIService = {
    /**
     * Analyze a plant image for diseases
     * @param {string} imageUrl - URL of the image to analyze
     * @returns {Promise<object>} Parsed AI response
     */
    async analyzePlantImage(imageUrl) {
        if (!process.env.HF_TOKEN) {
            throw new Error('AI service not configured')
        }

        const client = new InferenceClient(process.env.HF_TOKEN)

        const response = await client.chatCompletion({
            model: 'google/gemma-3-27b-it:nebius',
            messages: [
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: `
                                Analyze the image carefully.

                                1) Determine if it contains a plant leaf or leaves.
                                2) If yes, diagnose the most likely disease and provide severity and confidence.
                                3) Provide 3–4 concise, actionable treatment recommendations as short bullet phrases.
                                4) If no leaf is detected, report that explicitly.

                                Output ONLY the following JSON in UTF-8, with no extra text:

                                {
                                    "hasLeaf": true|false,
                                    "message": "No plant leaf detected in image." | null,
                                    "diagnosis": {
                                        "disease": "Late Blight" | "Powdery Mildew" | "Bacterial Spot" | "Leaf Curl" | "Early Blight" | "Mosaic Virus" | "Healthy" | "Undefined",
                                        "confidence": <number between 0% and 100% with percent symbol>,
                                        "severity": "Low" | "Medium" | "High" | "No severity"
                                    },
                                    "recommendations": [
                                        "<bullet point 1>",
                                        "<bullet point 2>",
                                        "<bullet point 3>",
                                        "<bullet point 4>"
                                    ]
                                }

                                Rules:
                                - If hasLeaf is false, diagnosis.disease must be "Undefined"
                                - If hasLeaf is true but possibly does have disease, diagnosis.disease must be "Healthy"
                                - If diagnosis.disease is "Healthy", severity must be "No severity"
                                - "contains_leaf" must be a boolean.
                                - If "contains_leaf" is false: set "message" to "No plant leaf detected in image.", "diagnosis" to null, and "recommendations" to an empty array [].
                                - If "contains_leaf" is true: set "message" to null; "disease" must be exactly one of the allowed labels or "None" if healthy/uncertain; "confidence" must be a decimal in [0,1] with two digits (e.g., 0.87); "severity" must be one of "Low", "Medium", "High".
                                - "recommendations" must contain 3 to 4 short, imperative bullet phrases (no numbering, no long sentences).
                                - Do not include any text outside the JSON. Do not add fields or change key names.
                            `,
                        },
                        {
                            type: 'image_url',
                            image_url: {
                                url: imageUrl,
                            },
                        },
                    ],
                },
            ],
            max_tokens: 500,
        })

        const aiMessage = response.choices[0].message
        const cleanContent = aiMessage.content.trim()

        // Parse JSON response from AI
        let jsonString = cleanContent
        if (jsonString.includes('```json')) {
            jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '')
        } else if (jsonString.includes('```')) {
            jsonString = jsonString.replace(/```\n?/g, '')
        }

        const parsedResponse = JSON.parse(jsonString.trim())

        // Structure response based on parsed JSON
        const hasLeaf = parsedResponse.hasLeaf === true
        const disease = parsedResponse.diagnosis?.disease || 'Unknown'
        const severity = disease === 'Healthy' ? 'No severity' : (parsedResponse.diagnosis?.severity || 'Unknown')

        return {
            hasLeaf: hasLeaf,
            message: parsedResponse.message || null,
            diagnosis: hasLeaf ? {
                disease: disease,
                confidence: parsedResponse.diagnosis?.confidence || '0%',
                severity: severity,
            } : null,
            recommendations: parsedResponse.recommendations || [],
            imageAnalyzed: true,
            metadata: {
                model: response.model,
                tokensUsed: response.usage?.total_tokens || 0,
                timestamp: new Date(response.created * 1000).toISOString(),
            },
        }
    },
}

export default AIService
