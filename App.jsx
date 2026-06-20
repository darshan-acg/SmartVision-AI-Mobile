import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Pressable,
  StatusBar,
  useWindowDimensions,
  Modal,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
  runAtTargetFps,
} from 'react-native-vision-camera';

// import {useTensorflowModel} from 'react-native-fast-tflite';
import { loadTensorflowModel } from 'react-native-fast-tflite';
import RNFS from 'react-native-fs';
import { NitroModules } from 'react-native-nitro-modules';
import { useResizePlugin } from 'vision-camera-resize-plugin';
import { useRunOnJS } from 'react-native-worklets-core';
import Tts from 'react-native-tts';
import ViewShot from 'react-native-view-shot';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { COCO_LABELS } from './src/labels/cocoLabels';

const MODEL_SIZE = 320;
const CHANNELS = 84;
const NMS_LIMIT = 0.45;
const MAX_CANDIDATES = 40;
const MAX_RESULTS = 5;
const OUTPUT_LAYOUT = 'channel_first';
const NORMALIZE_INPUT = false;

const HISTORY_KEY = 'YOLO_OBJECT_DETECTION_HISTORY_V3';

const FPS_MODES = {
  Fast: 8,
  Balanced: 5,
  Accurate: 3,
};

const FILTER_OPTIONS = [
  { label: 'All', classId: -1 },
  { label: 'Person', classId: 0 },
  { label: 'Bottle', classId: 39 },
  { label: 'Cup', classId: 41 },
  { label: 'Chair', classId: 56 },
  { label: 'Laptop', classId: 63 },
  { label: 'Keyboard', classId: 66 },
  { label: 'Cell phone', classId: 67 },
  { label: 'Book', classId: 73 },
];

function getLabel(classId) {
  return COCO_LABELS[classId] || `Class ${classId}`;
}

function makeId() {
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function getDateTime() {
  return new Date().toLocaleString();
}

function ControlButton({ label, value, active, disabled, onPress }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.controlButton,
        active && styles.controlButtonActive,
        disabled && styles.controlButtonDisabled,
      ]}>
      <Text
        style={[
          styles.controlButtonText,
          active && styles.controlButtonTextActive,
        ]}>
        {label}
      </Text>

      {value ? <Text style={styles.controlButtonValue}>{value}</Text> : null}
    </Pressable>
  );
}

function SmallStat({ title, value }) {
  return (
    <View style={styles.smallStat}>
      <Text style={styles.smallStatValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.smallStatTitle}>{title}</Text>
    </View>
  );
}

function ModelInfoModal({
  visible,
  onClose,
  fpsMode,
  detectionFps,
  confidenceLimit,
  selectedFilter,
  debugInfo,
}) {
  const debugLabel =
    debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>Offline Model Information</Text>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Model</Text>
            <Text style={styles.modelInfoValue}>YOLOv8 TFLite</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Input Size</Text>
            <Text style={styles.modelInfoValue}>320 × 320 × 3</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Output</Text>
            <Text style={styles.modelInfoValue}>84 × 2100</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Classes</Text>
            <Text style={styles.modelInfoValue}>COCO 80</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>FPS Mode</Text>
            <Text style={styles.modelInfoValue}>
              {fpsMode} / {detectionFps} FPS
            </Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Confidence</Text>
            <Text style={styles.modelInfoValue}>
              {Math.round(confidenceLimit * 100)}%
            </Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Filter</Text>
            <Text style={styles.modelInfoValue}>{selectedFilter}</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Status</Text>
            <Text style={styles.modelInfoValue}>{debugInfo.status}</Text>
          </View>

          <View style={styles.modelInfoRow}>
            <Text style={styles.modelInfoKey}>Max Score</Text>
            <Text style={styles.modelInfoValue}>
              {debugInfo.maxScore}% {debugLabel}
            </Text>
          </View>

          <Pressable style={styles.modalCloseButton} onPress={onClose}>
            <Text style={styles.modalCloseText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function HistoryModal({ visible, onClose, history, onClear }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.historyModalBox}>
          <View style={styles.historyHeader}>
            <View>
              <Text style={styles.modalTitle}>Detection History</Text>
              <Text style={styles.modalSubtitle}>
                Saved locally on this mobile
              </Text>
            </View>

            <Pressable style={styles.smallCloseButton} onPress={onClose}>
              <Text style={styles.smallCloseText}>X</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.historyList}>
            {history.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Text style={styles.emptyHistoryTitle}>No history saved</Text>
                <Text style={styles.emptyHistoryText}>
                  Detected objects and captured images will appear here.
                </Text>
              </View>
            ) : (
              history.map(item => (
                <View key={item.id} style={styles.historyItem}>
                  <Text style={styles.historyObject}>{item.objectName}</Text>
                  <Text style={styles.historyText}>
                    Confidence: {item.confidence}% | Count: {item.objectCount}
                  </Text>
                  <Text style={styles.historyText}>{item.dateTime}</Text>
                  {item.imageUri ? (
                    <Text style={styles.historyUri} numberOfLines={1}>
                      Screenshot: {item.imageUri}
                    </Text>
                  ) : null}
                </View>
              ))
            )}
          </ScrollView>

          <Pressable style={styles.clearButton} onPress={onClear}>
            <Text style={styles.clearButtonText}>Clear History</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function ControlsModal({
  visible,
  onClose,
  cameraPosition,
  toggleCamera,
  torchOn,
  setTorchOn,
  device,
  voiceEnabled,
  setVoiceEnabled,
  detectionPaused,
  setDetectionPaused,
  fpsMode,
  cycleFpsMode,
  selectedFilter,
  cycleFilter,
  confidenceLimit,
  changeConfidence,
  captureScreenshot,
  openHistory,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.controlsModalBox}>
          <View style={styles.historyHeader}>
            <View>
              <Text style={styles.modalTitle}>Control Center</Text>
              <Text style={styles.modalSubtitle}>
                Camera, detection, filter and capture settings
              </Text>
            </View>

            <Pressable style={styles.smallCloseButton} onPress={onClose}>
              <Text style={styles.smallCloseText}>X</Text>
            </Pressable>
          </View>

          <View style={styles.controlsGrid}>
            <ControlButton
              label="Camera"
              value={cameraPosition === 'back' ? 'Back' : 'Front'}
              active={cameraPosition === 'front'}
              onPress={toggleCamera}
            />

            <ControlButton
              label="Flash"
              value={torchOn ? 'ON' : 'OFF'}
              active={torchOn}
              disabled={cameraPosition === 'front' || !device?.hasTorch}
              onPress={() => {
                if (cameraPosition === 'back' && device?.hasTorch) {
                  setTorchOn(prev => !prev);
                }
              }}
            />

            <ControlButton
              label="Voice"
              value={voiceEnabled ? 'ON' : 'OFF'}
              active={voiceEnabled}
              onPress={() => {
                Tts.stop();
                setVoiceEnabled(prev => !prev);
              }}
            />

            <ControlButton
              label="Detection"
              value={detectionPaused ? 'Paused' : 'Running'}
              active={!detectionPaused}
              onPress={() => {
                Tts.stop();
                setDetectionPaused(prev => !prev);
              }}
            />

            <ControlButton
              label="FPS"
              value={fpsMode}
              active={fpsMode === 'Fast'}
              onPress={cycleFpsMode}
            />

            <ControlButton
              label="Filter"
              value={selectedFilter}
              active={selectedFilter !== 'All'}
              onPress={cycleFilter}
            />
          </View>

          <View style={styles.confidenceBox}>
            <Text style={styles.confidenceTitle}>
              Confidence: {Math.round(confidenceLimit * 100)}%
            </Text>

            <View style={styles.confidenceButtons}>
              <Pressable
                style={styles.adjustButton}
                onPress={() => changeConfidence(-0.05)}>
                <Text style={styles.adjustButtonText}>-</Text>
              </Pressable>

              <View style={styles.confidenceBar}>
                <View
                  style={[
                    styles.confidenceFill,
                    { width: `${Math.round(confidenceLimit * 100)}%` },
                  ]}
                />
              </View>

              <Pressable
                style={styles.adjustButton}
                onPress={() => changeConfidence(0.05)}>
                <Text style={styles.adjustButtonText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.captureButton} onPress={captureScreenshot}>
              <Text style={styles.captureButtonText}>Capture Screenshot</Text>
            </Pressable>

            <Pressable style={styles.historyButton} onPress={openHistory}>
              <Text style={styles.historyButtonText}>History</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function App() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const [showSplash, setShowSplash] = useState(true);
  const [started, setStarted] = useState(false);

  const [cameraPosition, setCameraPosition] = useState('back');
  const [cameraSwitching, setCameraSwitching] = useState(false);

  const [torchOn, setTorchOn] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [detectionPaused, setDetectionPaused] = useState(false);

  const [confidenceLimit, setConfidenceLimit] = useState(0.6);
  const [fpsMode, setFpsMode] = useState('Balanced');
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [detections, setDetections] = useState([]);
  const [history, setHistory] = useState([]);
  const [lastScreenshot, setLastScreenshot] = useState('');
  const [currentDateTime, setCurrentDateTime] = useState(getDateTime());

  const [showInfo, setShowInfo] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showControls, setShowControls] = useState(false);

  const [debugInfo, setDebugInfo] = useState({
    boxCount: 0,
    maxScore: 0,
    maxClass: -1,
    status: 'Waiting',
  });

  const device = useCameraDevice(cameraPosition);
  const viewShotRef = useRef(null);

  const lastSpokenRef = useRef({
    label: '',
    time: 0,
  });

  const lastSavedRef = useRef({
    label: '',
    time: 0,
  });

  const selectedFilterInfo = useMemo(() => {
    return (
      FILTER_OPTIONS.find(item => item.label === selectedFilter) ||
      FILTER_OPTIONS[0]
    );
  }, [selectedFilter]);

  const allowedClassId = selectedFilterInfo.classId;
  const detectionFps = FPS_MODES[fpsMode] || 5;
  const [tfliteModel, setTfliteModel] = useState({
    state: 'loading',
    model: undefined,
    error: '',
  });

  useEffect(() => {
    let cancelled = false;

    async function loadModelFromAndroidAssets() {
      try {
        setTfliteModel({
          state: 'loading',
          model: undefined,
          error: '',
        });

        const modelPath = `${RNFS.DocumentDirectoryPath}/best.tflite`;

        const exists = await RNFS.exists(modelPath);

        if (!exists) {
          await RNFS.copyFileAssets('best.tflite', modelPath);
        }

        const loadedModel = await loadTensorflowModel(
          {
            url: `file://${modelPath}`,
          },
          [],
        );

        if (!cancelled) {
          setTfliteModel({
            state: 'loaded',
            model: loadedModel,
            error: '',
          });
        }
      } catch (error) {
        if (!cancelled) {
          setTfliteModel({
            state: 'error',
            model: undefined,
            error: String(error?.message || error),
          });
        }
      }
    }

    loadModelFromAndroidAssets();

    return () => {
      cancelled = true;
    };
  }, []);

  const model = tfliteModel.state === 'loaded' ? tfliteModel.model : undefined;

  const boxedModel = useMemo(() => {
    return model != null ? NitroModules.box(model) : undefined;
  }, [model]);

  const { resize } = useResizePlugin();

  const updateResult = useRunOnJS((items, info) => {
    setDetections(items);
    setDebugInfo(info);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1300);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(getDateTime());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    Tts.setDefaultRate(0.48);
    Tts.setDefaultPitch(1.0);
    Tts.setDefaultLanguage('en-IN').catch(() => { });
  }, []);

  useEffect(() => {
    if (
      !started ||
      detectionPaused ||
      cameraSwitching ||
      detections.length === 0
    ) {
      return;
    }

    const top = detections[0];
    const label = getLabel(top.classId);
    const now = Date.now();

    const shouldSave =
      lastSavedRef.current.label !== label ||
      now - lastSavedRef.current.time > 7000;

    if (shouldSave) {
      lastSavedRef.current = {
        label,
        time: now,
      };

      const entry = {
        id: makeId(),
        objectName: label,
        confidence: top.confidence,
        objectCount: detections.length,
        dateTime: getDateTime(),
        timestamp: now,
        imageUri: '',
      };

      setHistory(prev => [entry, ...prev].slice(0, 50));
    }

    if (voiceEnabled) {
      const timeGapOk = now - lastSpokenRef.current.time > 7000;
      const objectChanged = lastSpokenRef.current.label !== label;
      const importantObject = label === 'person' || label === 'cell phone';

      if (top.confidence >= 45 && (objectChanged || timeGapOk)) {
        lastSpokenRef.current = {
          label,
          time: now,
        };

        Tts.stop();

        if (importantObject) {
          Tts.speak(`Alert. ${label} detected`);
        } else {
          Tts.speak(`${label} detected`);
        }
      }
    }
  }, [
    detections,
    started,
    detectionPaused,
    cameraSwitching,
    voiceEnabled,
  ]);

  async function loadHistory() {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);

      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.log('History load error:', error);
    }
  }

  async function saveHistory(items) {
    try {
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch (error) {
      console.log('History save error:', error);
    }
  }

  async function clearHistory() {
    setHistory([]);
    setLastScreenshot('');
    await AsyncStorage.removeItem(HISTORY_KEY);
  }

  async function handleStart() {
    const granted = await requestPermission();

    if (granted) {
      setStarted(true);
    }
  }

  function toggleCamera() {
    Tts.stop();
    setCameraSwitching(true);
    setDetections([]);
    setTorchOn(false);

    setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'));

    setTimeout(() => {
      setCameraSwitching(false);
    }, 900);
  }

  function cycleFpsMode() {
    if (fpsMode === 'Fast') {
      setFpsMode('Balanced');
    } else if (fpsMode === 'Balanced') {
      setFpsMode('Accurate');
    } else {
      setFpsMode('Fast');
    }
  }

  function changeConfidence(delta) {
    setConfidenceLimit(prev => {
      const next = Math.min(0.95, Math.max(0.1, prev + delta));
      return Number(next.toFixed(2));
    });
  }

  function cycleFilter() {
    const index = FILTER_OPTIONS.findIndex(item => item.label === selectedFilter);
    const nextIndex = (index + 1) % FILTER_OPTIONS.length;
    setSelectedFilter(FILTER_OPTIONS[nextIndex].label);
    setDetections([]);
  }

  function getHighestDetection() {
    if (detections.length === 0) {
      return null;
    }

    return detections[0];
  }

  async function captureScreenshot() {
    try {
      if (!viewShotRef.current) {
        return;
      }

      const uri = await viewShotRef.current.capture();
      setLastScreenshot(uri);

      const top = getHighestDetection();

      const entry = {
        id: makeId(),
        objectName: top ? getLabel(top.classId) : 'No object',
        confidence: top ? top.confidence : 0,
        objectCount: detections.length,
        dateTime: getDateTime(),
        timestamp: Date.now(),
        imageUri: uri,
      };

      setHistory(prev => [entry, ...prev].slice(0, 50));

      if (voiceEnabled) {
        Tts.stop();
        Tts.speak('Screenshot captured');
      }
    } catch (error) {
      console.log('Screenshot error:', error);
    }
  }

  const frameProcessor = useFrameProcessor(
    frame => {
      'worklet';

      if (detectionPaused || cameraSwitching) {
        return;
      }

      runAtTargetFps(detectionFps, () => {
        'worklet';

        if (boxedModel == null) {
          updateResult([], {
            boxCount: 0,
            maxScore: 0,
            maxClass: -1,
            status: 'Model not ready',
          });
          return;
        }

        function getOutputValue(output, boxCount, boxIndex, channelIndex) {
          if (OUTPUT_LAYOUT === 'box_first') {
            return output[boxIndex * CHANNELS + channelIndex];
          }

          return output[channelIndex * boxCount + boxIndex];
        }

        function clamp(value, min, max) {
          if (value < min) {
            return min;
          }

          if (value > max) {
            return max;
          }

          return value;
        }

        function normalizeBoxValue(value) {
          if (value > 2) {
            return value / MODEL_SIZE;
          }

          return value;
        }

        function calculateIou(a, b) {
          const x1 = Math.max(a.x, b.x);
          const y1 = Math.max(a.y, b.y);
          const x2 = Math.min(a.x + a.w, b.x + b.w);
          const y2 = Math.min(a.y + a.h, b.y + b.h);

          const intersectionW = Math.max(0, x2 - x1);
          const intersectionH = Math.max(0, y2 - y1);
          const intersectionArea = intersectionW * intersectionH;

          const areaA = a.w * a.h;
          const areaB = b.w * b.h;
          const unionArea = areaA + areaB - intersectionArea;

          if (unionArea <= 0) {
            return 0;
          }

          return intersectionArea / unionArea;
        }

        const tflite = boxedModel.unbox();

        const resized = resize(frame, {
          scale: {
            width: MODEL_SIZE,
            height: MODEL_SIZE,
          },
          pixelFormat: 'rgb',
          dataType: 'float32',
        });

        let inputBuffer;

        if (NORMALIZE_INPUT) {
          const rawInput = new Float32Array(
            resized.buffer,
            resized.byteOffset,
            resized.byteLength / 4,
          );

          const normalizedInput = new Float32Array(rawInput.length);

          for (let i = 0; i < rawInput.length; i++) {
            normalizedInput[i] = rawInput[i] / 255.0;
          }

          inputBuffer = normalizedInput.buffer;
        } else {
          inputBuffer = resized.buffer.slice(
            resized.byteOffset,
            resized.byteOffset + resized.byteLength,
          );
        }

        const outputs = tflite.runSync([inputBuffer]);

        if (outputs.length === 0 || outputs[0] == null) {
          updateResult([], {
            boxCount: 0,
            maxScore: 0,
            maxClass: -1,
            status: 'No model output',
          });
          return;
        }

        const output = new Float32Array(outputs[0]);
        const boxCount = Math.floor(output.length / CHANNELS);

        if (boxCount <= 0) {
          updateResult([], {
            boxCount: 0,
            maxScore: 0,
            maxClass: -1,
            status: 'Invalid output',
          });
          return;
        }

        const candidates = [];
        let maxScoreOverall = 0;
        let maxClassOverall = -1;

        for (let i = 0; i < boxCount; i++) {
          let bestScore = 0;
          let bestClass = -1;

          for (let c = 0; c < 80; c++) {
            const score = getOutputValue(output, boxCount, i, 4 + c);

            if (score > bestScore) {
              bestScore = score;
              bestClass = c;
            }
          }

          if (bestScore > maxScoreOverall) {
            maxScoreOverall = bestScore;
            maxClassOverall = bestClass;
          }

          if (allowedClassId !== -1 && bestClass !== allowedClassId) {
            continue;
          }

          if (bestScore >= confidenceLimit && bestClass >= 0) {
            const cxRaw = getOutputValue(output, boxCount, i, 0);
            const cyRaw = getOutputValue(output, boxCount, i, 1);
            const wRaw = getOutputValue(output, boxCount, i, 2);
            const hRaw = getOutputValue(output, boxCount, i, 3);

            const cx = normalizeBoxValue(cxRaw);
            const cy = normalizeBoxValue(cyRaw);
            const bw = normalizeBoxValue(wRaw);
            const bh = normalizeBoxValue(hRaw);

            const x = clamp(cx - bw / 2, 0, 1);
            const y = clamp(cy - bh / 2, 0, 1);
            const w = clamp(bw, 0, 1);
            const h = clamp(bh, 0, 1);

            if (w > 0.02 && h > 0.02) {
              candidates.push({
                classId: bestClass,
                confidence: Math.round(bestScore * 100),
                x,
                y,
                w,
                h,
              });
            }
          }
        }

        candidates.sort((a, b) => b.confidence - a.confidence);

        const limitedCandidates = candidates.slice(0, MAX_CANDIDATES);
        const finalDetections = [];

        for (let i = 0; i < limitedCandidates.length; i++) {
          const item = limitedCandidates[i];

          let shouldAdd = true;

          for (let j = 0; j < finalDetections.length; j++) {
            const existing = finalDetections[j];

            if (
              existing.classId === item.classId &&
              calculateIou(existing, item) > NMS_LIMIT
            ) {
              shouldAdd = false;
              break;
            }
          }

          if (shouldAdd) {
            finalDetections.push(item);
          }

          if (finalDetections.length >= MAX_RESULTS) {
            break;
          }
        }

        updateResult(finalDetections, {
          boxCount,
          maxScore: Math.round(maxScoreOverall * 100),
          maxClass: maxClassOverall,
          status: finalDetections.length > 0 ? 'Detected' : 'Running',
        });
      });
    },
    [
      boxedModel,
      detectionPaused,
      cameraSwitching,
      detectionFps,
      confidenceLimit,
      allowedClassId,
    ],
  );

  const highestDetection = getHighestDetection();
  const highestLabel = highestDetection
    ? getLabel(highestDetection.classId)
    : 'None';
  const highestConfidence = highestDetection ? highestDetection.confidence : 0;
  const debugLabel =
    debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

  if (showSplash) {
    return (
      <SafeAreaView style={styles.splash}>
        <StatusBar barStyle="light-content" backgroundColor="#020617" />
        <View style={styles.splashLogo}>
          <Text style={styles.splashLogoText}>AI</Text>
        </View>
        <Text style={styles.splashTitle}>Object Detection</Text>
        <Text style={styles.splashSubtitle}>YOLOv8 Edge AI Mobile App</Text>
        <ActivityIndicator size="large" color="#22c55e" style={{ marginTop: 24 }} />
      </SafeAreaView>
    );
  }

  if (!started) {
    return (
      <SafeAreaView style={styles.landing}>
        <StatusBar barStyle="light-content" backgroundColor="#050816" />

        <View style={styles.heroCard}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>AI</Text>
          </View>

          <Text style={styles.heroTitle}>YOLOv8 Object Detection</Text>

          <Text style={styles.heroText}>
            Real-time object detection with camera switch, flashlight, voice
            alert, pause mode, filters, screenshot capture, local history and
            offline model information.
          </Text>

          <View style={styles.featureContainer}>
            <Text style={styles.feature}>Front / Back</Text>
            <Text style={styles.feature}>Flashlight</Text>
            <Text style={styles.feature}>Voice</Text>
            <Text style={styles.feature}>History</Text>
            <Text style={styles.feature}>Screenshot</Text>
            <Text style={styles.feature}>Offline AI</Text>
          </View>

          <Pressable style={styles.startButton} onPress={handleStart}>
            <Text style={styles.startButtonText}>Enter App</Text>
          </Pressable>

          <Pressable style={styles.infoButton} onPress={() => setShowInfo(true)}>
            <Text style={styles.infoButtonText}>Model Information</Text>
          </Pressable>

          <Text style={styles.note}>Model path: src/assets/best.tflite</Text>
        </View>

        <ModelInfoModal
          visible={showInfo}
          onClose={() => setShowInfo(false)}
          fpsMode={fpsMode}
          detectionFps={detectionFps}
          confidenceLimit={confidenceLimit}
          selectedFilter={selectedFilter}
          debugInfo={debugInfo}
        />
      </SafeAreaView>
    );
  }

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.centerTitle}>Camera Permission Required</Text>
        <Text style={styles.centerText}>
          Please allow camera permission to use object detection.
        </Text>

        <Pressable style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>Allow Camera</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (device == null) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.centerTitle}>No Camera Found</Text>
        <Text style={styles.centerText}>Camera is not available.</Text>

        <Pressable style={styles.startButton} onPress={toggleCamera}>
          <Text style={styles.startButtonText}>Try Other Camera</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (tfliteModel.state === 'loading') {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <ActivityIndicator size="large" color="#22c55e" />
        <Text style={styles.centerTitle}>Loading AI Model...</Text>
        <Text style={styles.centerText}>Please wait.</Text>
      </SafeAreaView>
    );
  }

  if (tfliteModel.state === 'error') {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.errorTitle}>Model Loading Error</Text>
        <Text style={styles.centerText}>
          {tfliteModel.error || 'Failed to load best.tflite'}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <ViewShot
        ref={viewShotRef}
        style={styles.captureArea}
        options={{ format: 'jpg', quality: 0.92 }}>
        {cameraSwitching ? (
          <View style={styles.switchingOverlay}>
            <ActivityIndicator size="large" color="#22c55e" />
            <Text style={styles.switchingText}>Switching camera...</Text>
          </View>
        ) : (
          <Camera
            key={cameraPosition}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={started && !cameraSwitching}
            frameProcessor={frameProcessor}
            pixelFormat="yuv"
            torch={
              torchOn && cameraPosition === 'back' && device?.hasTorch
                ? 'on'
                : 'off'
            }
            androidPreviewViewType="texture-view"
          />
        )}

        {detections.map((item, index) => {
          const left = item.x * screenWidth;
          const top = item.y * screenHeight;
          const width = item.w * screenWidth;
          const height = item.h * screenHeight;

          return (
            <View
              key={`${item.classId}-${index}`}
              style={[
                styles.boundingBox,
                {
                  left,
                  top,
                  width,
                  height,
                },
              ]}>
              <Text style={styles.boundingText}>
                {getLabel(item.classId)} {item.confidence}%
              </Text>
            </View>
          );
        })}

        <SafeAreaView style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.appTitle}>Object Detection</Text>
            <Text style={styles.appSubtitle}>
              {cameraSwitching
                ? 'Switching camera...'
                : detectionPaused
                  ? 'Detection paused'
                  : detections.length > 0
                    ? `${detections.length} detected | Top: ${highestLabel} ${highestConfidence}%`
                    : `Scanning | Max: ${debugInfo.maxScore}% ${debugLabel}`}
            </Text>
            <Text style={styles.dateText}>{currentDateTime}</Text>
          </View>

          <View style={styles.topActions}>
            <Pressable style={styles.roundButton} onPress={() => setShowInfo(true)}>
              <Text style={styles.roundButtonText}>i</Text>
            </Pressable>

            <View style={detectionPaused ? styles.pauseBadge : styles.liveBadge}>
              <Text style={styles.liveText}>
                {detectionPaused ? 'PAUSE' : 'LIVE'}
              </Text>
            </View>
          </View>
        </SafeAreaView>

        <View style={styles.bottomPanel}>
          <View style={styles.miniStatsRow}>
            <SmallStat title="Count" value={detections.length} />
            <SmallStat title="Top Object" value={highestLabel} />
            <SmallStat title="Conf." value={`${highestConfidence}%`} />
          </View>

          <Text style={styles.statusLine} numberOfLines={1}>
            {debugInfo.status} | Max: {debugInfo.maxScore}% {debugLabel} | FPS:{' '}
            {fpsMode} | Filter: {selectedFilter}
          </Text>

          {detections.length === 0 ? (
            <View style={styles.compactEmptyCard}>
              <Text style={styles.compactEmptyTitle}>No object detected</Text>
              <Text style={styles.compactEmptyText}>
                Camera view is visible. Open controls for settings.
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.compactResultList}>
              {detections.map((item, index) => (
                <View key={index} style={styles.compactResultCard}>
                  <Text style={styles.compactObjectLabel}>
                    {getLabel(item.classId)}
                  </Text>
                  <Text style={styles.compactConfidence}>
                    {item.confidence}% | {currentDateTime}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}

          <View style={styles.bottomActions}>
            <Pressable
              style={styles.mainActionButton}
              onPress={() => setShowControls(true)}>
              <Text style={styles.mainActionText}>Controls</Text>
            </Pressable>

            <Pressable style={styles.secondaryActionButton} onPress={captureScreenshot}>
              <Text style={styles.secondaryActionText}>Capture</Text>
            </Pressable>

            <Pressable
              style={styles.secondaryActionButton}
              onPress={() => setShowHistory(true)}>
              <Text style={styles.secondaryActionText}>History</Text>
            </Pressable>

            <Pressable
              style={styles.stopMiniButton}
              onPress={() => {
                Tts.stop();
                setDetections([]);
                setTorchOn(false);
                setStarted(false);
              }}>
              <Text style={styles.stopMiniText}>Stop</Text>
            </Pressable>
          </View>
        </View>
      </ViewShot>

      <ModelInfoModal
        visible={showInfo}
        onClose={() => setShowInfo(false)}
        fpsMode={fpsMode}
        detectionFps={detectionFps}
        confidenceLimit={confidenceLimit}
        selectedFilter={selectedFilter}
        debugInfo={debugInfo}
      />

      <HistoryModal
        visible={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onClear={clearHistory}
      />

      <ControlsModal
        visible={showControls}
        onClose={() => setShowControls(false)}
        cameraPosition={cameraPosition}
        toggleCamera={toggleCamera}
        torchOn={torchOn}
        setTorchOn={setTorchOn}
        device={device}
        voiceEnabled={voiceEnabled}
        setVoiceEnabled={setVoiceEnabled}
        detectionPaused={detectionPaused}
        setDetectionPaused={setDetectionPaused}
        fpsMode={fpsMode}
        cycleFpsMode={cycleFpsMode}
        selectedFilter={selectedFilter}
        cycleFilter={cycleFilter}
        confidenceLimit={confidenceLimit}
        changeConfidence={changeConfidence}
        captureScreenshot={captureScreenshot}
        openHistory={() => {
          setShowControls(false);
          setShowHistory(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  splashLogo: {
    width: 110,
    height: 110,
    borderRadius: 34,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 26,
    borderWidth: 2,
    borderColor: '#60a5fa',
  },
  splashLogoText: {
    color: '#ffffff',
    fontSize: 42,
    fontWeight: '900',
  },
  splashTitle: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
  },
  splashSubtitle: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 8,
  },
  landing: {
    flex: 1,
    backgroundColor: '#050816',
    justifyContent: 'center',
    padding: 24,
  },
  heroCard: {
    backgroundColor: '#101828',
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    borderColor: '#263148',
  },
  logoBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  logoText: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 12,
  },
  heroText: {
    color: '#cbd5e1',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 18,
  },
  featureContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 22,
  },
  feature: {
    backgroundColor: '#172554',
    color: '#bfdbfe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    fontWeight: '800',
    fontSize: 13,
  },
  startButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  startButtonText: {
    color: '#052e16',
    fontSize: 18,
    fontWeight: '900',
  },
  infoButton: {
    backgroundColor: '#1e293b',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 15,
  },
  note: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 15,
    textAlign: 'center',
  },
  centerScreen: {
    flex: 1,
    backgroundColor: '#050816',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  centerTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 14,
    textAlign: 'center',
  },
  centerText: {
    color: '#cbd5e1',
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  errorTitle: {
    color: '#f87171',
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  captureArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  switchingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
  },
  switchingText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 12,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: 'rgba(0,0,0,0.42)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
  },
  appSubtitle: {
    color: '#e2e8f0',
    fontSize: 13,
    marginTop: 2,
  },
  dateText: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 3,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15,23,42,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#475569',
  },
  roundButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 16,
  },
  liveBadge: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  pauseBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
  },
  liveText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 12,
  },
  boundingBox: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: '#22c55e',
    borderRadius: 12,
    backgroundColor: 'rgba(34,197,94,0.08)',
  },
  boundingText: {
    position: 'absolute',
    top: -32,
    left: 0,
    backgroundColor: '#22c55e',
    color: '#052e16',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    fontWeight: '900',
    fontSize: 12,
    overflow: 'hidden',
  },
  bottomPanel: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 14,
    backgroundColor: 'rgba(15,23,42,0.82)',
    borderRadius: 22,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.35)',
  },
  miniStatsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  smallStat: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.78)',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(71,85,105,0.75)',
  },
  smallStatValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  smallStatTitle: {
    color: '#cbd5e1',
    fontSize: 10,
    marginTop: 2,
  },
  statusLine: {
    color: '#e2e8f0',
    fontSize: 11,
    marginTop: 7,
    marginBottom: 7,
  },
  compactEmptyCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 10,
  },
  compactEmptyTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  compactEmptyText: {
    color: '#cbd5e1',
    fontSize: 11,
    marginTop: 2,
  },
  compactResultList: {
    maxHeight: 90,
  },
  compactResultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 7,
  },
  compactObjectLabel: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  compactConfidence: {
    color: '#4b5563',
    fontSize: 11,
    marginTop: 2,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 9,
  },
  mainActionButton: {
    flex: 1.3,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  mainActionText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  secondaryActionButton: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  secondaryActionText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  stopMiniButton: {
    flex: 0.8,
    backgroundColor: '#ef4444',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  stopMiniText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 18,
  },
  modalBox: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  controlsModalBox: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  historyModalBox: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
    maxHeight: '80%',
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
  },
  modelInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    paddingVertical: 10,
    gap: 10,
  },
  modelInfoKey: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '800',
  },
  modelInfoValue: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    flex: 1,
    textAlign: 'right',
  },
  modalCloseButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  modalCloseText: {
    color: '#052e16',
    fontSize: 15,
    fontWeight: '900',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  smallCloseButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallCloseText: {
    color: '#ffffff',
    fontWeight: '900',
  },
  controlsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  controlButton: {
    width: '31.7%',
    backgroundColor: '#1e293b',
    borderRadius: 15,
    paddingVertical: 11,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: '#334155',
  },
  controlButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#60a5fa',
  },
  controlButtonDisabled: {
    opacity: 0.45,
  },
  controlButtonText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '900',
  },
  controlButtonTextActive: {
    color: '#ffffff',
  },
  controlButtonValue: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 4,
  },
  confidenceBox: {
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  confidenceTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 10,
  },
  confidenceButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adjustButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adjustButtonText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
  },
  confidenceBar: {
    flex: 1,
    height: 12,
    backgroundColor: '#1e293b',
    borderRadius: 999,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: 12,
    backgroundColor: '#22c55e',
    borderRadius: 999,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  captureButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
  },
  captureButtonText: {
    color: '#052e16',
    fontWeight: '900',
    fontSize: 14,
  },
  historyButton: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
  },
  historyButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
  },
  historyList: {
    marginTop: 14,
  },
  historyItem: {
    backgroundColor: '#111827',
    borderRadius: 15,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#263148',
  },
  historyObject: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  historyText: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 4,
  },
  historyUri: {
    color: '#60a5fa',
    fontSize: 11,
    marginTop: 4,
  },
  emptyHistory: {
    backgroundColor: '#111827',
    borderRadius: 15,
    padding: 18,
  },
  emptyHistoryTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  emptyHistoryText: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 5,
  },
  clearButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  clearButtonText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 15,
  },
});