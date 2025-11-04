import React from 'react';
import {Card, Progress, Rate, Tabs, Typography} from 'antd';

const {Paragraph, Text} = Typography;

interface Props {
    communicationData: {
        clarityScore: number;
        feedback: string;
        eyeContactScore: number;
    };
    technicalData: {
        score: number;
        feedback: string;
    };
}

const SkillsBreakdown: React.FC<Props> = ({communicationData, technicalData}) => {
    const tabItems = [
        {
            key: '1',
            label: 'Kỹ năng Giao tiếp',
            children: (
                <div>
                    <Paragraph>
                        <Text strong>Độ rõ ràng & mạch lạc: </Text>
                        <Rate disabled value={communicationData.clarityScore / 2} allowHalf/>
                        <Text> ({communicationData.clarityScore}/10)</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>Giao tiếp bằng mắt (Eye Contact):</Text>
                        <Progress percent={communicationData.eyeContactScore}/>
                    </Paragraph>
                    <Paragraph strong>Nhận xét chi tiết:</Paragraph>
                    <Paragraph>{communicationData.feedback}</Paragraph>
                </div>
            )
        },
        {
            key: '2',
            label: 'Kỹ năng Chuyên môn',
            children: (
                <div>
                    <Paragraph>
                        <Text strong>Điểm chuyên môn: </Text>
                        <Rate disabled value={technicalData.score / 2} allowHalf/>
                        <Text> ({technicalData.score}/10)</Text>
                    </Paragraph>
                    <Paragraph strong>Nhận xét chi tiết:</Paragraph>
                    <Paragraph>{technicalData.feedback}</Paragraph>
                </div>
            )
        }
    ];

    return (
        <Card title="Phân tích Kỹ năng Chi tiết">
            <Tabs defaultActiveKey="1" items={tabItems}/>
        </Card>
    );
};

export default SkillsBreakdown;