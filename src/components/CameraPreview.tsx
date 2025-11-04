import React, {useEffect, useRef} from 'react';
import {Card, message, Typography} from 'antd';
import {VideoCameraOutlined} from '@ant-design/icons';

const {Text} = Typography;

interface CameraPreviewProps {
    isReady: boolean; // Prop để biết khi nào có thể bắt đầu
}

const CameraPreview: React.FC<CameraPreviewProps> = ({isReady}) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    console.log(isReady)
    useEffect(() => {
        let stream: MediaStream | null = null;

        const enableCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({video: true, audio: false});
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Lỗi truy cập camera:", err);
                message.error("Không thể truy cập camera. Vui lòng cấp quyền và tải lại trang.");
            }
        };

        enableCamera();

        return () => {
            // Cleanup: Tắt camera khi component bị unmount
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <Card>
            <div style={{
                backgroundColor: '#f0f2f5',
                borderRadius: '8px',
                overflow: 'hidden',
                position: 'relative',
                aspectRatio: '16 / 9',
            }}>
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)'}}
                />
                <div style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(0,0,0,0.5)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    <VideoCameraOutlined style={{marginRight: '8px'}}/>
                    <Text style={{color: 'white'}}>Camera Preview</Text>
                </div>
            </div>
            {/*<Button*/}
            {/*    type="primary"*/}
            {/*    size="large"*/}
            {/*    htmlType="submit"*/}
            {/*    block*/}
            {/*    disabled={!isReady}*/}
            {/*    style={{marginTop: '24px'}}*/}
            {/*    icon={<CheckCircleOutlined/>}*/}
            {/*>*/}
            {/*    {isReady ? "Bắt đầu Phỏng vấn" : "Vui lòng chọn ngành nghề"}*/}
            {/*</Button>*/}
        </Card>
    );
};

export default CameraPreview;