import {useEffect, useRef, useState} from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';

interface EyeContactResult {
    eyeContactScore: number;        // realtime % (trong cửa sổ trượt)
    isLookingAtCamera: boolean;     // khung hiện tại có nhìn hay không
    confidence: number;             // 0..1
}

type Detector = faceLandmarksDetection.FaceLandmarksDetector | null;

const WINDOW_SIZE = 60;           // số frame gần nhất để hiển thị realtime
const TARGET_INTERVAL_MS = 100;   // ~10 Hz
const EYE_WEIGHT = 0.6;
const POSE_WEIGHT = 0.4;

// Ngưỡng
const IRIS_OFFSET_THRESHOLD = 0.28;  // càng nhỏ càng khắt khe
const YAW_THRESHOLD = 0.22;          // |yaw| chuẩn hoá (0..1) cho là nhìn thẳng

// Một số index tham chiếu cơ bản của MediaPipe FaceMesh
// (chọn subset đủ ổn định để khoanh vùng mắt)
const LEFT_EYE_IDX = [33, 133, 159, 145, 153, 144];
const RIGHT_EYE_IDX = [263, 362, 386, 374, 380, 373];

// 468–477 là cụm iris (tâm + vòng), nhưng để tránh lệch mapping giữa platform,
// ta gom hết làm candidate rồi chọn những điểm gần eye-center nhất.
const IRIS_CANDIDATES = [468, 469, 470, 471, 472, 473, 474, 475, 476, 477];

export const useEyeContact = (
    videoRef: React.RefObject<HTMLVideoElement>,
    isRecording: boolean,
    isVideoReady: boolean
) => {
    const [eyeContactScore, setEyeContactScore] = useState(0);
    const [isLookingNow, setIsLookingNow] = useState(false);
    const [detector, setDetector] = useState<Detector>(null);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    const animationFrameRef = useRef<number>();
    const lastTickRef = useRef<number>(0);

    // sliding window lưu kết quả TRUE/FALSE gần nhất
    const recentFramesRef = useRef<boolean[]>([]);

    // offscreen canvas để downscale tăng tốc
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // ---------- Load model ----------
    useEffect(() => {
        const loadModel = async () => {
            try {
                await tf.setBackend('webgl');
                await tf.ready();

                const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;

                const d = await faceLandmarksDetection.createDetector(model, {
                    runtime: 'tfjs',
                    refineLandmarks: true, // cần để có iris
                    maxFaces: 1,
                });

                setDetector(d);
                // tạo canvas downscale
                canvasRef.current = document.createElement('canvas');
                // kích thước sẽ được set đúng tỉ lệ video ở lần phân tích đầu
                canvasRef.current.width = 320;
                canvasRef.current.height = 180;

                console.log('✅ FaceMesh (tfjs) loaded');
            } catch (err) {
                console.error('❌ Error loading face landmarks model:', err);
            }
        };
        loadModel();
    }, []);

    // ---------- Helpers ----------
    const avg = (pts: number[][]) => {
        const n = pts.length || 1;
        const s = pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
        return [s[0] / n, s[1] / n];
    };

    const box = (pts: number[][]) => {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        for (const [x, y] of pts) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
        }
        const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
        return {cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w, h};
    };

    const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

    const pickPoints = (kps: any[], idxs: number[]) => idxs
        .filter(i => !!kps[i])
        .map(i => [kps[i].x, kps[i].y]);

    const irisCenterByNearest = (kps: any[], eyeCenter: number[], k = 5) => {
        const cand = IRIS_CANDIDATES
            .filter(i => !!kps[i])
            .map(i => [kps[i].x, kps[i].y]);
        if (cand.length === 0) return eyeCenter;

        cand.sort((a, b) => dist(a, eyeCenter) - dist(b, eyeCenter));
        const nearest = cand.slice(0, Math.min(k, cand.length));
        return avg(nearest);
    };

    // ---------- Gaze + Head pose estimation ----------
    const analyzeEyeContact = async (): Promise<EyeContactResult> => {
        if (!detector || !videoRef.current || !isVideoReady) {
            return {eyeContactScore: 0, isLookingAtCamera: false, confidence: 0};
        }

        const video = videoRef.current;

        // đảm bảo canvas đúng tỉ lệ video ở lần đầu
        const cvs = canvasRef.current!;
        if (video.videoWidth > 0 && video.videoHeight > 0) {
            const targetW = 320;
            const targetH = Math.max(1, Math.round(targetW * video.videoHeight / video.videoWidth));
            if (cvs.width !== targetW || cvs.height !== targetH) {
                cvs.width = targetW;
                cvs.height = targetH;
            }
        }

        const ctx = cvs.getContext('2d');
        if (!ctx) {
            return {eyeContactScore: 0, isLookingAtCamera: false, confidence: 0};
        }
        ctx.drawImage(video, 0, 0, cvs.width, cvs.height);

        // API mới: estimateFaces(image, { flipHorizontal })
        const faces = await detector.estimateFaces(cvs, {flipHorizontal: false});
        if (!faces || faces.length === 0) {
            return {eyeContactScore: 0, isLookingAtCamera: false, confidence: 0};
        }

        const face: any = faces[0];
        const kps: Array<{ x: number; y: number; z?: number; name?: string }> = face.keypoints || [];
        if (!kps.length) {
            return {eyeContactScore: 0, isLookingAtCamera: false, confidence: 0};
        }

        // mắt trái/phải
        const leftEyePts = pickPoints(kps, LEFT_EYE_IDX);
        const rightEyePts = pickPoints(kps, RIGHT_EYE_IDX);
        if (leftEyePts.length === 0 || rightEyePts.length === 0) {
            return {eyeContactScore: 0, isLookingAtCamera: false, confidence: 0};
        }

        const lBox = box(leftEyePts);
        const rBox = box(rightEyePts);
        const lCenter = [lBox.cx, lBox.cy];
        const rCenter = [rBox.cx, rBox.cy];

        // iris center bằng cách lấy cụm candidate gần eye-center nhất
        const lIris = irisCenterByNearest(kps, lCenter);
        const rIris = irisCenterByNearest(kps, rCenter);

        // Chuẩn hoá độ lệch mống mắt so với tâm mắt
        const irisOffset = (iris: number[], b: { cx: number; cy: number; w: number; h: number }) => {
            const dx = (iris[0] - b.cx) / (b.w / 2);
            const dy = (iris[1] - b.cy) / (b.h / 2);
            return Math.min(1, Math.hypot(dx, dy) / Math.SQRT2); // 0 center .. 1 edge
        };
        const lOff = irisOffset(lIris, lBox);
        const rOff = irisOffset(rIris, rBox);

        // Điểm gaze cho mắt (1 tốt .. 0 xấu)
        const lEyeScore = 1 - Math.min(1, lOff / IRIS_OFFSET_THRESHOLD);
        const rEyeScore = 1 - Math.min(1, rOff / IRIS_OFFSET_THRESHOLD);
        const eyeScore = Math.max(0, (lEyeScore + rEyeScore) / 2);

        // Ước lượng yaw bằng bất đối xứng mũi–mắt
        const NOSE_TIP = 1; // theo MediaPipe
        const nose = kps[NOSE_TIP] ? [kps[NOSE_TIP].x, kps[NOSE_TIP].y] : avg([lCenter, rCenter]);
        const dL = dist(nose, lCenter);
        const dR = dist(nose, rCenter);
        const yawRatio = (dR - dL) / Math.max(1e-6, dR + dL);  // -1..1
        const yawNorm = Math.min(1, Math.abs(yawRatio) / YAW_THRESHOLD);
        const poseScore = 1 - yawNorm; // 1 thẳng .. 0 xoay mạnh

        // Hợp nhất
        const combined = Math.max(0, Math.min(1, EYE_WEIGHT * eyeScore + POSE_WEIGHT * poseScore));
        const isLooking = combined >= 0.6;

        return {
            eyeContactScore: Math.round(combined * 100),
            isLookingAtCamera: isLooking,
            confidence: combined,
        };
    };

    // ---------- Loop (throttle + sliding window) ----------
    useEffect(() => {
        if (!isRecording || !detector || !isVideoReady) return;

        const loop = async (t: number) => {
            if (!lastTickRef.current) lastTickRef.current = t;
            const delta = t - lastTickRef.current;

            if (delta >= TARGET_INTERVAL_MS) {
                const result = await analyzeEyeContact();

                // sliding window cho realtime %
                recentFramesRef.current.push(result.isLookingAtCamera);
                if (recentFramesRef.current.length > WINDOW_SIZE) {
                    recentFramesRef.current.shift();
                }
                const lookingCount = recentFramesRef.current.filter(Boolean).length;
                const liveScore = Math.round((lookingCount / recentFramesRef.current.length) * 100);

                setEyeContactScore(liveScore);
                setIsLookingNow(result.isLookingAtCamera);

                lastTickRef.current = t;
            }

            animationFrameRef.current = requestAnimationFrame(loop);
        };

        animationFrameRef.current = requestAnimationFrame(loop);

        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            lastTickRef.current = 0;
            recentFramesRef.current = [];
        };
    }, [isRecording, detector, isVideoReady]);

    // API
    const getFinalScore = () => eyeContactScore;

    const resetScore = () => {
        recentFramesRef.current = [];
        setEyeContactScore(0);
        setIsLookingNow(false);
    };

    return {
        eyeContactScore,   // % realtime (phản hồi nhanh khi quay lại nhìn)
        isLookingNow,      // bool tức thời
        getFinalScore,
        resetScore,
        isModelReady: !!detector,
    };
};
