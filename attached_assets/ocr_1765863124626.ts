import { GoogleGenAI, Type } from '@google/genai';
import * as fs from 'fs';
import type { InsertLicense } from '@shared/schema';

// Using Replit's AI Integrations for Gemini access (no API key required, charges billed to credits)
const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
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

- documentType: 문서 종류 ("driver_license" = 운전면허증, "resident_card" = 주민등록증, "alien_card" = 외국인등록증, "passport" = 여권, "business_registration" = 사업자등록증, "safety_training" = 건설업 기초안전보건교육 이수증)
- type: 면허 종류 (운전면허증인 경우만 해당. 다른 문서면 빈 문자열)
- number: 면허번호, 외국인등록번호, 여권번호, 사업자등록번호, 또는 이수증번호 (주민등록증이면 빈 문자열)
- name: 이름 또는 상호/법인명
- personalId: 주민등록번호 또는 외국인등록번호 (앞자리-뒷자리 형식. 여권/사업자등록증/이수증이면 빈 문자열)
- address: 주소 또는 사업장 소재지 (여권/이수증이면 빈 문자열)
- issueDate: 발급일자 (YYYY.MM.DD 형식)
- authority: 발급기관, 세무서, 또는 교육기관
- visaStatus: 체류자격 (외국인등록증인 경우만 해당. 다른 문서면 빈 문자열)
- expiryDate: 만료일 또는 유효기간 (여권/이수증인 경우, YYYY.MM.DD 형식. 다른 문서면 빈 문자열)
- nationality: 국적 (여권인 경우만 해당. 다른 문서면 빈 문자열)
- gender: 성별 (여권인 경우 "M" 또는 "F". 다른 문서면 빈 문자열)
- birthDate: 생년월일 (여권/이수증인 경우, YYYY.MM.DD 형식. 다른 문서면 빈 문자열)
- representative: 대표자 (사업자등록증인 경우만 해당. 다른 문서면 빈 문자열)
- businessType: 업태 (사업자등록증인 경우만 해당. 다른 문서면 빈 문자열)
- businessCategory: 종목 (사업자등록증인 경우만 해당. 다른 문서면 빈 문자열)
- openDate: 개업연월일 (사업자등록증인 경우만 해당, YYYY.MM.DD 형식. 다른 문서면 빈 문자열)
- trainingDate: 교육이수일 (건설업 이수증인 경우, YYYY.MM.DD 형식. 다른 문서면 빈 문자열)
- trainingHours: 교육시간 (건설업 이수증인 경우, 예: "4시간". 다른 문서면 빈 문자열)
- obscuredFields: 가려지거나 읽을 수 없는 필드 목록 (배열). 예: ["personalId", "address"]. 정보가 *, X, 또는 다른 문자로 마스킹되어 있거나, 손가락/물체로 가려져 있거나, 흐려서 읽을 수 없는 경우 해당 필드명을 포함하세요. 모든 정보가 정상적으로 읽히면 빈 배열 [].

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
          type: { type: Type.STRING },
          number: { type: Type.STRING },
          name: { type: Type.STRING },
          personalId: { type: Type.STRING },
          address: { type: Type.STRING },
          issueDate: { type: Type.STRING },
          authority: { type: Type.STRING },
          visaStatus: { type: Type.STRING },
          expiryDate: { type: Type.STRING },
          nationality: { type: Type.STRING },
          gender: { type: Type.STRING },
          birthDate: { type: Type.STRING },
          representative: { type: Type.STRING },
          businessType: { type: Type.STRING },
          businessCategory: { type: Type.STRING },
          openDate: { type: Type.STRING },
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
      type: '',
      number: '',
      name: '',
      personalId: '',
      address: '',
      issueDate: '',
      authority: '',
      visaStatus: '',
      expiryDate: '',
      nationality: '',
      gender: '',
      birthDate: '',
      representative: '',
      businessType: '',
      businessCategory: '',
      openDate: '',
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
    number: '번호',
    birthDate: '생년월일',
    representative: '대표자',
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
