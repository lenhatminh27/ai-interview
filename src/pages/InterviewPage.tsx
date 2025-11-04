import React, {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Alert, Button, Card, Col, message, Progress, Row, Spin, Typography} from 'antd';
import {useInterview} from '../context/InterviewContext';
import {generateInterviewQuestions, getFinalAnalysis} from '../services/groqService';
import {useSpeechToText} from '../hooks/useSpeechToText';
import {useEyeContact} from '../hooks/useEyeContact';

const {Title, Paragraph, Text} = Typography;

const GRADIENT = 'linear-gradient(135deg, #4f3f8b 0%, #3ea6c1 100%)';

// @ts-ignore
const InterviewPage: React.FC = () => {
    const navigate = useNavigate();
    const {config, interviewData, addAnswer, setResults, setStatus, status} = useInterview();
    const speech = useSpeechToText();
    const videoRef = useRef<HTMLVideoElement>(null);

    const [isVideoReady, setIsVideoReady] = useState(false);
    const [cameraStarted, setCameraStarted] = useState(false);
    const [questions, setQuestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    const {eyeContactScore, getFinalScore, resetScore, isModelReady} = useEyeContact(videoRef,
        speech.isListening,
        isVideoReady
    );

    // 🚀 Bật camera thủ công
    const handleStartCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {width: {ideal: 1280}, height: {ideal: 720}, facingMode: 'user'}
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
                setIsVideoReady(true);
                setCameraStarted(true);
            }
        } catch (error) {
            console.error('❌ Không thể bật camera:', error);
            message.error('Không thể bật camera. Vui lòng kiểm tra quyền truy cập.');
        }
    };

    // ⚡ Lấy câu hỏi
    useEffect(() => {
        if (!config) {
            navigate('/');
            return;
        }
        const init = async () => {
            try {
                const fetched = await generateInterviewQuestions(config.field);
                console.log(fetched);
                setQuestions(fetched);
            } catch (e) {
                message.error('Không thể tải câu hỏi phỏng vấn.');
                navigate('/');
            } finally {
                setIsLoading(false);
            }
        };
        init();
        return () => {
            const stream = videoRef.current?.srcObject as MediaStream;
            stream?.getTracks().forEach(t => t.stop());
        };
    }, [config, navigate]);

    const handleNext = () => {
        speech.stopListening();
        addAnswer({
            question: questions[currentQuestionIndex],
            answer: speech.transcript.trim(),
            eyeContactScore: getFinalScore(),
        });

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            speech.setTranscript('');
            resetScore();
        } else {
            message.success('Hoàn thành! Nhấn nút bên dưới để xem kết quả.');
        }
    };

    const handleFinish = async () => {
        setStatus('analyzing');
        const finalAnswer = {
            question: questions[currentQuestionIndex],
            answer: speech.transcript.trim(),
            eyeContactScore: getFinalScore(),
        };
        const full = speech.transcript ? [...interviewData, finalAnswer] : [...interviewData];
        const avgEye = Math.round(full.reduce((s, it) => s + (it.eyeContactScore || 0), 0) / full.length) || 0;

        try {
            const results = await getFinalAnalysis(config, full, avgEye);
            setResults(results);
            setStatus('finished');
            navigate('/results');
        } catch (e) {
            console.error('❌ Lỗi phân tích', e);
            setStatus('ready');
            message.error('Lỗi khi phân tích kết quả.');
        }
    };

    if (isLoading || !isModelReady) {
        return <Spin tip="AI đang chuẩn bị môi trường..." fullscreen/>;
    }

    const isLast = currentQuestionIndex === questions.length - 1;

    return (
        <div style={{padding: 24, background: '#0b1025', minHeight: '100vh'}}>
            <Row justify="center">
                <Col xs={24} lg={20} xl={16}>
                    <Card
                        style={{
                            borderRadius: 16,
                            border: '1px solid rgba(255,255,255,0.12)',
                            background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
                            backdropFilter: 'blur(8px)'
                        }}
                        bodyStyle={{padding: 24}}
                        title={<Title level={4} style={{margin: 0, color: '#e6f7ff'}}>Câu
                            hỏi {currentQuestionIndex + 1}/{questions.length}</Title>}
                    >
                        <Paragraph style={{color: 'white', fontSize: 16, marginBottom: 24}}>
                            {questions[currentQuestionIndex]}
                        </Paragraph>
                        <Alert type="info" showIcon style={{marginBottom: 16}}
                               message={
                                   <span><b>Tip:</b> Nhìn thẳng webcam, nói rõ ràng và ngắt nhịp tự nhiên.</span>}/>

                        <Row gutter={[24, 24]}>
                            <Col xs={24} md={12}>
                                <Card style={{borderRadius: 12}} title={<Text strong>Camera & Eye Contact</Text>}>
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        style={{width: '100%', borderRadius: 8, transform: 'scaleX(-1)'}}
                                    />
                                    {!cameraStarted && (
                                        <Button type="primary" onClick={handleStartCamera} block
                                                style={{marginTop: 12, background: GRADIENT, border: 'none'}}>
                                            Bật camera
                                        </Button>
                                    )}

                                    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 16}}>
                                        <Progress type="circle" percent={eyeContactScore} size={64}/>
                                        <div>
                                            <Text strong>Giao tiếp bằng mắt</Text>
                                            <div style={{
                                                height: 8,
                                                background: '#f0f2f5',
                                                borderRadius: 999,
                                                overflow: 'hidden',
                                                marginTop: 6,
                                                width: 180
                                            }}>
                                                <div style={{
                                                    width: `${eyeContactScore}%`,
                                                    height: '100%',
                                                    background: GRADIENT
                                                }}/>
                                            </div>
                                            <Text type="secondary" style={{fontSize: 12}}>Mục tiêu ≥ 70%</Text>
                                        </div>
                                    </div>
                                </Card>
                            </Col>

                            <Col xs={24} md={12}>
                                <Card style={{borderRadius: 12}} title={<Text strong>Câu trả lời của bạn</Text>}>
                                    <Paragraph
                                        style={{minHeight: 220, background: '#f5f5f5', padding: 12, borderRadius: 8}}>
                                        {speech.transcript ||
                                            <Text type="secondary">Nội dung bạn nói sẽ hiện ở đây...</Text>}
                                    </Paragraph>

                                    {!speech.isListening ? (
                                        <Button type="primary" onClick={speech.startListening} block size="large"
                                                disabled={!cameraStarted}
                                                style={{background: GRADIENT, border: 'none'}}>Bắt đầu trả lời</Button>
                                    ) : (
                                        <Button onClick={handleNext} block danger
                                                size="large">{isLast ? 'Hoàn thành câu trả lời' : 'Dừng & Sang câu tiếp'}</Button>
                                    )}

                                    {isLast && (
                                        <Button type="primary" onClick={handleFinish}
                                                disabled={speech.isListening || status === 'analyzing'}
                                                block size="large"
                                                style={{marginTop: 12, background: GRADIENT, border: 'none'}}>
                                            {status === 'analyzing' ? <Spin/> : 'Xem kết quả phân tích'}
                                        </Button>
                                    )}
                                </Card>
                            </Col>
                        </Row>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default InterviewPage;
