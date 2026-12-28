import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const isQuotaError = (error: any): boolean => {
  if (!error) return false;
  const message = String(error.message || "").toUpperCase();
  const status = String(error.status || "").toUpperCase();
  const code = error.code;
  const errorStr = String(error).toUpperCase();
  const jsonStr = (() => {
    try { return JSON.stringify(error).toUpperCase(); } catch { return ""; }
  })();

  return (
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.includes("QUOTA") ||
    status.includes("RESOURCE_EXHAUSTED") ||
    code === 429 ||
    errorStr.includes("429") ||
    errorStr.includes("RESOURCE_EXHAUSTED") ||
    jsonStr.includes("429") ||
    jsonStr.includes("RESOURCE_EXHAUSTED")
  );
};

const withRetry = async <T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (isQuotaError(error) && i < maxRetries - 1) {
        const waitTime = Math.pow(2, i) * 1000 + Math.random() * 1000;
        console.warn(`Quota exceeded. Retrying in ${Math.round(waitTime)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await delay(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
};

export const generateStory = async (
  prompt: string, 
  emotion: string, 
  genre: string, 
  storyLength: string, 
  feedbackContext?: string, 
  images?: string[],
  files?: { mimeType: string, data: string }[]
) => {
  try {
    const ai = getAI();
    const parts: any[] = [
      { text: `You are a world-class screenwriter and narrative analyst. 
      
      CRITICAL INSTRUCTION: You MUST perform a deep analysis and synthesis of ALL provided inputs (the text prompt, all attached images, and all uploaded documents). Create a single, cohesive, and compelling cinematic story. 
      
      Analytical Approach:
      1. THEMATIC ANALYSIS: Identify core themes from the user's input.
      2. CHARACTER PSYCHOLOGY: Develop complex motivations for the characters.
      3. WORLD BUILDING: Use visual cues from images to describe the setting in detail.
      4. NARRATIVE ARC: Ensure a sophisticated 3-act structure with high stakes and emotional resonance.

      Constraints:
      - Target Length: You MUST write exactly ${storyLength} characters (±10%). This is a hard requirement. Do not exceed or fall short significantly.
      - Language: Use evocative, cinematic English that is still accessible.
      - Emotional Tone: ${emotion}
      - Genre/Type: ${genre}
      - Uniqueness: Avoid clichés; find the "unexpected angle" in the prompt.
      
      ${feedbackContext ? `User Preference Context (Reinforcement Learning):
      The user has provided feedback on previous stories. You MUST learn from this and adapt your style accordingly:
      "${feedbackContext}"
      Incorporate these preferences into the current story generation.` : ''}

      Format the response using Markdown for better structure:
      # [TITLE]
      
      > **Logline:** [One-sentence summary]
      
      ## 1. THEMATIC ANALYSIS
      [Briefly explain the core themes and narrative strategy used for this story]

      ## 2. DETAILED 3-ACT STRUCTURE
      ### ACT 1: THE SETUP
      [Detailed description of the world, characters, and the inciting incident]
      
      ### ACT 2: THE CONFRONTATION
      [Rising action, major obstacles, and the turning point/midpoint]
      
      ### ACT 3: THE RESOLUTION
      [The climax, the emotional peak, and the final resolution]

      ## 3. CHARACTER PROFILES
      [Detailed descriptions of 2-3 main characters, including their motivations and internal conflicts]

      ## 4. KEY CINEMATIC SCENES (DIALOGUE)
      [Provide 3-5 major scenes with dialogue and action lines. Format as script style]
      **SCENE: [Location/Description]**
      **CHARACTER NAME**
      (Tone)
      "Dialogue text"

      User's Text Prompt: "${prompt || 'Analyze the attached files to create a story.'}"` }
    ];

    if (images && images.length > 0) {
      images.forEach((img) => {
        parts.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: img.split(',')[1]
          }
        });
      });
    }

    if (files && files.length > 0) {
      files.forEach((file) => {
        parts.push({
          inlineData: {
            mimeType: file.mimeType,
            data: file.data
          }
        });
      });
    }

    const response = await withRetry(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        temperature: 0.9,
      }
    }));
    return response.text;
  } catch (error) {
    console.error("Error generating story:", error);
    throw error;
  }
};

export const generateTrailer = async (story: string, images?: string[], files?: { mimeType: string, data: string }[]) => {
  try {
    const ai = getAI();
    const parts: any[] = [
      { text: `Write a cinematic trailer script. 
      
      CRITICAL INSTRUCTION: You MUST synthesize the following story text with ALL attached images and documents. Use the visual cues from the images and the specific details from the documents to write the trailer's voiceover and shot descriptions.
      
      Story/Core Input:
      "${story}"
      
      Include voiceover (VO) lines and visual descriptions for key shots.` }
    ];

    if (images && images.length > 0) {
      images.forEach(img => {
        parts.push({
          inlineData: {
            mimeType: "image/jpeg",
            data: img.split(',')[1]
          }
        });
      });
    }

    if (files && files.length > 0) {
      files.forEach(file => {
        parts.push({
          inlineData: {
            mimeType: file.mimeType,
            data: file.data
          }
        });
      });
    }

    const response = await withRetry(() => ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
    }));
    return response.text;
  } catch (error) {
    console.error("Error generating trailer:", error);
    throw error;
  }
};

export const searchLibraryResources = async (query: string, type: string) => {
  const ai = getAI();
  const prompt = `Find high-quality filmmaking resources for: "${query}". 
  Focus on ${type === 'all' ? 'blogs, research papers, and YouTube videos' : type}.
  
  CRITICAL: You MUST use the Google Search tool to find REAL, CURRENT, and FUNCTIONAL URLs. Do not hallucinate or provide placeholder URLs.
  
  Return the results as a JSON array of objects with these properties:
  - title: The title of the resource.
  - category: The type (Blog, Research Paper, Video).
  - url: The direct, functional link to the resource found via search.
  - description: A brief summary of what the resource covers.`;

  const response = await withRetry(() => ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      tools: [{ googleSearch: {} }],
    },
  }));

  try {
    const text = response.text || "[]";
    // Extract JSON from markdown code block if present
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/);
    const jsonStr = jsonMatch ? jsonMatch[1] : text;
    let results = [];
    try {
      results = JSON.parse(jsonStr.trim());
    } catch (e) {
      // Fallback: try to find anything that looks like an array of objects
      const arrayMatch = jsonStr.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (arrayMatch) {
        results = JSON.parse(arrayMatch[0]);
      }
    }
    
    // Extract real URLs from grounding metadata if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const realUrls = (groundingChunks || [])
      .map((chunk: any) => chunk.web?.uri)
      .filter((uri: string) => !!uri && uri.startsWith('http'));

    if (results.length > 0) {
      results = results.map((item: any, index: number) => {
        // If the URL looks like a placeholder or is missing, try to use a real one from search grounding
        if (!item.url || item.url.includes('example.com') || item.url.includes('placeholder') || !item.url.startsWith('http')) {
          if (realUrls.length > 0) {
            item.url = realUrls[index % realUrls.length];
          }
        }
        
        // Final safety check for URL
        if (!item.url || !item.url.startsWith('http')) {
          item.url = `https://www.google.com/search?q=${encodeURIComponent(item.title || query)}`;
        }
        return item;
      });
    } else if (realUrls.length > 0) {
      // If JSON parsing failed but we have search results, use them
      results = realUrls.slice(0, 5).map((url: string, idx: number) => ({
        title: `Resource ${idx + 1}`,
        category: url.includes('youtube.com') ? 'Video' : 'Blog',
        url: url,
        description: 'Found via Google Search.'
      }));
    }
    
    return results;
  } catch (e) {
    console.error("Failed to parse library search results", e);
    return [];
  }
};

export const getFeedback = async (content: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Analyze the following story/script and provide constructive feedback for improvement. 
    Focus on character development, pacing, and emotional resonance.
    Content: "${content}"`,
  });
  return response.text;
};
