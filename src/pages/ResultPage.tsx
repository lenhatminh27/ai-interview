import React from 'react';
import {useInterview} from '../context/InterviewContext';
import {Button, Card, Col, Result, Row, Spin, Typography} from 'antd';
import {useNavigate} from 'react-router-dom';
import OverallAssessment from '../components/OverallAssessment';
import SkillsBreakdown from '../components/SkillsBreakdown';
import DetailedAnalysis from '../components/DetailedAnalysis';

const {Title, Text} = Typography;
const GRADIENT = 'linear-gradient(135deg, #4f3f8b 0%, #3ea6c1 100%)';

const ResultPage: React.FC = () => {
    const {results, status, resetInterview} = useInterview();
    const navigate = useNavigate();

    if (status === 'analyzing' || (status !== 'finished' && !results)) {
        return <Spin tip="AI đang phân tích kết quả của bạn..." size="large" fullscreen/>;
    }
    if (!results || !results.overallAssessment) {
        return (
            <Result
                status="error"
                title="Không thể tải kết quả"
                extra={[
                    <Button type="primary" key="redo" onClick={() => {
                        resetInterview();
                        navigate('/');
                    }}>
                        Làm lại
                    </Button>
                ]}
            />
        );
    }

    const eye = results?.communicationSkill?.eyeContact ?? 0;
    console.log(eye)

    return (
        <div style={{padding: '24px 50px', background: '#0b1025', minHeight: '100vh'}}>
            <Row justify="center">
                <Col xs={24} md={20} lg={16} xl={14}>
                    {/* Hero */}
                    <Card
                        style={{
                            marginBottom: 24,
                            borderRadius: 16,
                            border: '1px solid rgba(255,255,255,0.12)',
                            background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
                            backdropFilter: 'blur(8px)'
                        }}
                        bodyStyle={{padding: 24}}
                    >
                        <Row align="middle" gutter={[24, 24]}>
                            <Col flex="auto">
                                <Title level={2} style={{margin: 0, color: '#e6f7ff'}}>Kết quả Phỏng vấn</Title>
                                <Text style={{color: 'rgba(255,255,255,0.85)'}}>Tổng hợp điểm mạnh, điểm cần cải thiện
                                    và khuyến nghị luyện tập tiếp theo.</Text>
                            </Col>
                            <Col>

                            </Col>
                        </Row>
                    </Card>

                    <OverallAssessment data={results.overallAssessment}/>
                    <SkillsBreakdown communicationData={results.communicationSkill}
                                     technicalData={results.technicalSkill}/>
                    {results.detailedAnalysis && <DetailedAnalysis data={results.detailedAnalysis}/>}
                    
                    <div style={{textAlign: 'center', marginTop: 24}}>
                        <Button type="primary" size="large" onClick={() => {
                            resetInterview();
                            navigate('/');
                        }}
                                style={{background: GRADIENT, border: 'none'}}>
                            Thực hiện buổi phỏng vấn khác
                        </Button>
                    </div>
                </Col>
            </Row>
        </div>
    );
};

export default ResultPage;
