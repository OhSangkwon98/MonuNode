import { GoogleGenAI, Type } from '@google/genai';
import * as fs from 'fs';
import type { InsertLicense } from '@shared/schema';

// Using API key based Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || ""
});

export interface OCRResult {
  data: Partial<InsertLicense>;
  confidence: number;
  rawText: string;
  warnings: string[];
}

export async function performOCR(imagePath: string, mimeType: string): Promise<OCRResult> {
  // Read image and convert to base64
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');

  // Use Gemini to analyze the ID document image
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [{
      role: "user",
      parts: [
        { 
          text: `이 이미지는 한국 신분증, 사업자등록증, 또는 교육이수증입니다. 다음 정보를 JSON 형식으로 추출해주세요:

- documentType: 문서 종류 ("id_card" = 신분증, "business_registration" = 사업자등록증, "safety_training" = 안전교육이수증)
- name: 이름 또는 상호/법인명
- personalId: 주민등록번호 (앞자리-뒷자리 형식. 다른 문서면 빈 문자열)
- address: 주소 또는 사업장 소재지 (안전교육이수증이면 빈 문자열)
- issueDate: 발급일자 (YYYY-MM-DD 형식)
- authority: 발급기관, 세무서, 또는 교육기관
- expiryDate: 만료일 또는 유효기간 (YYYY-MM-DD 형식. 없으면 빈 문자열)
- businessType: 업태 (사업자등록증인 경우만 해당. 다른 문서면 빈 문자열)
- businessCategory: 종목 (사업자등록증인 경우만 해당. 다른 문서면 빈 문자열)
- trainingDate: 교육이수일 (안전교육이수증인 경우, YYYY-MM-DD 형식. 다른 문서면 빈 문자열)
- trainingHours: 교육시간 (안전교육이수증인 경우, 예: "4시간". 다른 문서면 빈 문자열)
- obscuredFields: 가려지거나 읽을 수 없는 필드 목록 (배열). 예: ["personalId", "address"]. 정보가 *, X, 또는 다른 문자로 마스킹되어 있거나, 손가락/물체로 가려져 있거나, 흐려서 읽을 수 없는 경우 해당 필드명을 포함하세요.

이미지에서 읽을 수 없거나 없는 정보는 빈 문자열("")로 표시하세요.
반드시 유효한 JSON만 출력하세요.`
        },
        { 
          inlineData: { 
            mimeType, 
            data: base64Image 
          } 
        }
      ]
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          documentType: { type: Type.STRING },
          name: { type: Type.STRING },
          personalId: { type: Type.STRING },
          address: { type: Type.STRING },
          issueDate: { type: Type.STRING },
          authority: { type: Type.STRING },
          expiryDate: { type: Type.STRING },
          businessType: { type: Type.STRING },
          businessCategory: { type: Type.STRING },
          trainingDate: { type: Type.STRING },
          trainingHours: { type: Type.STRING },
          obscuredFields: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["documentType", "name", "issueDate", "authority"]
      }
    }
  });

  const responseText = response.text || "{}";
  
  let parsedData: any;
  try {
    parsedData = JSON.parse(responseText);
  } catch (e) {
    console.error("Failed to parse Gemini response:", responseText);
    parsedData = {
      documentType: '',
      name: '',
      personalId: '',
      address: '',
      issueDate: '',
      authority: '',
      expiryDate: '',
      businessType: '',
      businessCategory: '',
      trainingDate: '',
      trainingHours: '',
      obscuredFields: []
    };
  }

  // Extract obscured fields and remove from data
  const obscuredFields: string[] = parsedData.obscuredFields || [];
  delete parsedData.obscuredFields;

  // Generate warning messages for obscured fields
  const fieldLabels: Record<string, string> = {
    personalId: '주민등록번호',
    name: '이름',
    address: '주소',
    issueDate: '발급일자',
    authority: '발급기관',
    expiryDate: '만료일'
  };

  const warnings: string[] = obscuredFields.map(field => {
    const label = fieldLabels[field] || field;
    return `${label} 정보가 가려져 있거나 읽을 수 없습니다`;
  });

  // Calculate confidence based on required fields
  const requiredFields = ['documentType', 'name', 'issueDate', 'authority'];
  const filledFields = requiredFields.filter(field => 
    parsedData[field as keyof typeof parsedData] && 
    String(parsedData[field as keyof typeof parsedData]).trim() !== ''
  );
  const confidence = (filledFields.length / requiredFields.length) * 100;

  return {
    data: parsedData,
    confidence,
    rawText: responseText,
    warnings
  };
}
