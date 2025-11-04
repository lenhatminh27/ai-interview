import React from 'react';
import {Card, List, Rate, Tag, Typography} from 'antd';

const {Title, Paragraph, Text} = Typography;

interface AnalysisItem {
    question: string;
    answer: string;
    score: number;
    feedback: string;
}

interface DetailedAnalysisProps {
    data: AnalysisItem[];
}

const getScoreTag = (score: number) => {
    if (score >= 8) return <Tag color="success">Tốt</Tag>;
    if (score >= 5) return <Tag color="warning">Khá</Tag>;
    return <Tag color="error">Cần cải thiện</Tag>;
};

const DetailedAnalysis: React.FC<DetailedAnalysisProps> = ({data}) => {
    return (
        <Card style={{marginTop: '24px'}}>
            <Title level={3}>Phân tích chi tiết từng câu trả lời</Title>
            <List
                itemLayout="vertical"
                dataSource={data}
                renderItem={(item, index) => (
                    <List.Item key={index}>
                        <List.Item.Meta
                            title={<Text strong>{`Câu ${index + 1}: ${item.question}`}</Text>}
                        />
                        <Paragraph style={{fontStyle: 'italic', color: '#595959'}}>
                            {item.answer || "(Không có câu trả lời)"}
                        </Paragraph>
                        <div style={{display: 'flex', alignItems: 'center', marginBottom: '8px'}}>
                            <Text strong style={{marginRight: '8px'}}>Điểm:</Text>
                            <Rate disabled defaultValue={item.score / 2} allowHalf/>
                            <span style={{marginLeft: '8px'}}>{getScoreTag(item.score)} ({item.score}/10)</span>
                        </div>
                        <Paragraph>
                            <Text strong>Nhận xét từ AI:</Text> {item.feedback}
                        </Paragraph>
                    </List.Item>
                )}
            />
        </Card>
    );
};

export default DetailedAnalysis;