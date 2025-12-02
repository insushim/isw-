import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

class GeminiService {
  private genAI: GoogleGenerativeAI | null = null;
  private model: GenerativeModel | null = null;

  private initialize() {
    if (this.genAI && this.model) return;

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('Gemini API key not configured');
      return;
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-pro',
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      },
    });
  }

  async generate(prompt: string): Promise<string> {
    this.initialize();

    if (!this.model) {
      throw new Error('Gemini API가 초기화되지 않았습니다. API 키를 확인해주세요.');
    }

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error('AI 생성에 실패했습니다. 잠시 후 다시 시도해주세요.');
    }
  }

  async generateWithRetry(prompt: string, maxRetries = 3): Promise<string> {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await this.generate(prompt);
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
    throw new Error('AI 생성에 실패했습니다.');
  }

  async generateJSON<T>(prompt: string): Promise<T> {
    const result = await this.generate(prompt);

    // JSON 추출 시도
    try {
      // 마크다운 코드 블록 제거
      const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      const jsonString = jsonMatch ? jsonMatch[1] : result;
      return JSON.parse(jsonString.trim());
    } catch {
      throw new Error('AI 응답을 파싱할 수 없습니다.');
    }
  }
}

export const geminiService = new GeminiService();
