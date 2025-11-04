import React from 'react';
import {Card, List, Typography} from 'antd';
import {DislikeOutlined, LikeOutlined} from '@ant-design/icons';

const {Paragraph} = Typography;

interface Props {
    data: {
        summary: string;
        strengths: string[];
        weaknesses: string[];
    };
}

const OverallAssessment: React.FC<Props> = ({data}) => {
    return (
        <Card title="Đánh giá Tổng quan" style={{marginBottom: '24px'}}>
            <Paragraph>{data.summary}</Paragraph>
            <List
                grid={{gutter: 16, xs: 1, sm: 2}}
                dataSource={[
                    {title: 'Điểm mạnh', icon: <LikeOutlined style={{color: '#52c41a'}}/>, items: data.strengths},
                    {
                        title: 'Điểm cần cải thiện',
                        icon: <DislikeOutlined style={{color: '#f5222d'}}/>,
                        items: data.weaknesses
                    },
                ]}
                renderItem={item => (
                    <List.Item>
                        <Card>
                            <List.Item.Meta avatar={item.icon} title={item.title}/>
                            {item.items.map((text, index) => <Paragraph key={index}>- {text}</Paragraph>)}
                        </Card>
                    </List.Item>
                )}
            />
        </Card>
    );
};

export default OverallAssessment;