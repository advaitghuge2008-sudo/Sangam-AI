/**
 * Sangam AI — Geometric ISL Sign Classifier & Landmark Drawing Utilities
 *
 * Uses MediaPipe's 21 3D hand landmarks (normalized to camera frame) to compute
 * scale-invariant finger extension states and classify the Stage 1 ISL vocabulary.
 */

import { ISL_SIGNS } from '../data/islSigns.js';

export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z || 0) - (b.z || 0);
  return Math.hypot(dx, dy, dz);
}

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Extracts binary finger extension states [thumb, index, middle, ring, pinky]
 * plus pinch-OK detection using palm-size normalized landmark ratios.
 */
export function extractHandFeatures(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const wrist = landmarks[0];
  const palmScale = Math.max(dist2D(wrist, landmarks[9]), 0.04);

  // For index, middle, ring, pinky: compare tip-to-wrist vs pip-to-wrist distance
  const fingerPairs = [
    [8, 6],   // index
    [12, 10], // middle
    [16, 14], // ring
    [20, 18], // pinky
  ];

  const fourFingers = fingerPairs.map(([tipIdx, pipIdx]) => {
    const tipDist = dist2D(landmarks[tipIdx], wrist);
    const pipDist = dist2D(landmarks[pipIdx], wrist);
    return tipDist > pipDist * 1.12 ? 1 : 0;
  });

  // Thumb extension: distance from thumb tip (4) to pinky MCP (17) vs thumb IP (3) to pinky MCP (17)
  // Also check thumb tip (4) distance from index MCP (5) normalized by palmScale
  const thumbToPinkyBase = dist2D(landmarks[4], landmarks[17]);
  const thumbIpToPinkyBase = dist2D(landmarks[3], landmarks[17]);
  const thumbToIndexBase = dist2D(landmarks[4], landmarks[5]) / palmScale;
  const thumbExtended =
    thumbToPinkyBase > thumbIpToPinkyBase * 1.12 && thumbToIndexBase > 0.52 ? 1 : 0;

  // Pinch OK detection: thumb tip (4) close to index tip (8)
  const pinchRatio = dist2D(landmarks[4], landmarks[8]) / palmScale;
  const isPinchOk =
    pinchRatio < 0.42 &&
    fourFingers[1] === 1 &&
    fourFingers[2] === 1 &&
    fourFingers[3] === 1;

  const pattern = [thumbExtended, ...fourFingers];

  return {
    pattern,
    isPinchOk,
    pinchRatio,
    palmScale,
  };
}

/**
 * Classifies one or two detected hands into a Stage 1 ISL sign.
 */
export function classifyISLLandmarks(allHandsLandmarks) {
  if (!allHandsLandmarks || allHandsLandmarks.length === 0) {
    return null;
  }

  // Two-hand Namaste / Hello detection when both wrists/palms are close together
  if (allHandsLandmarks.length >= 2) {
    const h1 = allHandsLandmarks[0];
    const h2 = allHandsLandmarks[1];
    const centerDist = dist(h1[9], h2[9]);
    if (centerDist < 0.22) {
      const helloSign = ISL_SIGNS.find((s) => s.id === 'hello');
      return {
        sign: helloSign,
        confidence: 0.94,
        pattern: [1, 1, 1, 1, 1],
        twoHands: true,
      };
    }
  }

  const features = extractHandFeatures(allHandsLandmarks[0]);
  if (!features) return null;

  if (features.isPinchOk) {
    const okSign = ISL_SIGNS.find((s) => s.isPinchOk);
    return {
      sign: okSign,
      confidence: 0.92,
      pattern: features.pattern,
      twoHands: false,
    };
  }

  // Exact pattern match against verified ISL signs
  const exact = ISL_SIGNS.find(
    (s) =>
      !s.isPinchOk &&
      s.fingerPattern.every((bit, idx) => bit === features.pattern[idx])
  );

  if (exact) {
    return {
      sign: exact,
      confidence: 0.9,
      pattern: features.pattern,
      twoHands: false,
    };
  }

  return {
    sign: null,
    confidence: 0.35,
    pattern: features.pattern,
    twoHands: false,
  };
}

/**
 * Draws the 21 MediaPipe hand landmarks & neon skeleton on a mirrored canvas.
 */
export function drawHandLandmarks(ctx, allHandsLandmarks, width, height, accent = '#14B8A6') {
  ctx.clearRect(0, 0, width, height);
  if (!allHandsLandmarks || allHandsLandmarks.length === 0) return;

  for (const landmarks of allHandsLandmarks) {
    // Draw connections
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const p1 = landmarks[startIdx];
      const p2 = landmarks[endIdx];
      ctx.beginPath();
      ctx.moveTo((1 - p1.x) * width, p1.y * height);
      ctx.lineTo((1 - p2.x) * width, p2.y * height);
      ctx.stroke();
    }

    // Draw joints
    ctx.shadowBlur = 0;
    landmarks.forEach((pt, idx) => {
      const isTip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
      const x = (1 - pt.x) * width;
      const y = pt.y * height;

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? '#F59E0B' : '#E2E8F0';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#060A11';
      ctx.stroke();
    });
  }
}
