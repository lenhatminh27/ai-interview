import React, {useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Button, Card, Col, Divider, Form, Layout, Row, Select, Space, Steps, Tag, Typography} from 'antd';
import {useInterview} from '../context/InterviewContext';
import CameraPreview from '../components/CameraPreview';
import {FireOutlined, RocketOutlined, ThunderboltOutlined} from '@ant-design/icons';

const {Title, Text} = Typography;
const {Header, Content} = Layout;

const GRADIENT = 'linear-gradient(135deg, #4f3f8b 0%, #3ea6c1 100%)';

const SetupPage: React.FC = () => {
    const navigate = useNavigate();
    const {startInterview} = useInterview();
    const [isFieldSelected, setIsFieldSelected] = useState(false);
    const [form] = Form.useForm();

    const onFinish = (values: { field: string }) => {
        startInterview({field: values.field});
        navigate('/interview');
    };

    const jobOptions = useMemo(() => ([
        // 🧠 IT & Engineering
        'Kỹ sư Frontend',
        'Kỹ sư Backend',
        'Kỹ sư Fullstack',
        'Kỹ sư AI / Machine Learning',
        'Kỹ sư Data / Data Scientist',
        'DevOps Engineer',
        'Mobile Developer (React Native / Flutter)',
        'QA / Tester',
        'Kỹ sư Phần mềm nhúng (Embedded Engineer)',

        // 📈 Marketing & Growth
        'Chuyên viên Marketing',
        'Digital Marketing Executive',
        'SEO Specialist',
        'Content Creator / Copywriter',
        'Social Media Manager',
        'Performance Marketing Specialist',
        'Brand Manager',

        // 🧭 Product & Business
        'Product Manager',
        'Business Analyst',
        'Project Manager',
        'Operations Executive',
        'Customer Success Manager',

        // 🎨 Design & Creative
        'UI/UX Designer',
        'Graphic Designer',
        'Video Editor / Motion Designer',

        // 💼 Finance & HR
        'Nhân viên Kế toán',
        'Chuyên viên Nhân sự (HR Executive)',
        'Talent Acquisition / Recruiter',
        'Financial Analyst',
        'Sales Executive / Account Executive',
        'Customer Support / Chăm sóc khách hàng',

        // 🎓 Education & Others
        'Giáo viên / Trainer',
        'Data Entry / Admin',
        'Intern / Thực tập sinh đa ngành',
    ]), []);

    const quickPicks = jobOptions.slice(0, 8);

    const handleQuickPick = (v: string) => {
        form.setFieldsValue({field: v});
        setIsFieldSelected(true);
    };

    return (
        <Layout style={{minHeight: '100vh', background: '#0b1025'}}>
            <Header style={{
                background: GRADIENT,
                borderBottom: '1px solid rgba(255,255,255,0.15)'
            }}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64}}>
                    <Title level={3} style={{color: '#fff', margin: 0}}>Mockhire AI</Title>
                    <Space size="large">
                        <Text style={{color: 'rgba(255,255,255,0.9)'}}>AI Interview Practice</Text>
                    </Space>
                </div>
            </Header>

            <Content style={{padding: '48px 24px'}}>
                <Row justify="center" gutter={[24, 24]}>
                    <Col xs={24} xl={20}>
                        <Card
                            style={{
                                background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
                                border: '1px solid rgba(255,255,255,0.12)',
                                backdropFilter: 'blur(8px)',
                                borderRadius: 16,
                            }}
                            bodyStyle={{padding: 24}}
                        >
                            <Row gutter={[24, 24]} align="middle">
                                <Col xs={24} md={14}>
                                    <Title level={2} style={{marginBottom: 8, color: '#e6f7ff'}}>Sẵn sàng chinh phục
                                        buổi phỏng vấn?</Title>
                                    <Text style={{color: 'rgba(255,255,255,0.85)'}}>
                                        Luyện tập với AI mô phỏng phỏng vấn thực tế, phản hồi tức thì và gợi ý cải thiện
                                        theo vai trò.
                                    </Text>

                                    <Divider style={{borderColor: 'rgba(255,255,255,0.15)'}}/>

                                    <Steps
                                        items={[
                                            {
                                                title: <span style={{color: 'white'}}>Chọn vị trí</span>,
                                                icon: <FireOutlined style={{color: 'white'}}/>
                                            },
                                            {
                                                title: <span
                                                    style={{color: 'rgba(255,255,255,0.85)'}}>Kiểm tra camera</span>,
                                                icon: <ThunderboltOutlined style={{color: 'rgba(255,255,255,0.85)'}}/>
                                            },
                                            {
                                                title: <span
                                                    style={{color: 'rgba(255,255,255,0.85)'}}>Bắt đầu phỏng vấn</span>,
                                                icon: <RocketOutlined style={{color: 'rgba(255,255,255,0.85)'}}/>
                                            },
                                        ]}
                                        style={{maxWidth: 520}}
                                    />
                                </Col>

                                <Col xs={24} md={10}>
                                    <div style={{
                                        padding: 16,
                                        background: '#0d122b',
                                        border: '1px solid rgba(255,255,255,0.12)',
                                        borderRadius: 12
                                    }}>
                                        <Form form={form} onFinish={onFinish} layout="vertical">
                                            <Form.Item
                                                name="field"
                                                label={<Text style={{color: '#c2e9ff'}}>Vị trí</Text>}
                                                rules={[{required: true, message: 'Vui lòng chọn vị trí!'}]}
                                            >
                                                <Select
                                                    placeholder="Chọn vị trí bạn muốn phỏng vấn"
                                                    size="large"
                                                    onChange={(v) => setIsFieldSelected(!!v)}
                                                    showSearch
                                                    filterOption={(input, option) =>
                                                        ((option?.children as unknown as string) || '').toLowerCase().includes(input.toLowerCase())
                                                    }
                                                >
                                                    {jobOptions.map((title) => (
                                                        <Select.Option key={title} value={title}>{title}</Select.Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>

                                            <div style={{marginBottom: 8}}>
                                                <Text style={{color: 'rgba(255,255,255,0.75)'}}>Hoặc chọn nhanh:</Text>
                                                <div style={{marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8}}>
                                                    {quickPicks.map((q) => (
                                                        <Tag key={q} color="#3ea6c1" style={{cursor: 'pointer'}}
                                                             onClick={() => handleQuickPick(q)}>
                                                            {q}
                                                        </Tag>
                                                    ))}
                                                </div>
                                            </div>

                                            <Space>
                                                <Button type="primary" htmlType="submit" size="large"
                                                        disabled={!isFieldSelected}
                                                        style={{background: GRADIENT, border: 'none'}}>
                                                    Bắt đầu phỏng vấn
                                                </Button>
                                            </Space>
                                        </Form>
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>

                    <Col xs={24} xl={20}>
                        <Row gutter={[24, 24]}>
                            <Col xs={24} md={14}>
                                <Card title={<Text strong>Camera Preview</Text>}>
                                    <CameraPreview isReady={isFieldSelected}/>
                                </Card>
                            </Col>
                            <Col xs={24} md={10}>
                                <Card style={{borderRadius: 16}} title="Lợi ích nhanh">
                                    <Space direction="vertical">
                                        <Text>• Câu hỏi sát vai trò, gợi ý câu trả lời</Text>
                                        <Text>• Đánh giá giao tiếp bằng mắt, mạch nói</Text>
                                        <Text>• Phân tích điểm mạnh – cần cải thiện</Text>
                                    </Space>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Content>
        </Layout>
    );
};

export default SetupPage;

