import { GoogleGenAI } from "@google/genai";
import * as fs from "fs/promises";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface OCRResult {
  data: {
    documentType: string;
    name?: string;
    personalId?: string;
    address?: string;
    issueDate?: string;
    expiryDate?: string;
    authority?: string;
    [key: string]: any;
  };
  confidence: number;
  rawText: string;
  warnings?: string[];
}

export async function performOCR(
  imagePath: string,
  mimeType: string
): Promise<OCRResult> {
  try {
    const imageData = await fs.readFile(imagePath);
    const base64Image = imageData.toString("base64");

    const prompt = `You are a document OCR specialist. Analyze this image and extract information.

If it's a Korean ID card (신분증), extract: documentType='id_card', name, personalId (주민번호), address, issueDate, expiryDate, authority
If it's a Passport, extract: documentType='passport', name, personalId, address, issueDate, expiryDate, authority
If it's a Business Registration (사업자등록증), extract: documentType='business_registration', name, personalId, address, issueDate, expiryDate, authority, businessType
If it's a Safety Training Certificate (안전교육이수증), extract: documentType='safety_training', name, address, issueDate, authority, trainingHours

Return ONLY a JSON object with extracted fields. For unreadable or obscured fields, return null.
Example format:
{
  "documentType": "id_card",
  "name": "홍길동",
  "personalId": "9001011234567",
  "address": "서울시 강남구",
  "issueDate": "2020-01-15",
  "expiryDate": "2025-01-14",
  "authority": "서울시청",
  "confidence": 0.95
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
    });

    const rawText = response.text || "{}";

    // Parse JSON from response
    let data;
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : rawText;
      data = JSON.parse(jsonStr);
    } catch (e) {
      console.error("Failed to parse OCR response:", rawText);
      data = { documentType: "unknown", confidence: 0 };
    }

    return {
      data: data || {},
      confidence: data?.confidence || 0.5,
      rawText: rawText,
      warnings:
        !data?.documentType || data.confidence < 0.7
          ? ["Could not reliably extract document information"]
          : [],
    };
  } catch (error) {
    console.error("OCR error:", error);
    throw new Error(
      `OCR processing failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
