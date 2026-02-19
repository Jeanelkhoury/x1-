
import { GoogleGenAI, Type } from "@google/genai";
import { BrochureFormData } from "../types";

// Helper for exponential backoff retries
const withRetry = async <T>(fn: () => Promise<T>, retries = 2, delay = 1000): Promise<T> => {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error.message?.includes('500') || error.message?.includes('xhr') || error.message?.includes('6'))) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
};

export const generateBrochureBlueprint = async (formData: BrochureFormData): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
Act as a Professional Marketing Strategist and Copywriter.
Generate a complete, production-ready brochure blueprint using the following inputs:

Business Name: ${formData.businessName}
Industry: ${formData.industry}
Website: ${formData.websiteUrl}
Target Audience: ${formData.targetAudience}
Primary Objective: ${formData.primaryObjective}
Unique Value Proposition: ${formData.uvp}
Key Benefits: ${formData.keyBenefits}
Competitive Advantages: ${formData.competitiveAdvantages}
Catalog: ${formData.productCatalog}
Testimonials: ${formData.testimonials}
CTA: ${formData.cta}
Tone: ${formData.brandTone}
Colors: ${formData.brandColors}
Typography: ${formData.typography}
Logo: ${formData.logoDescription}
Format: ${formData.formatType}
Language: ${formData.language}

OUTPUT STRUCTURE:
1. FRONT COVER: Headline, Subheadline, Tagline, Visual Direction.
2. INSIDE SECTIONS: copy for each panel based on ${formData.formatType}.
3. BACK COVER: CTA implementation, Contact layout.
4. BRANDING SUMMARY: ${formData.brandTone} tone application.

Return the response in well-formatted Markdown.
  `;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: { temperature: 0.7 }
    });
    return response.text || "Failed to generate blueprint content.";
  });
};

export const generateDesignSpec = async (formData: BrochureFormData): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
Act as a Senior Layout Design Architect. Create a Visual Design Spec for:
Business: ${formData.businessName}
Industry: ${formData.industry}
Tone: ${formData.brandTone}
Format: ${formData.formatType}

REQUIRED:
1. COLOR SYSTEM (Hex codes)
2. TYPOGRAPHY PAIRING (Google Fonts)
3. GRID & LAYOUT for ${formData.formatType}
4. IMAGERY & ICONOGRAPHY styles
5. 3 AI Image Prompts for high-res assets

Markdown output.
  `;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: { temperature: 0.8 }
    });
    return response.text || "Failed to generate design specification.";
  });
};

export const analyzeWebsite = async (url: string): Promise<Partial<BrochureFormData>> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });
  
  const prompt = `
Perform a Deep DNA Audit of: ${url}
Tasks:
1. Extract Name, Industry, and UVP.
2. Identify Key Benefits and Competitive Advantages.
3. Determine Brand Tone.
4. Identify Brand Colors (Hex) and Typography.
5. ASSETS (STABILITY & QUALITY FOCUS): 
   - Use Google Search to find stable, publicly accessible image assets for this business.
   - Look for:
     a) Logo URLs from public repositories like Brandfetch, Clearbit, or their own 'Press Kit' / 'Media' pages.
     b) High-resolution hero images found in their OpenGraph tags (og:image).
     c) Public social media banners that allow hotlinking.
   - CRITICAL: Only return absolute URLs that are likely to load in a standard browser (avoid internal CDN links with temporary tokens).
   - Prefer .svg or .png for logos and high-quality .jpg for photos.
   - Focus on finding at least 4-6 distinct assets.

Return valid JSON only.
  `;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            businessName: { type: Type.STRING },
            industry: { type: Type.STRING },
            uvp: { type: Type.STRING },
            keyBenefits: { type: Type.STRING },
            competitiveAdvantages: { type: Type.STRING },
            brandTone: { type: Type.STRING },
            brandColors: { type: Type.STRING },
            typography: { type: Type.STRING },
            logoDescription: { type: Type.STRING },
            imagePreference: { type: Type.STRING },
            images: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of absolute, high-res, public image URLs"
            },
          },
          required: ["businessName", "industry", "uvp", "keyBenefits", "brandTone"]
        }
      }
    });

    const jsonStr = response.text || "{}";
    return JSON.parse(jsonStr);
  });
};
