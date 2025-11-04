import React, {useEffect, useRef, useState} from 'react';
import {Alert, Button} from 'antd';
import {ReloadOutlined} from '@ant-design/icons';

interface CameraDebugProps {
    videoRef: React.RefObject<HTMLVideoElement>;
    onStreamReady?: (stream: MediaStream) => void;
}

const CameraDebug: React.FC<CameraDebugProps> = ({videoRef, onStreamReady}) => {
    const [cameraStatus, setCameraStatus] = useState<'checking' | 'ready' | 'error' | 'denied'>('checking');
    const [errorMessage, setErrorMessage] = useState('');
    const streamRef = useRef<MediaStream | null>(null);

    const initializeCamera = async () => {
        setCameraStatus('checking');
        setErrorMessage('');

        try {
            // Dừng stream cũ nếu có
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }

            // Yêu cầu quyền camera
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: {ideal: 1280},
                    height: {ideal: 720},
                    facingMode: 'user'
                },
                audio: false
            });

            streamRef.current = stream;

            // Gán stream vào video element
            if (videoRef.current) {
                videoRef.current.srcObject = stream;

                // Đảm bảo video play
                videoRef.current.onloadedmetadata = () => {
                    videoRef.current?.play()
                        .then(() => {
                            setCameraStatus('ready');
                            console.log('✅ Camera stream started');
                            onStreamReady?.(stream);
                        })
                        .catch(err => {
                            console.error('Play error:', err);
                            setCameraStatus('error');
                            setErrorMessage('Không thể phát video: ' + err.message);
                        });
                };
            }
        } catch (error: any) {
            console.error('Camera error:', error);

            if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
                setCameraStatus('denied');
                setErrorMessage('Bạn đã từ chối quyền truy cập camera. Vui lòng cấp quyền trong cài đặt trình duyệt.');
            } else if (error.name === 'NotFoundError') {
                setCameraStatus('error');
                setErrorMessage('Không tìm thấy camera. Vui lòng kết nối camera và thử lại.');
            } else {
                setCameraStatus('error');
                setErrorMessage(`Lỗi camera: ${error.message}`);
            }
        }
    };

    useEffect(() => {
        initializeCamera();

        return () => {
            // Cleanup
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => {
                    track.stop();
                    console.log('🛑 Camera stopped');
                });
            }
        };
    }, []);

    if (cameraStatus === 'checking') {
        return (
            <Alert
                message="Đang khởi động camera..."
                description="Vui lòng cho phép truy cập camera khi trình duyệt yêu cầu."
                type="info"
                showIcon
            />
        );
    }

    if (cameraStatus === 'denied') {
        return (
            <Alert
                message="Quyền camera bị từ chối"
                description={
                    <div>
                        <p>{errorMessage}</p>
                        <Button
                            type="primary"
                            icon={<ReloadOutlined/>}
                            onClick={initializeCamera}
                        >
                            Thử lại
                        </Button>
                    </div>
                }
                type="error"
                showIcon
            />
        );
    }

    if (cameraStatus === 'error') {
        return (
            <Alert
                message="Lỗi camera"
                description={
                    <div>
                        <p>{errorMessage}</p>
                        <Button
                            type="primary"
                            icon={<ReloadOutlined/>}
                            onClick={initializeCamera}
                        >
                            Thử lại
                        </Button>
                    </div>
                }
                type="error"
                showIcon
            />
        );
    }

    return null;
};

export default CameraDebug;