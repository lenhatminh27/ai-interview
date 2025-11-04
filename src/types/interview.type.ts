export type Domain =
    | "Frontend"
    | "Backend"
    | "Mobile"
    | "Data"
    | "Product"
    | "Marketing";


export interface InterviewConfig {
    name: string; // Tên ứng viên (tùy chọn)
    domain: Domain;
    level: "Intern" | "Junior" | "Mid" | "Senior";
    language: "vi-VN" | "en-US";
    numQuestions: number; // số câu hỏi
}


export interface QAItem {
    id: string;
    question: string;
    userTranscript?: string; // text từ STT sau khi nói
    aiNotes?: string; // ghi chú real-time của AI
    audioBlobUrls?: string[]; // các chunk url để play lại nếu muốn
}


export interface SpeakingSkillScore {
    overall: number; // 0..100
    eyeContact: number;
    delivery: number; // cách nói (tốc độ, ngắt nghỉ, filler, rõ ràng)
}


export interface TechSkillScore {
    overall: number; // 0..100
    criteria: Array<{ name: string; score: number; comment?: string }>;
}


export interface InterviewResult {
    overallComment: string;
    speaking: SpeakingSkillScore;
    technical: TechSkillScore;
}