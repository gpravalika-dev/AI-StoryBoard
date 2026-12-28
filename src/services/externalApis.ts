import { GoogleGenAI } from "@google/genai";

// This file is dedicated to external API integrations and feature-specific API calls.
// You can manually integrate other models (OpenAI, Anthropic, etc.) or external API links here.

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

// --- Video & Image Generation APIs ---

export const generateTrailerFrame = async (prompt: string, storyContext?: string, images?: string[]) => {
  try {
    const ai = getAI();
    const fullPrompt = `A cinematic movie trailer frame. 
    
    STORY CONTEXT: ${storyContext || 'A cinematic scene'}
    
    SPECIFIC SHOT: ${prompt}
    
    CRITICAL: You MUST maintain perfect visual consistency with the attached reference images (characters, costumes, settings).
    
    STYLE: High quality, 16:9 aspect ratio, cinematic lighting, professional color grading, consistent with the story theme.`;

    const parts: any[] = [{ text: fullPrompt }];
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

    const response = await withRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    }));

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    if (isQuotaError(error)) {
      console.info("Gemini quota exhausted. Using Pollinations fallback for trailer frame.");
      const fallbackPrompt = encodeURIComponent(`Cinematic movie trailer frame, ${prompt}, high quality, 16:9, professional lighting`);
      return `https://image.pollinations.ai/prompt/${fallbackPrompt}?width=1280&height=720&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
    }
    console.error("Error generating trailer frame:", error);
    return null;
  }
};

export const generateTrailerSlideshow = async (script: string, storyContext: string, images?: string[]) => {
  // We generate 3 distinct frames for the slideshow
  const prompts = [
    `Opening shot: ${script.substring(0, 200)}`,
    `Climax/Action shot: ${script.substring(script.length / 2, script.length / 2 + 200)}`,
    `Closing shot: ${script.substring(script.length - 200)}`
  ];

  const frames = await Promise.all(prompts.map(async (p) => {
    return await generateTrailerFrame(p, storyContext, images);
  }));

  return frames.filter(f => f !== null) as string[];
};

export const generateTrailerVideo = async (prompt: string, storyContext: string, images?: string[]) => {
  try {
    const ai = getAI();
    const fullPrompt = `A cinematic trailer video scene.
    
    STORY CONTEXT: ${storyContext}
    
    SCENE DESCRIPTION: ${prompt}
    
    CRITICAL: You MUST maintain perfect visual consistency with the attached reference images (characters, costumes, settings).
    
    STYLE: Cinematic, high production value, consistent with the story.`;

    const referenceImagesPayload: any[] = [];
    if (images && images.length > 0) {
      images.slice(0, 3).forEach(img => {
        referenceImagesPayload.push({
          image: {
            imageBytes: img.split(',')[1],
            mimeType: 'image/jpeg',
          },
          referenceType: "ASSET",
        });
      });
    }

    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: fullPrompt,
      config: {
        numberOfVideos: 1,
        referenceImages: referenceImagesPayload.length > 0 ? referenceImagesPayload : undefined,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });
    return operation;
  } catch (error) {
    console.error("Error generating trailer video:", error);
    throw error;
  }
};

export const getOperationStatus = async (operation: any) => {
  try {
    const ai = getAI();
    return await ai.operations.getVideosOperation({ operation });
  } catch (error) {
    console.error("Error getting operation status:", error);
    throw error;
  }
};

export const generateDesign = async (description: string, type: 'costume' | 'character', imageBase64?: string) => {
  try {
    const ai = getAI();
    const constraint = type === 'costume' 
      ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
      : "The character should wear a modest, plain, full-body white dress (like a simple white long-sleeved bodysuit or basic full-length white tunic) that covers the entire body except for the hands, legs, and face. Do not use short dresses. Focus on the character's physical features and facial appearance.";

    const prompt = type === 'costume' 
      ? `A detailed costume design: ${description}. ${constraint} Cinematic concept art style.`
      : `A detailed character design concept art: ${description}. ${constraint} Show ONLY a single, high-quality, full-body character portrait in a dynamic pose. Do NOT show multiple angles or a character sheet layout. High quality, cinematic lighting.`;

    const parts: any[] = [{ text: prompt }];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/png",
          data: imageBase64.split(',')[1]
        }
      });
    }

    const response = await withRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    }));

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    // Fallback to Pollinations
    if (isQuotaError(error)) {
      console.info("Gemini quota exhausted. Using Pollinations fallback for design.");
      const constraint = type === 'costume' 
        ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
        : "The character should wear a modest, plain, full-body white dress.";
      const fallbackPrompt = encodeURIComponent(`Detailed ${type} design: ${description}. ${constraint}, cinematic concept art, high quality`);
      return `https://image.pollinations.ai/prompt/${fallbackPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
    }
    
    console.error("Error generating design:", error);
    return null;
  }
};

export const generateFilm = async (story: string, images: string[], style: string, maxScenes: number) => {
  try {
    const ai = getAI();
    
    // 1. Extract Character DNA
    const dnaPrompt = `Analyze the attached character and costume reference images. 
    Extract a detailed physical description (DNA) that can be used to maintain visual consistency.
    Include: Gender, age, skin tone, hair style/color, eye color, and a detailed description of the costume (top, bottom, shoes, accessories).
    Return ONLY the description text.`;

    const dnaParts: any[] = [{ text: dnaPrompt }];
    images.forEach(img => {
      dnaParts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: img.split(',')[1]
        }
      });
    });

    const dnaResponse = await withRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: dnaParts },
    }));
    const characterDna = dnaResponse.text;

    // 2. Generate Scenes
    const scenePrompt = `Based on the following story and character DNA, generate ${maxScenes} distinct cinematic scenes.
    
    STORY: ${story}
    CHARACTER DNA: ${characterDna}
    STYLE: ${style}
    
    For each scene, provide:
    - Title
    - Location
    - Action (detailed physical description)
    - Dialogue (if any)
    - Image Prompt (specifically for generating a character-consistent image)
    
    Return the result as a JSON array of scene objects.`;

    const sceneResponse = await withRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ text: scenePrompt }],
      config: {
        responseMimeType: "application/json",
      }
    }));

    const scenes = JSON.parse(sceneResponse.text);

    // 3. Generate Images for each scene (optional, can be done on demand)
    // For now, we'll just return the scenes and DNA.
    return { scenes, characterDna };
  } catch (error) {
    console.error("Error generating film:", error);
    throw error;
  }
};

export const generateDesignVideo = async (description: string, type: 'costume' | 'character', imageBase64?: string) => {
  try {
    const ai = getAI();
    const constraint = type === 'costume' 
      ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
      : "The character should wear a modest, plain, full-body white dress (like a simple white long-sleeved bodysuit or basic full-length white tunic) that covers the entire body except for the hands, legs, and face. Do not use short dresses. Focus on the character's physical features and facial appearance.";
      
    const prompt = `A 3D turntable view of a ${type} design: ${description}. 
    ${constraint}
    Ensure the character's appearance and features are perfectly consistent with the provided reference image.
    The camera rotates 360 degrees around the ${type} to show all details. 
    Cinematic lighting, high detail, professional concept art.`;

    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: imageBase64 ? {
        imageBytes: imageBase64.split(',')[1],
        mimeType: 'image/png',
      } : undefined,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '1:1'
      }
    });
    return operation;
  } catch (error) {
    console.error("Error generating design video:", error);
    throw error;
  }
};

export const generateFreeDesignSheet = async (description: string, type: 'costume' | 'character', imageBase64?: string) => {
  try {
    const ai = getAI();
    const constraint = type === 'costume' 
      ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
      : "The character should wear a modest, plain, full-body white dress (like a simple white long-sleeved bodysuit or basic full-length white tunic) that covers the entire body except for the hands, legs, and face. Do not use short dresses. Focus on the character's physical features and facial appearance.";

    const prompt = `A professional ${type} design character sheet for: ${description}. 
    ${constraint}
    Ensure the character's appearance and features are perfectly consistent with the provided reference image.
    Show the ${type} from multiple angles: Front view, Side view, and Back view in a clean, professional character sheet layout. 
    Cinematic concept art style, clean white background, high detail, professional production design.`;

    const parts: any[] = [{ text: prompt }];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/png",
          data: imageBase64.split(',')[1]
        }
      });
    }

    const response = await withRetry(() => ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
        },
      },
    }));

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error: any) {
    // Fallback to Pollinations if Gemini fails (especially for 429)
    if (isQuotaError(error)) {
      console.info("Gemini quota exhausted. Using Pollinations fallback for design sheet.");
      const constraint = type === 'costume' 
        ? "Show ONLY the costume (e.g., on a mannequin or as a flat lay), without a character wearing it."
        : "The character should wear a modest, plain, full-body white dress. Focus on physical features.";
      const fallbackPrompt = encodeURIComponent(`A professional ${type} design character sheet showing front, side, and back views: ${description}. ${constraint}, cinematic concept art, white background, high quality`);
      return `https://image.pollinations.ai/prompt/${fallbackPrompt}?width=1280&height=720&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
    }
    console.error("Error generating design sheet:", error);
    return null;
  }
};
