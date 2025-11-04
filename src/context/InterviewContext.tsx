import {createContext, type ReactNode, useContext, useState} from 'react';

type InterviewStatus = 'ready' | 'interviewing' | 'analyzing' | 'finished';

interface InterviewConfig {
    field: string;
}

interface InterviewRecord {
    question: string;
    answer: string;
    eyeContactScore?: number;
}

interface InterviewContextType {
    config: InterviewConfig | null;
    interviewData: InterviewRecord[];
    results: any | null;
    status: InterviewStatus;
    startInterview: (config: InterviewConfig) => void;
    addAnswer: (record: InterviewRecord) => void;
    setResults: (results: any) => void;
    setStatus: (status: InterviewStatus) => void;
    resetInterview: () => void;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const useInterview = () => {
    const context = useContext(InterviewContext);
    if (!context) throw new Error('useInterview must be used within an InterviewProvider');
    return context;
};

export const InterviewProvider = ({children}: { children: ReactNode }) => {
    const [config, setConfig] = useState<InterviewConfig | null>(null);
    const [interviewData, setInterviewData] = useState<InterviewRecord[]>([]);
    const [results, setResultsState] = useState<any | null>(null);
    const [status, setStatus] = useState<InterviewStatus>('ready');

    const startInterview = (newConfig: InterviewConfig) => {
        setConfig(newConfig);
        setInterviewData([]);
        setResultsState(null);
        setStatus('interviewing');
    };

    const addAnswer = (record: InterviewRecord) => {
        setInterviewData(prev => [...prev, record]);
    };

    const setResults = (newResults: any) => {
        setResultsState(newResults);
    };

    const resetInterview = () => {
        setConfig(null);
        setInterviewData([]);
        setResultsState(null);
        setStatus('ready');
    };

    const value = {
        config,
        interviewData,
        results,
        status,
        startInterview,
        addAnswer,
        setResults,
        setStatus,
        resetInterview
    };

    return <InterviewContext.Provider value={value}>{children}</InterviewContext.Provider>;
};