import Groq from 'groq-sdk';

const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY,
    dangerouslyAllowBrowser: true,
});

export const generateInterviewQuestions = async (field: string, count: number = 3): Promise<string[]> => {
    const prompt = `Tạo ra đúng ${count} câu hỏi phỏng vấn thực tế BẰNG TIẾNG VIỆT cho vị trí ${field} tại Việt Nam. Trả lời bằng JSON dạng {"questions": ["câu 1", ...]}.`;
    try {
        const completion = await groq.chat.completions.create({
            messages: [{role: 'user', content: prompt}],
            model: 'openai/gpt-oss-20b',
            temperature: 0.8,
            response_format: {type: "json_object"},
        });
        const content = JSON.parse(completion.choices[0]?.message?.content || '{}');
        return content.questions || [];
    } catch (error) {
        console.error("Lỗi tạo câu hỏi:", error);
        return ['Hãy giới thiệu về bản thân và kinh nghiệm của bạn.', 'Hãy chia sẻ về một dự án mà bạn tâm đắc nhất.', 'Bạn xử lý áp lực trong công việc như thế nào?'];
    }
};

export const getFinalAnalysis = async (config: any, fullTranscript: any[], eyeContactScore: number): Promise<any> => {
    const systemPrompt = `Bạn là chuyên gia tuyển dụng cấp cao tại Việt Nam cho vị trí ${config.field}. Phân tích buổi phỏng vấn và trả lời DUY NHẤT bằng một JSON object hợp lệ.
*** QUAN TRỌNG: Toàn bộ nội dung văn bản (summary, feedback, strengths, weaknesses...) trong các trường của JSON phải được viết bằng TIẾNG VIỆT. ***
SCHEMA BẮT BUỘC:
{
  "overallAssessment": { "summary": "string", "strengths": ["string"], "weaknesses": ["string"] },
  "communicationSkill": { "clarityScore": "number", "eyeContactScore": ${eyeContactScore}, "feedback": "string" },
  "technicalSkill": { "score": "number", "feedback": "string" },
  "detailedAnalysis": [ { "question": "string", "answer": "string", "score": "number", "feedback": "string" } ]
}`;

    const userPrompt = `Vị trí: ${config.field}\nBản ghi phỏng vấn:\n${JSON.stringify(fullTranscript, null, 2)}`;

    try {
        const completion = await groq.chat.completions.create({
            messages: [{role: "system", content: systemPrompt}, {role: "user", content: userPrompt}],
            model: "openai/gpt-oss-20b",
            temperature: 0.2,
            response_format: {type: "json_object"},
        });
        return JSON.parse(completion.choices[0]?.message?.content || "{}");
    } catch (error) {
        console.error("Lỗi phân tích:", error);
        throw new Error("Không thể phân tích kết quả từ AI.");
    }
};