// import React, { useEffect, useMemo, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   ScrollView,
//   Pressable,
//   StatusBar,
//   useWindowDimensions,
//   Modal,
// } from 'react-native';

// import { SafeAreaView } from 'react-native-safe-area-context';

// import {
//   Camera,
//   useCameraDevice,
//   useCameraPermission,
//   useFrameProcessor,
//   runAtTargetFps,
// } from 'react-native-vision-camera';

// // import {useTensorflowModel} from 'react-native-fast-tflite';
// import { loadTensorflowModel } from 'react-native-fast-tflite';
// import RNFS from 'react-native-fs';
// import { NitroModules } from 'react-native-nitro-modules';
// import { useResizePlugin } from 'vision-camera-resize-plugin';
// import { useRunOnJS } from 'react-native-worklets-core';
// import Tts from 'react-native-tts';
// import ViewShot from 'react-native-view-shot';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import { COCO_LABELS } from './src/labels/cocoLabels';

// const MODEL_SIZE = 320;
// const CHANNELS = 84;
// const NMS_LIMIT = 0.45;
// const MAX_CANDIDATES = 40;
// const MAX_RESULTS = 5;
// const OUTPUT_LAYOUT = 'channel_first';
// const NORMALIZE_INPUT = false;

// const HISTORY_KEY = 'YOLO_OBJECT_DETECTION_HISTORY_V3';

// const FPS_MODES = {
//   Fast: 8,
//   Balanced: 5,
//   Accurate: 3,
// };

// const FILTER_OPTIONS = [
//   { label: 'All', classId: -1 },
//   { label: 'Person', classId: 0 },
//   { label: 'Bottle', classId: 39 },
//   { label: 'Cup', classId: 41 },
//   { label: 'Chair', classId: 56 },
//   { label: 'Laptop', classId: 63 },
//   { label: 'Keyboard', classId: 66 },
//   { label: 'Cell phone', classId: 67 },
//   { label: 'Book', classId: 73 },
// ];

// function getLabel(classId) {
//   return COCO_LABELS[classId] || `Class ${classId}`;
// }

// function makeId() {
//   return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
// }

// function getDateTime() {
//   return new Date().toLocaleString();
// }

// function ControlButton({ label, value, active, disabled, onPress }) {
//   return (
//     <Pressable
//       disabled={disabled}
//       onPress={onPress}
//       style={[
//         styles.controlButton,
//         active && styles.controlButtonActive,
//         disabled && styles.controlButtonDisabled,
//       ]}>
//       <Text
//         style={[
//           styles.controlButtonText,
//           active && styles.controlButtonTextActive,
//         ]}>
//         {label}
//       </Text>

//       {value ? <Text style={styles.controlButtonValue}>{value}</Text> : null}
//     </Pressable>
//   );
// }

// function SmallStat({ title, value }) {
//   return (
//     <View style={styles.smallStat}>
//       <Text style={styles.smallStatValue} numberOfLines={1}>
//         {value}
//       </Text>
//       <Text style={styles.smallStatTitle}>{title}</Text>
//     </View>
//   );
// }

// function ModelInfoModal({
//   visible,
//   onClose,
//   fpsMode,
//   detectionFps,
//   confidenceLimit,
//   selectedFilter,
//   debugInfo,
// }) {
//   const debugLabel =
//     debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.modalBox}>
//           <Text style={styles.modalTitle}>Offline Model Information</Text>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Model</Text>
//             <Text style={styles.modelInfoValue}>YOLOv8 TFLite</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Input Size</Text>
//             <Text style={styles.modelInfoValue}>320 × 320 × 3</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Output</Text>
//             <Text style={styles.modelInfoValue}>84 × 2100</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Classes</Text>
//             <Text style={styles.modelInfoValue}>COCO 80</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>FPS Mode</Text>
//             <Text style={styles.modelInfoValue}>
//               {fpsMode} / {detectionFps} FPS
//             </Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Confidence</Text>
//             <Text style={styles.modelInfoValue}>
//               {Math.round(confidenceLimit * 100)}%
//             </Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Filter</Text>
//             <Text style={styles.modelInfoValue}>{selectedFilter}</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Status</Text>
//             <Text style={styles.modelInfoValue}>{debugInfo.status}</Text>
//           </View>

//           <View style={styles.modelInfoRow}>
//             <Text style={styles.modelInfoKey}>Max Score</Text>
//             <Text style={styles.modelInfoValue}>
//               {debugInfo.maxScore}% {debugLabel}
//             </Text>
//           </View>

//           <Pressable style={styles.modalCloseButton} onPress={onClose}>
//             <Text style={styles.modalCloseText}>Close</Text>
//           </Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function HistoryModal({ visible, onClose, history, onClear }) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.historyModalBox}>
//           <View style={styles.historyHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Detection History</Text>
//               <Text style={styles.modalSubtitle}>
//                 Saved locally on this mobile
//               </Text>
//             </View>

//             <Pressable style={styles.smallCloseButton} onPress={onClose}>
//               <Text style={styles.smallCloseText}>X</Text>
//             </Pressable>
//           </View>

//           <ScrollView style={styles.historyList}>
//             {history.length === 0 ? (
//               <View style={styles.emptyHistory}>
//                 <Text style={styles.emptyHistoryTitle}>No history saved</Text>
//                 <Text style={styles.emptyHistoryText}>
//                   Detected objects and captured images will appear here.
//                 </Text>
//               </View>
//             ) : (
//               history.map(item => (
//                 <View key={item.id} style={styles.historyItem}>
//                   <Text style={styles.historyObject}>{item.objectName}</Text>
//                   <Text style={styles.historyText}>
//                     Confidence: {item.confidence}% | Count: {item.objectCount}
//                   </Text>
//                   <Text style={styles.historyText}>{item.dateTime}</Text>
//                   {item.imageUri ? (
//                     <Text style={styles.historyUri} numberOfLines={1}>
//                       Screenshot: {item.imageUri}
//                     </Text>
//                   ) : null}
//                 </View>
//               ))
//             )}
//           </ScrollView>

//           <Pressable style={styles.clearButton} onPress={onClear}>
//             <Text style={styles.clearButtonText}>Clear History</Text>
//           </Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function ControlsModal({
//   visible,
//   onClose,
//   cameraPosition,
//   toggleCamera,
//   torchOn,
//   setTorchOn,
//   device,
//   voiceEnabled,
//   setVoiceEnabled,
//   detectionPaused,
//   setDetectionPaused,
//   fpsMode,
//   cycleFpsMode,
//   selectedFilter,
//   cycleFilter,
//   confidenceLimit,
//   changeConfidence,
//   captureScreenshot,
//   openHistory,
// }) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.controlsModalBox}>
//           <View style={styles.historyHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Control Center</Text>
//               <Text style={styles.modalSubtitle}>
//                 Camera, detection, filter and capture settings
//               </Text>
//             </View>

//             <Pressable style={styles.smallCloseButton} onPress={onClose}>
//               <Text style={styles.smallCloseText}>X</Text>
//             </Pressable>
//           </View>

//           <View style={styles.controlsGrid}>
//             <ControlButton
//               label="Camera"
//               value={cameraPosition === 'back' ? 'Back' : 'Front'}
//               active={cameraPosition === 'front'}
//               onPress={toggleCamera}
//             />

//             <ControlButton
//               label="Flash"
//               value={torchOn ? 'ON' : 'OFF'}
//               active={torchOn}
//               disabled={cameraPosition === 'front' || !device?.hasTorch}
//               onPress={() => {
//                 if (cameraPosition === 'back' && device?.hasTorch) {
//                   setTorchOn(prev => !prev);
//                 }
//               }}
//             />

//             <ControlButton
//               label="Voice"
//               value={voiceEnabled ? 'ON' : 'OFF'}
//               active={voiceEnabled}
//               onPress={() => {
//                 Tts.stop();
//                 setVoiceEnabled(prev => !prev);
//               }}
//             />

//             <ControlButton
//               label="Detection"
//               value={detectionPaused ? 'Paused' : 'Running'}
//               active={!detectionPaused}
//               onPress={() => {
//                 Tts.stop();
//                 setDetectionPaused(prev => !prev);
//               }}
//             />

//             <ControlButton
//               label="FPS"
//               value={fpsMode}
//               active={fpsMode === 'Fast'}
//               onPress={cycleFpsMode}
//             />

//             <ControlButton
//               label="Filter"
//               value={selectedFilter}
//               active={selectedFilter !== 'All'}
//               onPress={cycleFilter}
//             />
//           </View>

//           <View style={styles.confidenceBox}>
//             <Text style={styles.confidenceTitle}>
//               Confidence: {Math.round(confidenceLimit * 100)}%
//             </Text>

//             <View style={styles.confidenceButtons}>
//               <Pressable
//                 style={styles.adjustButton}
//                 onPress={() => changeConfidence(-0.05)}>
//                 <Text style={styles.adjustButtonText}>-</Text>
//               </Pressable>

//               <View style={styles.confidenceBar}>
//                 <View
//                   style={[
//                     styles.confidenceFill,
//                     { width: `${Math.round(confidenceLimit * 100)}%` },
//                   ]}
//                 />
//               </View>

//               <Pressable
//                 style={styles.adjustButton}
//                 onPress={() => changeConfidence(0.05)}>
//                 <Text style={styles.adjustButtonText}>+</Text>
//               </Pressable>
//             </View>
//           </View>

//           <View style={styles.actionRow}>
//             <Pressable style={styles.captureButton} onPress={captureScreenshot}>
//               <Text style={styles.captureButtonText}>Capture Screenshot</Text>
//             </Pressable>

//             <Pressable style={styles.historyButton} onPress={openHistory}>
//               <Text style={styles.historyButtonText}>History</Text>
//             </Pressable>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// export default function App() {
//   const { hasPermission, requestPermission } = useCameraPermission();
//   const { width: screenWidth, height: screenHeight } = useWindowDimensions();

//   const [showSplash, setShowSplash] = useState(true);
//   const [started, setStarted] = useState(false);

//   const [cameraPosition, setCameraPosition] = useState('back');
//   const [cameraSwitching, setCameraSwitching] = useState(false);

//   const [torchOn, setTorchOn] = useState(false);
//   const [voiceEnabled, setVoiceEnabled] = useState(true);
//   const [detectionPaused, setDetectionPaused] = useState(false);

//   const [confidenceLimit, setConfidenceLimit] = useState(0.6);
//   const [fpsMode, setFpsMode] = useState('Balanced');
//   const [selectedFilter, setSelectedFilter] = useState('All');

//   const [detections, setDetections] = useState([]);
//   const [history, setHistory] = useState([]);
//   const [lastScreenshot, setLastScreenshot] = useState('');
//   const [currentDateTime, setCurrentDateTime] = useState(getDateTime());

//   const [showInfo, setShowInfo] = useState(false);
//   const [showHistory, setShowHistory] = useState(false);
//   const [showControls, setShowControls] = useState(false);

//   const [debugInfo, setDebugInfo] = useState({
//     boxCount: 0,
//     maxScore: 0,
//     maxClass: -1,
//     status: 'Waiting',
//   });

//   const device = useCameraDevice(cameraPosition);
//   const viewShotRef = useRef(null);

//   const lastSpokenRef = useRef({
//     label: '',
//     time: 0,
//   });

//   const lastSavedRef = useRef({
//     label: '',
//     time: 0,
//   });

//   const selectedFilterInfo = useMemo(() => {
//     return (
//       FILTER_OPTIONS.find(item => item.label === selectedFilter) ||
//       FILTER_OPTIONS[0]
//     );
//   }, [selectedFilter]);

//   const allowedClassId = selectedFilterInfo.classId;
//   const detectionFps = FPS_MODES[fpsMode] || 5;
//   const [tfliteModel, setTfliteModel] = useState({
//     state: 'loading',
//     model: undefined,
//     error: '',
//   });

//   useEffect(() => {
//     let cancelled = false;

//     async function loadModelFromAndroidAssets() {
//       try {
//         setTfliteModel({
//           state: 'loading',
//           model: undefined,
//           error: '',
//         });

//         const modelPath = `${RNFS.DocumentDirectoryPath}/best.tflite`;

//         const exists = await RNFS.exists(modelPath);

//         if (!exists) {
//           await RNFS.copyFileAssets('best.tflite', modelPath);
//         }

//         const loadedModel = await loadTensorflowModel(
//           {
//             url: `file://${modelPath}`,
//           },
//           [],
//         );

//         if (!cancelled) {
//           setTfliteModel({
//             state: 'loaded',
//             model: loadedModel,
//             error: '',
//           });
//         }
//       } catch (error) {
//         if (!cancelled) {
//           setTfliteModel({
//             state: 'error',
//             model: undefined,
//             error: String(error?.message || error),
//           });
//         }
//       }
//     }

//     loadModelFromAndroidAssets();

//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   const model = tfliteModel.state === 'loaded' ? tfliteModel.model : undefined;

//   const boxedModel = useMemo(() => {
//     return model != null ? NitroModules.box(model) : undefined;
//   }, [model]);

//   const { resize } = useResizePlugin();

//   const updateResult = useRunOnJS((items, info) => {
//     setDetections(items);
//     setDebugInfo(info);
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setShowSplash(false);
//     }, 1300);

//     return () => clearTimeout(timer);
//   }, []);

//   useEffect(() => {
//     const timer = setInterval(() => {
//       setCurrentDateTime(getDateTime());
//     }, 1000);

//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     loadHistory();
//   }, []);

//   useEffect(() => {
//     saveHistory(history);
//   }, [history]);

//   useEffect(() => {
//     Tts.setDefaultRate(0.48);
//     Tts.setDefaultPitch(1.0);
//     Tts.setDefaultLanguage('en-IN').catch(() => { });
//   }, []);

//   useEffect(() => {
//     if (
//       !started ||
//       detectionPaused ||
//       cameraSwitching ||
//       detections.length === 0
//     ) {
//       return;
//     }

//     const top = detections[0];
//     const label = getLabel(top.classId);
//     const now = Date.now();

//     const shouldSave =
//       lastSavedRef.current.label !== label ||
//       now - lastSavedRef.current.time > 7000;

//     if (shouldSave) {
//       lastSavedRef.current = {
//         label,
//         time: now,
//       };

//       const entry = {
//         id: makeId(),
//         objectName: label,
//         confidence: top.confidence,
//         objectCount: detections.length,
//         dateTime: getDateTime(),
//         timestamp: now,
//         imageUri: '',
//       };

//       setHistory(prev => [entry, ...prev].slice(0, 50));
//     }

//     if (voiceEnabled) {
//       const timeGapOk = now - lastSpokenRef.current.time > 7000;
//       const objectChanged = lastSpokenRef.current.label !== label;
//       const importantObject = label === 'person' || label === 'cell phone';

//       if (top.confidence >= 45 && (objectChanged || timeGapOk)) {
//         lastSpokenRef.current = {
//           label,
//           time: now,
//         };

//         Tts.stop();

//         if (importantObject) {
//           Tts.speak(`Alert. ${label} detected`);
//         } else {
//           Tts.speak(`${label} detected`);
//         }
//       }
//     }
//   }, [
//     detections,
//     started,
//     detectionPaused,
//     cameraSwitching,
//     voiceEnabled,
//   ]);

//   async function loadHistory() {
//     try {
//       const stored = await AsyncStorage.getItem(HISTORY_KEY);

//       if (stored) {
//         setHistory(JSON.parse(stored));
//       }
//     } catch (error) {
//       console.log('History load error:', error);
//     }
//   }

//   async function saveHistory(items) {
//     try {
//       await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items));
//     } catch (error) {
//       console.log('History save error:', error);
//     }
//   }

//   async function clearHistory() {
//     setHistory([]);
//     setLastScreenshot('');
//     await AsyncStorage.removeItem(HISTORY_KEY);
//   }

//   async function handleStart() {
//     const granted = await requestPermission();

//     if (granted) {
//       setStarted(true);
//     }
//   }

//   function toggleCamera() {
//     Tts.stop();
//     setCameraSwitching(true);
//     setDetections([]);
//     setTorchOn(false);

//     setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'));

//     setTimeout(() => {
//       setCameraSwitching(false);
//     }, 900);
//   }

//   function cycleFpsMode() {
//     if (fpsMode === 'Fast') {
//       setFpsMode('Balanced');
//     } else if (fpsMode === 'Balanced') {
//       setFpsMode('Accurate');
//     } else {
//       setFpsMode('Fast');
//     }
//   }

//   function changeConfidence(delta) {
//     setConfidenceLimit(prev => {
//       const next = Math.min(0.95, Math.max(0.1, prev + delta));
//       return Number(next.toFixed(2));
//     });
//   }

//   function cycleFilter() {
//     const index = FILTER_OPTIONS.findIndex(item => item.label === selectedFilter);
//     const nextIndex = (index + 1) % FILTER_OPTIONS.length;
//     setSelectedFilter(FILTER_OPTIONS[nextIndex].label);
//     setDetections([]);
//   }

//   function getHighestDetection() {
//     if (detections.length === 0) {
//       return null;
//     }

//     return detections[0];
//   }

//   async function captureScreenshot() {
//     try {
//       if (!viewShotRef.current) {
//         return;
//       }

//       const uri = await viewShotRef.current.capture();
//       setLastScreenshot(uri);

//       const top = getHighestDetection();

//       const entry = {
//         id: makeId(),
//         objectName: top ? getLabel(top.classId) : 'No object',
//         confidence: top ? top.confidence : 0,
//         objectCount: detections.length,
//         dateTime: getDateTime(),
//         timestamp: Date.now(),
//         imageUri: uri,
//       };

//       setHistory(prev => [entry, ...prev].slice(0, 50));

//       if (voiceEnabled) {
//         Tts.stop();
//         Tts.speak('Screenshot captured');
//       }
//     } catch (error) {
//       console.log('Screenshot error:', error);
//     }
//   }

//   const frameProcessor = useFrameProcessor(
//     frame => {
//       'worklet';

//       if (detectionPaused || cameraSwitching) {
//         return;
//       }

//       runAtTargetFps(detectionFps, () => {
//         'worklet';

//         if (boxedModel == null) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'Model not ready',
//           });
//           return;
//         }

//         function getOutputValue(output, boxCount, boxIndex, channelIndex) {
//           if (OUTPUT_LAYOUT === 'box_first') {
//             return output[boxIndex * CHANNELS + channelIndex];
//           }

//           return output[channelIndex * boxCount + boxIndex];
//         }

//         function clamp(value, min, max) {
//           if (value < min) {
//             return min;
//           }

//           if (value > max) {
//             return max;
//           }

//           return value;
//         }

//         function normalizeBoxValue(value) {
//           if (value > 2) {
//             return value / MODEL_SIZE;
//           }

//           return value;
//         }

//         function calculateIou(a, b) {
//           const x1 = Math.max(a.x, b.x);
//           const y1 = Math.max(a.y, b.y);
//           const x2 = Math.min(a.x + a.w, b.x + b.w);
//           const y2 = Math.min(a.y + a.h, b.y + b.h);

//           const intersectionW = Math.max(0, x2 - x1);
//           const intersectionH = Math.max(0, y2 - y1);
//           const intersectionArea = intersectionW * intersectionH;

//           const areaA = a.w * a.h;
//           const areaB = b.w * b.h;
//           const unionArea = areaA + areaB - intersectionArea;

//           if (unionArea <= 0) {
//             return 0;
//           }

//           return intersectionArea / unionArea;
//         }

//         const tflite = boxedModel.unbox();

//         const resized = resize(frame, {
//           scale: {
//             width: MODEL_SIZE,
//             height: MODEL_SIZE,
//           },
//           pixelFormat: 'rgb',
//           dataType: 'float32',
//         });

//         let inputBuffer;

//         if (NORMALIZE_INPUT) {
//           const rawInput = new Float32Array(
//             resized.buffer,
//             resized.byteOffset,
//             resized.byteLength / 4,
//           );

//           const normalizedInput = new Float32Array(rawInput.length);

//           for (let i = 0; i < rawInput.length; i++) {
//             normalizedInput[i] = rawInput[i] / 255.0;
//           }

//           inputBuffer = normalizedInput.buffer;
//         } else {
//           inputBuffer = resized.buffer.slice(
//             resized.byteOffset,
//             resized.byteOffset + resized.byteLength,
//           );
//         }

//         const outputs = tflite.runSync([inputBuffer]);

//         if (outputs.length === 0 || outputs[0] == null) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'No model output',
//           });
//           return;
//         }

//         const output = new Float32Array(outputs[0]);
//         const boxCount = Math.floor(output.length / CHANNELS);

//         if (boxCount <= 0) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'Invalid output',
//           });
//           return;
//         }

//         const candidates = [];
//         let maxScoreOverall = 0;
//         let maxClassOverall = -1;

//         for (let i = 0; i < boxCount; i++) {
//           let bestScore = 0;
//           let bestClass = -1;

//           for (let c = 0; c < 80; c++) {
//             const score = getOutputValue(output, boxCount, i, 4 + c);

//             if (score > bestScore) {
//               bestScore = score;
//               bestClass = c;
//             }
//           }

//           if (bestScore > maxScoreOverall) {
//             maxScoreOverall = bestScore;
//             maxClassOverall = bestClass;
//           }

//           if (allowedClassId !== -1 && bestClass !== allowedClassId) {
//             continue;
//           }

//           if (bestScore >= confidenceLimit && bestClass >= 0) {
//             const cxRaw = getOutputValue(output, boxCount, i, 0);
//             const cyRaw = getOutputValue(output, boxCount, i, 1);
//             const wRaw = getOutputValue(output, boxCount, i, 2);
//             const hRaw = getOutputValue(output, boxCount, i, 3);

//             const cx = normalizeBoxValue(cxRaw);
//             const cy = normalizeBoxValue(cyRaw);
//             const bw = normalizeBoxValue(wRaw);
//             const bh = normalizeBoxValue(hRaw);

//             const x = clamp(cx - bw / 2, 0, 1);
//             const y = clamp(cy - bh / 2, 0, 1);
//             const w = clamp(bw, 0, 1);
//             const h = clamp(bh, 0, 1);

//             if (w > 0.02 && h > 0.02) {
//               candidates.push({
//                 classId: bestClass,
//                 confidence: Math.round(bestScore * 100),
//                 x,
//                 y,
//                 w,
//                 h,
//               });
//             }
//           }
//         }

//         candidates.sort((a, b) => b.confidence - a.confidence);

//         const limitedCandidates = candidates.slice(0, MAX_CANDIDATES);
//         const finalDetections = [];

//         for (let i = 0; i < limitedCandidates.length; i++) {
//           const item = limitedCandidates[i];

//           let shouldAdd = true;

//           for (let j = 0; j < finalDetections.length; j++) {
//             const existing = finalDetections[j];

//             if (
//               existing.classId === item.classId &&
//               calculateIou(existing, item) > NMS_LIMIT
//             ) {
//               shouldAdd = false;
//               break;
//             }
//           }

//           if (shouldAdd) {
//             finalDetections.push(item);
//           }

//           if (finalDetections.length >= MAX_RESULTS) {
//             break;
//           }
//         }

//         updateResult(finalDetections, {
//           boxCount,
//           maxScore: Math.round(maxScoreOverall * 100),
//           maxClass: maxClassOverall,
//           status: finalDetections.length > 0 ? 'Detected' : 'Running',
//         });
//       });
//     },
//     [
//       boxedModel,
//       detectionPaused,
//       cameraSwitching,
//       detectionFps,
//       confidenceLimit,
//       allowedClassId,
//     ],
//   );

//   const highestDetection = getHighestDetection();
//   const highestLabel = highestDetection
//     ? getLabel(highestDetection.classId)
//     : 'None';
//   const highestConfidence = highestDetection ? highestDetection.confidence : 0;
//   const debugLabel =
//     debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

//   if (showSplash) {
//     return (
//       <SafeAreaView style={styles.splash}>
//         <StatusBar barStyle="light-content" backgroundColor="#020617" />
//         <View style={styles.splashLogo}>
//           <Text style={styles.splashLogoText}>AI</Text>
//         </View>
//         <Text style={styles.splashTitle}>Object Detection</Text>
//         <Text style={styles.splashSubtitle}>YOLOv8 Edge AI Mobile App</Text>
//         <ActivityIndicator size="large" color="#22c55e" style={{ marginTop: 24 }} />
//       </SafeAreaView>
//     );
//   }

//   if (!started) {
//     return (
//       <SafeAreaView style={styles.landing}>
//         <StatusBar barStyle="light-content" backgroundColor="#050816" />

//         <View style={styles.heroCard}>
//           <View style={styles.logoBox}>
//             <Text style={styles.logoText}>AI</Text>
//           </View>

//           <Text style={styles.heroTitle}>YOLOv8 Object Detection</Text>

//           <Text style={styles.heroText}>
//             Real-time object detection with camera switch, flashlight, voice
//             alert, pause mode, filters, screenshot capture, local history and
//             offline model information.
//           </Text>

//           <View style={styles.featureContainer}>
//             <Text style={styles.feature}>Front / Back</Text>
//             <Text style={styles.feature}>Flashlight</Text>
//             <Text style={styles.feature}>Voice</Text>
//             <Text style={styles.feature}>History</Text>
//             <Text style={styles.feature}>Screenshot</Text>
//             <Text style={styles.feature}>Offline AI</Text>
//           </View>

//           <Pressable style={styles.startButton} onPress={handleStart}>
//             <Text style={styles.startButtonText}>Enter App</Text>
//           </Pressable>

//           <Pressable style={styles.infoButton} onPress={() => setShowInfo(true)}>
//             <Text style={styles.infoButtonText}>Model Information</Text>
//           </Pressable>

//           <Text style={styles.note}>Model path: src/assets/best.tflite</Text>
//         </View>

//         <ModelInfoModal
//           visible={showInfo}
//           onClose={() => setShowInfo(false)}
//           fpsMode={fpsMode}
//           detectionFps={detectionFps}
//           confidenceLimit={confidenceLimit}
//           selectedFilter={selectedFilter}
//           debugInfo={debugInfo}
//         />
//       </SafeAreaView>
//     );
//   }

//   if (!hasPermission) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>Camera Permission Required</Text>
//         <Text style={styles.centerText}>
//           Please allow camera permission to use object detection.
//         </Text>

//         <Pressable style={styles.startButton} onPress={handleStart}>
//           <Text style={styles.startButtonText}>Allow Camera</Text>
//         </Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (device == null) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>No Camera Found</Text>
//         <Text style={styles.centerText}>Camera is not available.</Text>

//         <Pressable style={styles.startButton} onPress={toggleCamera}>
//           <Text style={styles.startButtonText}>Try Other Camera</Text>
//         </Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'loading') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <ActivityIndicator size="large" color="#22c55e" />
//         <Text style={styles.centerTitle}>Loading AI Model...</Text>
//         <Text style={styles.centerText}>Please wait.</Text>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'error') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.errorTitle}>Model Loading Error</Text>
//         <Text style={styles.centerText}>
//           {tfliteModel.error || 'Failed to load best.tflite'}
//         </Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#000000" />

//       <ViewShot
//         ref={viewShotRef}
//         style={styles.captureArea}
//         options={{ format: 'jpg', quality: 0.92 }}>
//         {cameraSwitching ? (
//           <View style={styles.switchingOverlay}>
//             <ActivityIndicator size="large" color="#22c55e" />
//             <Text style={styles.switchingText}>Switching camera...</Text>
//           </View>
//         ) : (
//           <Camera
//             key={cameraPosition}
//             style={StyleSheet.absoluteFill}
//             device={device}
//             isActive={started && !cameraSwitching}
//             frameProcessor={frameProcessor}
//             pixelFormat="yuv"
//             torch={
//               torchOn && cameraPosition === 'back' && device?.hasTorch
//                 ? 'on'
//                 : 'off'
//             }
//             androidPreviewViewType="texture-view"
//           />
//         )}

//         {detections.map((item, index) => {
//           const left = item.x * screenWidth;
//           const top = item.y * screenHeight;
//           const width = item.w * screenWidth;
//           const height = item.h * screenHeight;

//           return (
//             <View
//               key={`${item.classId}-${index}`}
//               style={[
//                 styles.boundingBox,
//                 {
//                   left,
//                   top,
//                   width,
//                   height,
//                 },
//               ]}>
//               <Text style={styles.boundingText}>
//                 {getLabel(item.classId)} {item.confidence}%
//               </Text>
//             </View>
//           );
//         })}

//         <SafeAreaView style={styles.topBar}>
//           <View style={{ flex: 1 }}>
//             <Text style={styles.appTitle}>Object Detection</Text>
//             <Text style={styles.appSubtitle}>
//               {cameraSwitching
//                 ? 'Switching camera...'
//                 : detectionPaused
//                   ? 'Detection paused'
//                   : detections.length > 0
//                     ? `${detections.length} detected | Top: ${highestLabel} ${highestConfidence}%`
//                     : `Scanning | Max: ${debugInfo.maxScore}% ${debugLabel}`}
//             </Text>
//             <Text style={styles.dateText}>{currentDateTime}</Text>
//           </View>

//           <View style={styles.topActions}>
//             <Pressable style={styles.roundButton} onPress={() => setShowInfo(true)}>
//               <Text style={styles.roundButtonText}>i</Text>
//             </Pressable>

//             <View style={detectionPaused ? styles.pauseBadge : styles.liveBadge}>
//               <Text style={styles.liveText}>
//                 {detectionPaused ? 'PAUSE' : 'LIVE'}
//               </Text>
//             </View>
//           </View>
//         </SafeAreaView>

//         <View style={styles.bottomPanel}>
//           <View style={styles.miniStatsRow}>
//             <SmallStat title="Count" value={detections.length} />
//             <SmallStat title="Top Object" value={highestLabel} />
//             <SmallStat title="Conf." value={`${highestConfidence}%`} />
//           </View>

//           <Text style={styles.statusLine} numberOfLines={1}>
//             {debugInfo.status} | Max: {debugInfo.maxScore}% {debugLabel} | FPS:{' '}
//             {fpsMode} | Filter: {selectedFilter}
//           </Text>

//           {detections.length === 0 ? (
//             <View style={styles.compactEmptyCard}>
//               <Text style={styles.compactEmptyTitle}>No object detected</Text>
//               <Text style={styles.compactEmptyText}>
//                 Camera view is visible. Open controls for settings.
//               </Text>
//             </View>
//           ) : (
//             <ScrollView style={styles.compactResultList}>
//               {detections.map((item, index) => (
//                 <View key={index} style={styles.compactResultCard}>
//                   <Text style={styles.compactObjectLabel}>
//                     {getLabel(item.classId)}
//                   </Text>
//                   <Text style={styles.compactConfidence}>
//                     {item.confidence}% | {currentDateTime}
//                   </Text>
//                 </View>
//               ))}
//             </ScrollView>
//           )}

//           <View style={styles.bottomActions}>
//             <Pressable
//               style={styles.mainActionButton}
//               onPress={() => setShowControls(true)}>
//               <Text style={styles.mainActionText}>Controls</Text>
//             </Pressable>

//             <Pressable style={styles.secondaryActionButton} onPress={captureScreenshot}>
//               <Text style={styles.secondaryActionText}>Capture</Text>
//             </Pressable>

//             <Pressable
//               style={styles.secondaryActionButton}
//               onPress={() => setShowHistory(true)}>
//               <Text style={styles.secondaryActionText}>History</Text>
//             </Pressable>

//             <Pressable
//               style={styles.stopMiniButton}
//               onPress={() => {
//                 Tts.stop();
//                 setDetections([]);
//                 setTorchOn(false);
//                 setStarted(false);
//               }}>
//               <Text style={styles.stopMiniText}>Stop</Text>
//             </Pressable>
//           </View>
//         </View>
//       </ViewShot>

//       <ModelInfoModal
//         visible={showInfo}
//         onClose={() => setShowInfo(false)}
//         fpsMode={fpsMode}
//         detectionFps={detectionFps}
//         confidenceLimit={confidenceLimit}
//         selectedFilter={selectedFilter}
//         debugInfo={debugInfo}
//       />

//       <HistoryModal
//         visible={showHistory}
//         onClose={() => setShowHistory(false)}
//         history={history}
//         onClear={clearHistory}
//       />

//       <ControlsModal
//         visible={showControls}
//         onClose={() => setShowControls(false)}
//         cameraPosition={cameraPosition}
//         toggleCamera={toggleCamera}
//         torchOn={torchOn}
//         setTorchOn={setTorchOn}
//         device={device}
//         voiceEnabled={voiceEnabled}
//         setVoiceEnabled={setVoiceEnabled}
//         detectionPaused={detectionPaused}
//         setDetectionPaused={setDetectionPaused}
//         fpsMode={fpsMode}
//         cycleFpsMode={cycleFpsMode}
//         selectedFilter={selectedFilter}
//         cycleFilter={cycleFilter}
//         confidenceLimit={confidenceLimit}
//         changeConfidence={changeConfidence}
//         captureScreenshot={captureScreenshot}
//         openHistory={() => {
//           setShowControls(false);
//           setShowHistory(true);
//         }}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   splash: {
//     flex: 1,
//     backgroundColor: '#020617',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   splashLogo: {
//     width: 110,
//     height: 110,
//     borderRadius: 34,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 26,
//     borderWidth: 2,
//     borderColor: '#60a5fa',
//   },
//   splashLogoText: {
//     color: '#ffffff',
//     fontSize: 42,
//     fontWeight: '900',
//   },
//   splashTitle: {
//     color: '#ffffff',
//     fontSize: 32,
//     fontWeight: '900',
//   },
//   splashSubtitle: {
//     color: '#94a3b8',
//     fontSize: 16,
//     marginTop: 8,
//   },
//   landing: {
//     flex: 1,
//     backgroundColor: '#050816',
//     justifyContent: 'center',
//     padding: 24,
//   },
//   heroCard: {
//     backgroundColor: '#101828',
//     borderRadius: 30,
//     padding: 24,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   logoBox: {
//     width: 76,
//     height: 76,
//     borderRadius: 22,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 22,
//   },
//   logoText: {
//     color: '#ffffff',
//     fontSize: 30,
//     fontWeight: '900',
//   },
//   heroTitle: {
//     color: '#ffffff',
//     fontSize: 30,
//     fontWeight: '900',
//     marginBottom: 12,
//   },
//   heroText: {
//     color: '#cbd5e1',
//     fontSize: 16,
//     lineHeight: 24,
//     marginBottom: 18,
//   },
//   featureContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 9,
//     marginBottom: 22,
//   },
//   feature: {
//     backgroundColor: '#172554',
//     color: '#bfdbfe',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 999,
//     fontWeight: '800',
//     fontSize: 13,
//   },
//   startButton: {
//     backgroundColor: '#22c55e',
//     paddingVertical: 16,
//     borderRadius: 18,
//     alignItems: 'center',
//     marginTop: 8,
//   },
//   startButtonText: {
//     color: '#052e16',
//     fontSize: 18,
//     fontWeight: '900',
//   },
//   infoButton: {
//     backgroundColor: '#1e293b',
//     paddingVertical: 14,
//     borderRadius: 16,
//     alignItems: 'center',
//     marginTop: 12,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   infoButtonText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 15,
//   },
//   note: {
//     color: '#94a3b8',
//     fontSize: 13,
//     marginTop: 15,
//     textAlign: 'center',
//   },
//   centerScreen: {
//     flex: 1,
//     backgroundColor: '#050816',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   centerTitle: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//     marginTop: 14,
//     textAlign: 'center',
//   },
//   centerText: {
//     color: '#cbd5e1',
//     fontSize: 15,
//     marginTop: 8,
//     textAlign: 'center',
//   },
//   errorTitle: {
//     color: '#f87171',
//     fontSize: 22,
//     fontWeight: '900',
//     textAlign: 'center',
//   },
//   container: {
//     flex: 1,
//     backgroundColor: '#000000',
//   },
//   captureArea: {
//     flex: 1,
//     backgroundColor: '#000000',
//   },
//   switchingOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: '#020617',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   switchingText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//     marginTop: 12,
//   },
//   topBar: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     paddingHorizontal: 18,
//     paddingTop: 10,
//     paddingBottom: 14,
//     backgroundColor: 'rgba(0,0,0,0.42)',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   appTitle: {
//     color: '#ffffff',
//     fontSize: 24,
//     fontWeight: '900',
//   },
//   appSubtitle: {
//     color: '#e2e8f0',
//     fontSize: 13,
//     marginTop: 2,
//   },
//   dateText: {
//     color: '#cbd5e1',
//     fontSize: 11,
//     marginTop: 3,
//   },
//   topActions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   roundButton: {
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: 'rgba(15,23,42,0.85)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#475569',
//   },
//   roundButtonText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 16,
//   },
//   liveBadge: {
//     backgroundColor: '#dc2626',
//     paddingHorizontal: 13,
//     paddingVertical: 9,
//     borderRadius: 999,
//   },
//   pauseBadge: {
//     backgroundColor: '#f59e0b',
//     paddingHorizontal: 13,
//     paddingVertical: 9,
//     borderRadius: 999,
//   },
//   liveText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 12,
//   },
//   boundingBox: {
//     position: 'absolute',
//     borderWidth: 3,
//     borderColor: '#22c55e',
//     borderRadius: 12,
//     backgroundColor: 'rgba(34,197,94,0.08)',
//   },
//   boundingText: {
//     position: 'absolute',
//     top: -32,
//     left: 0,
//     backgroundColor: '#22c55e',
//     color: '#052e16',
//     paddingHorizontal: 9,
//     paddingVertical: 5,
//     borderRadius: 9,
//     fontWeight: '900',
//     fontSize: 12,
//     overflow: 'hidden',
//   },
//   bottomPanel: {
//     position: 'absolute',
//     left: 12,
//     right: 12,
//     bottom: 14,
//     backgroundColor: 'rgba(15,23,42,0.82)',
//     borderRadius: 22,
//     padding: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(148,163,184,0.35)',
//   },
//   miniStatsRow: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   smallStat: {
//     flex: 1,
//     backgroundColor: 'rgba(2,6,23,0.78)',
//     borderRadius: 14,
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(71,85,105,0.75)',
//   },
//   smallStatValue: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//   },
//   smallStatTitle: {
//     color: '#cbd5e1',
//     fontSize: 10,
//     marginTop: 2,
//   },
//   statusLine: {
//     color: '#e2e8f0',
//     fontSize: 11,
//     marginTop: 7,
//     marginBottom: 7,
//   },
//   compactEmptyCard: {
//     backgroundColor: 'rgba(255,255,255,0.08)',
//     borderRadius: 14,
//     padding: 10,
//   },
//   compactEmptyTitle: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//   },
//   compactEmptyText: {
//     color: '#cbd5e1',
//     fontSize: 11,
//     marginTop: 2,
//   },
//   compactResultList: {
//     maxHeight: 90,
//   },
//   compactResultCard: {
//     backgroundColor: '#ffffff',
//     borderRadius: 13,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     marginBottom: 7,
//   },
//   compactObjectLabel: {
//     color: '#111827',
//     fontSize: 15,
//     fontWeight: '900',
//     textTransform: 'capitalize',
//   },
//   compactConfidence: {
//     color: '#4b5563',
//     fontSize: 11,
//     marginTop: 2,
//   },
//   bottomActions: {
//     flexDirection: 'row',
//     gap: 7,
//     marginTop: 9,
//   },
//   mainActionButton: {
//     flex: 1.3,
//     backgroundColor: '#2563eb',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   mainActionText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '900',
//   },
//   secondaryActionButton: {
//     flex: 1,
//     backgroundColor: '#334155',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   secondaryActionText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '900',
//   },
//   stopMiniButton: {
//     flex: 0.8,
//     backgroundColor: '#ef4444',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   stopMiniText: {
//     color: '#ffffff',
//     fontSize: 13,
//     fontWeight: '900',
//   },
//   modalBackdrop: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.72)',
//     justifyContent: 'center',
//     padding: 18,
//   },
//   modalBox: {
//     backgroundColor: '#0f172a',
//     borderRadius: 24,
//     padding: 20,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   controlsModalBox: {
//     backgroundColor: '#0f172a',
//     borderRadius: 24,
//     padding: 18,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   historyModalBox: {
//     backgroundColor: '#0f172a',
//     borderRadius: 24,
//     padding: 18,
//     borderWidth: 1,
//     borderColor: '#334155',
//     maxHeight: '80%',
//   },
//   modalTitle: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//     marginBottom: 4,
//   },
//   modalSubtitle: {
//     color: '#94a3b8',
//     fontSize: 13,
//   },
//   modelInfoRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     borderBottomWidth: 1,
//     borderBottomColor: '#1e293b',
//     paddingVertical: 10,
//     gap: 10,
//   },
//   modelInfoKey: {
//     color: '#94a3b8',
//     fontSize: 14,
//     fontWeight: '800',
//   },
//   modelInfoValue: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//     flex: 1,
//     textAlign: 'right',
//   },
//   modalCloseButton: {
//     backgroundColor: '#22c55e',
//     paddingVertical: 14,
//     borderRadius: 16,
//     alignItems: 'center',
//     marginTop: 18,
//   },
//   modalCloseText: {
//     color: '#052e16',
//     fontSize: 15,
//     fontWeight: '900',
//   },
//   historyHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   smallCloseButton: {
//     width: 34,
//     height: 34,
//     borderRadius: 17,
//     backgroundColor: '#ef4444',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   smallCloseText: {
//     color: '#ffffff',
//     fontWeight: '900',
//   },
//   controlsGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginTop: 16,
//   },
//   controlButton: {
//     width: '31.7%',
//     backgroundColor: '#1e293b',
//     borderRadius: 15,
//     paddingVertical: 11,
//     paddingHorizontal: 9,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   controlButtonActive: {
//     backgroundColor: '#2563eb',
//     borderColor: '#60a5fa',
//   },
//   controlButtonDisabled: {
//     opacity: 0.45,
//   },
//   controlButtonText: {
//     color: '#cbd5e1',
//     fontSize: 11,
//     fontWeight: '900',
//   },
//   controlButtonTextActive: {
//     color: '#ffffff',
//   },
//   controlButtonValue: {
//     color: '#ffffff',
//     fontSize: 12,
//     fontWeight: '900',
//     marginTop: 4,
//   },
//   confidenceBox: {
//     backgroundColor: '#020617',
//     borderRadius: 16,
//     padding: 12,
//     marginTop: 12,
//   },
//   confidenceTitle: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//     marginBottom: 10,
//   },
//   confidenceButtons: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//   },
//   adjustButton: {
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   adjustButtonText: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//   },
//   confidenceBar: {
//     flex: 1,
//     height: 12,
//     backgroundColor: '#1e293b',
//     borderRadius: 999,
//     overflow: 'hidden',
//   },
//   confidenceFill: {
//     height: 12,
//     backgroundColor: '#22c55e',
//     borderRadius: 999,
//   },
//   actionRow: {
//     flexDirection: 'row',
//     gap: 10,
//     marginTop: 12,
//   },
//   captureButton: {
//     flex: 1,
//     backgroundColor: '#22c55e',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//   },
//   captureButtonText: {
//     color: '#052e16',
//     fontWeight: '900',
//     fontSize: 14,
//   },
//   historyButton: {
//     flex: 1,
//     backgroundColor: '#334155',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//   },
//   historyButtonText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 14,
//   },
//   historyList: {
//     marginTop: 14,
//   },
//   historyItem: {
//     backgroundColor: '#111827',
//     borderRadius: 15,
//     padding: 12,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   historyObject: {
//     color: '#ffffff',
//     fontSize: 17,
//     fontWeight: '900',
//     textTransform: 'capitalize',
//   },
//   historyText: {
//     color: '#cbd5e1',
//     fontSize: 12,
//     marginTop: 4,
//   },
//   historyUri: {
//     color: '#60a5fa',
//     fontSize: 11,
//     marginTop: 4,
//   },
//   emptyHistory: {
//     backgroundColor: '#111827',
//     borderRadius: 15,
//     padding: 18,
//   },
//   emptyHistoryTitle: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//   },
//   emptyHistoryText: {
//     color: '#94a3b8',
//     fontSize: 13,
//     marginTop: 5,
//   },
//   clearButton: {
//     backgroundColor: '#ef4444',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   clearButtonText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 15,
//   },
// });




// import React, {useEffect, useMemo, useRef, useState} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   ScrollView,
//   Pressable,
//   StatusBar,
//   useWindowDimensions,
//   Modal,
//   Image,
//   Switch,
//   Vibration,
// } from 'react-native';
// import {SafeAreaView} from 'react-native-safe-area-context';
// import {
//   Camera,
//   useCameraDevice,
//   useCameraPermission,
//   useFrameProcessor,
//   runAtTargetFps,
// } from 'react-native-vision-camera';
// import {loadTensorflowModel} from 'react-native-fast-tflite';
// import RNFS from 'react-native-fs';
// import {NitroModules} from 'react-native-nitro-modules';
// import {useResizePlugin} from 'vision-camera-resize-plugin';
// import {useRunOnJS} from 'react-native-worklets-core';
// import Tts from 'react-native-tts';
// import ViewShot from 'react-native-view-shot';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import {COCO_LABELS} from './src/labels/cocoLabels';

// const MODEL_SIZE = 320;
// const CHANNELS = 84;
// const NMS_LIMIT = 0.45;
// const MAX_CANDIDATES = 40;
// const MAX_RESULTS = 5;
// const OUTPUT_LAYOUT = 'channel_first';
// const NORMALIZE_INPUT = false;

// const HISTORY_KEY = 'SMARTVISION_AI_HISTORY_V4';
// const SETTINGS_KEY = 'SMARTVISION_AI_SETTINGS_V1';

// const FPS_MODES = {Fast: 8, Balanced: 5, Accurate: 3};

// const CATEGORY_FILTERS = [
//   {label: 'All', classIds: []},
//   {label: 'People', classIds: [0]},
//   {label: 'Vehicles', classIds: [1, 2, 3, 5, 7]},
//   {label: 'Electronics', classIds: [62, 63, 64, 65, 66, 67]},
//   {label: 'Daily Objects', classIds: [24, 26, 28, 39, 41, 73]},
//   {label: 'Furniture', classIds: [56, 57, 59, 60]},
//   {label: 'Food', classIds: [46, 47, 48, 49, 50, 51, 52, 53, 54, 55]},
// ];

// const TARGET_OBJECTS = [
//   {label: 'None', classId: -1},
//   {label: 'Person', classId: 0},
//   {label: 'Car', classId: 2},
//   {label: 'Bottle', classId: 39},
//   {label: 'Cup', classId: 41},
//   {label: 'Chair', classId: 56},
//   {label: 'Laptop', classId: 63},
//   {label: 'Cell phone', classId: 67},
//   {label: 'Book', classId: 73},
// ];

// function getLabel(classId) {
//   return COCO_LABELS[classId] || `Class ${classId}`;
// }

// function makeId() {
//   return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
// }

// function getDateTime() {
//   return new Date().toLocaleString();
// }

// function createEmptySession() {
//   return {
//     startedAt: Date.now(),
//     stoppedAt: null,
//     totalDetections: 0,
//     screenshots: 0,
//     highestConfidence: 0,
//     highestObject: 'None',
//     objectCounts: {},
//   };
// }

// function formatDuration(ms) {
//   const totalSeconds = Math.max(0, Math.floor(ms / 1000));
//   const minutes = Math.floor(totalSeconds / 60);
//   const seconds = totalSeconds % 60;
//   return minutes <= 0 ? `${seconds}s` : `${minutes}m ${seconds}s`;
// }

// function normalizeFileUrl(uri) {
//   if (!uri) return '';
//   if (uri.startsWith('file://') || uri.startsWith('content://')) return uri;
//   return `file://${uri}`;
// }

// function SmallStat({title, value}) {
//   return (
//     <View style={styles.statBox}>
//       <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
//       <Text style={styles.statTitle}>{title}</Text>
//     </View>
//   );
// }

// function ControlButton({label, value, active, disabled, onPress}) {
//   return (
//     <Pressable
//       disabled={disabled}
//       onPress={onPress}
//       style={[styles.controlButton, active && styles.controlActive, disabled && styles.disabled]}>
//       <Text style={styles.controlLabel}>{label}</Text>
//       <Text style={styles.controlValue} numberOfLines={1}>{value}</Text>
//     </Pressable>
//   );
// }

// function ModelInfoModal({visible, onClose, fpsMode, detectionFps, confidenceLimit, selectedFilter, selectedTarget, debugInfo}) {
//   const debugLabel = debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.modalBox}>
//           <Text style={styles.modalTitle}>Offline Model Information</Text>
//           <Text style={styles.modalSub}>On-device YOLOv8 TFLite inference</Text>
//           <InfoRow k="App" v="SmartVision AI Mobile" />
//           <InfoRow k="Model" v="YOLOv8 TFLite" />
//           <InfoRow k="Input" v="320 × 320 × 3" />
//           <InfoRow k="Output" v="84 × 2100" />
//           <InfoRow k="Classes" v="COCO 80" />
//           <InfoRow k="Processing" v="100% Offline" />
//           <InfoRow k="FPS Mode" v={`${fpsMode} / ${detectionFps} FPS`} />
//           <InfoRow k="Confidence" v={`${Math.round(confidenceLimit * 100)}%`} />
//           <InfoRow k="Category" v={selectedFilter} />
//           <InfoRow k="Target" v={selectedTarget} />
//           <InfoRow k="Status" v={debugInfo.status} />
//           <InfoRow k="Max Score" v={`${debugInfo.maxScore}% ${debugLabel}`} />
//           <Pressable style={styles.greenButton} onPress={onClose}><Text style={styles.greenText}>Close</Text></Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function InfoRow({k, v}) {
//   return (
//     <View style={styles.infoRow}>
//       <Text style={styles.infoKey}>{k}</Text>
//       <Text style={styles.infoValue}>{v}</Text>
//     </View>
//   );
// }

// function HistoryModal({visible, onClose, history, onClear}) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Detection History</Text>
//               <Text style={styles.modalSub}>Saved locally on this mobile</Text>
//             </View>
//             <Pressable style={styles.closeBtn} onPress={onClose}><Text style={styles.closeText}>X</Text></Pressable>
//           </View>
//           <ScrollView style={styles.modalScroll}>
//             {history.length === 0 ? (
//               <View style={styles.emptyBox}>
//                 <Text style={styles.emptyTitle}>No history saved</Text>
//                 <Text style={styles.emptyText}>Detected objects and captured images will appear here.</Text>
//               </View>
//             ) : history.map(item => (
//               <View key={item.id} style={styles.historyItem}>
//                 {item.imageUri ? <Image source={{uri: normalizeFileUrl(item.imageUri)}} style={styles.historyImage} /> : null}
//                 <Text style={styles.historyObject}>{item.objectName}</Text>
//                 <Text style={styles.historyText}>Confidence: {item.confidence}% | Count: {item.objectCount}</Text>
//                 <Text style={styles.historyText}>{item.dateTime}</Text>
//               </View>
//             ))}
//           </ScrollView>
//           <Pressable style={styles.redButton} onPress={onClear}><Text style={styles.whiteBold}>Clear History</Text></Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function ControlsModal(props) {
//   const {
//     visible, onClose, cameraPosition, toggleCamera, torchOn, setTorchOn, device,
//     voiceEnabled, setVoiceEnabled, soundEnabled, setSoundEnabled, detectionPaused,
//     setDetectionPaused, fpsMode, cycleFpsMode, selectedFilter, cycleFilter,
//     selectedTarget, cycleTarget, confidenceLimit, changeConfidence, captureScreenshot,
//     openHistory, openSettings,
//   } = props;

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Control Center</Text>
//               <Text style={styles.modalSub}>Camera, detection, target and alerts</Text>
//             </View>
//             <Pressable style={styles.closeBtn} onPress={onClose}><Text style={styles.closeText}>X</Text></Pressable>
//           </View>
//           <View style={styles.controlGrid}>
//             <ControlButton label="Camera" value={cameraPosition === 'back' ? 'Back' : 'Front'} active={cameraPosition === 'front'} onPress={toggleCamera} />
//             <ControlButton label="Flash" value={torchOn ? 'ON' : 'OFF'} active={torchOn} disabled={cameraPosition === 'front' || !device?.hasTorch} onPress={() => { if (cameraPosition === 'back' && device?.hasTorch) setTorchOn(v => !v); }} />
//             <ControlButton label="Voice" value={voiceEnabled ? 'ON' : 'OFF'} active={voiceEnabled} onPress={() => { Tts.stop(); setVoiceEnabled(v => !v); }} />
//             <ControlButton label="Sound" value={soundEnabled ? 'ON' : 'OFF'} active={soundEnabled} onPress={() => setSoundEnabled(v => !v)} />
//             <ControlButton label="Detection" value={detectionPaused ? 'Paused' : 'Running'} active={!detectionPaused} onPress={() => { Tts.stop(); setDetectionPaused(v => !v); }} />
//             <ControlButton label="FPS" value={fpsMode} active={fpsMode === 'Fast'} onPress={cycleFpsMode} />
//             <ControlButton label="Category" value={selectedFilter} active={selectedFilter !== 'All'} onPress={cycleFilter} />
//             <ControlButton label="Target" value={selectedTarget} active={selectedTarget !== 'None'} onPress={cycleTarget} />
//             <ControlButton label="Settings" value="Open" active={false} onPress={openSettings} />
//           </View>
//           <View style={styles.confBox}>
//             <Text style={styles.confTitle}>Confidence: {Math.round(confidenceLimit * 100)}%</Text>
//             <View style={styles.confRow}>
//               <Pressable style={styles.adjustBtn} onPress={() => changeConfidence(-0.05)}><Text style={styles.adjustText}>-</Text></Pressable>
//               <View style={styles.confBar}><View style={[styles.confFill, {width: `${Math.round(confidenceLimit * 100)}%`}]} /></View>
//               <Pressable style={styles.adjustBtn} onPress={() => changeConfidence(0.05)}><Text style={styles.adjustText}>+</Text></Pressable>
//             </View>
//           </View>
//           <View style={styles.actionRow}>
//             <Pressable style={styles.greenSmall} onPress={captureScreenshot}><Text style={styles.greenText}>Capture</Text></Pressable>
//             <Pressable style={styles.graySmall} onPress={openHistory}><Text style={styles.whiteBold}>History</Text></Pressable>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function SettingsModal(props) {
//   const {
//     visible, onClose, voiceEnabled, setVoiceEnabled, soundEnabled, setSoundEnabled,
//     autoSaveEnabled, setAutoSaveEnabled, defaultCamera, setDefaultCamera,
//     selectedFilter, cycleFilter, selectedTarget, cycleTarget, fpsMode, cycleFpsMode,
//     confidenceLimit, changeConfidence, clearHistory,
//   } = props;

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Settings</Text>
//               <Text style={styles.modalSub}>Customize SmartVision AI</Text>
//             </View>
//             <Pressable style={styles.closeBtn} onPress={onClose}><Text style={styles.closeText}>X</Text></Pressable>
//           </View>
//           <ScrollView style={styles.modalScroll}>
//             <SettingSwitch title="Voice Alert" value={voiceEnabled} onValueChange={setVoiceEnabled} />
//             <SettingSwitch title="Sound / Vibration Alert" value={soundEnabled} onValueChange={setSoundEnabled} />
//             <SettingSwitch title="Auto Save History" value={autoSaveEnabled} onValueChange={setAutoSaveEnabled} />
//             <SettingButton title="Default Camera" value={defaultCamera} onPress={() => setDefaultCamera(v => (v === 'back' ? 'front' : 'back'))} />
//             <SettingButton title="Category Filter" value={selectedFilter} onPress={cycleFilter} />
//             <SettingButton title="Target Object Search" value={selectedTarget} onPress={cycleTarget} />
//             <SettingButton title="FPS Mode" value={fpsMode} onPress={cycleFpsMode} />
//             <View style={styles.confBox}>
//               <Text style={styles.confTitle}>Confidence: {Math.round(confidenceLimit * 100)}%</Text>
//               <View style={styles.confRow}>
//                 <Pressable style={styles.adjustBtn} onPress={() => changeConfidence(-0.05)}><Text style={styles.adjustText}>-</Text></Pressable>
//                 <View style={styles.confBar}><View style={[styles.confFill, {width: `${Math.round(confidenceLimit * 100)}%`}]} /></View>
//                 <Pressable style={styles.adjustBtn} onPress={() => changeConfidence(0.05)}><Text style={styles.adjustText}>+</Text></Pressable>
//               </View>
//             </View>
//             <View style={styles.aboutBox}>
//               <Text style={styles.aboutTitle}>About App</Text>
//               <Text style={styles.aboutText}>SmartVision AI Mobile runs YOLOv8 TFLite object detection directly on Android. Detection works offline.</Text>
//             </View>
//             <Pressable style={styles.redButton} onPress={clearHistory}><Text style={styles.whiteBold}>Clear History</Text></Pressable>
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function SettingSwitch({title, value, onValueChange}) {
//   return <View style={styles.settingRow}><Text style={styles.settingText}>{title}</Text><Switch value={value} onValueChange={onValueChange} /></View>;
// }

// function SettingButton({title, value, onPress}) {
//   return <View style={styles.settingBlock}><Text style={styles.settingLabel}>{title}</Text><Pressable style={styles.settingButton} onPress={onPress}><Text style={styles.settingButtonText}>{value}</Text></Pressable></View>;
// }

// function SessionSummaryModal({visible, onClose, summary}) {
//   if (!summary) return null;
//   const durationMs = (summary.stoppedAt || Date.now()) - (summary.startedAt || Date.now());
//   const sortedObjects = Object.entries(summary.objectCounts || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.modalBox}>
//           <Text style={styles.modalTitle}>Session Summary</Text>
//           <Text style={styles.modalSub}>Detection performance report</Text>
//           <View style={styles.statsRow}>
//             <SmallStat title="Duration" value={formatDuration(durationMs)} />
//             <SmallStat title="Objects" value={summary.totalDetections} />
//             <SmallStat title="Screenshots" value={summary.screenshots} />
//           </View>
//           <InfoRow k="Top Object" v={summary.highestObject} />
//           <InfoRow k="Highest Confidence" v={`${summary.highestConfidence}%`} />
//           <Text style={styles.sectionTitle}>Most Detected</Text>
//           {sortedObjects.length === 0 ? <Text style={styles.emptyText}>No objects detected.</Text> : sortedObjects.map(([name, count]) => (
//             <View key={name} style={styles.summaryRow}><Text style={styles.summaryName}>{name}</Text><Text style={styles.summaryCount}>{count}</Text></View>
//           ))}
//           <Pressable style={styles.greenButton} onPress={onClose}><Text style={styles.greenText}>Close</Text></Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// export default function App() {
//   const {hasPermission, requestPermission} = useCameraPermission();
//   const {width: screenWidth, height: screenHeight} = useWindowDimensions();

//   const [showSplash, setShowSplash] = useState(true);
//   const [started, setStarted] = useState(false);
//   const [cameraPosition, setCameraPosition] = useState('back');
//   const [cameraSwitching, setCameraSwitching] = useState(false);
//   const [torchOn, setTorchOn] = useState(false);
//   const [voiceEnabled, setVoiceEnabled] = useState(true);
//   const [soundEnabled, setSoundEnabled] = useState(true);
//   const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
//   const [defaultCamera, setDefaultCamera] = useState('back');
//   const [detectionPaused, setDetectionPaused] = useState(false);
//   const [confidenceLimit, setConfidenceLimit] = useState(0.6);
//   const [fpsMode, setFpsMode] = useState('Balanced');
//   const [selectedFilter, setSelectedFilter] = useState('All');
//   const [selectedTarget, setSelectedTarget] = useState('None');
//   const [detections, setDetections] = useState([]);
//   const [history, setHistory] = useState([]);
//   const [currentDateTime, setCurrentDateTime] = useState(getDateTime());
//   const [showInfo, setShowInfo] = useState(false);
//   const [showHistory, setShowHistory] = useState(false);
//   const [showControls, setShowControls] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [showSummary, setShowSummary] = useState(false);
//   const [session, setSession] = useState(createEmptySession());
//   const [lastSummary, setLastSummary] = useState(null);
//   const [debugInfo, setDebugInfo] = useState({boxCount: 0, maxScore: 0, maxClass: -1, status: 'Waiting'});
//   const [tfliteModel, setTfliteModel] = useState({state: 'loading', model: undefined, error: ''});

//   const device = useCameraDevice(cameraPosition);
//   const viewShotRef = useRef(null);
//   const lastSpokenRef = useRef({label: '', time: 0});
//   const lastSavedRef = useRef({label: '', time: 0});
//   const lastVibrationRef = useRef(0);

//   const selectedFilterInfo = useMemo(() => CATEGORY_FILTERS.find(item => item.label === selectedFilter) || CATEGORY_FILTERS[0], [selectedFilter]);
//   const selectedTargetInfo = useMemo(() => TARGET_OBJECTS.find(item => item.label === selectedTarget) || TARGET_OBJECTS[0], [selectedTarget]);
//   const allowedClassIds = selectedFilterInfo.classIds;
//   const targetClassId = selectedTargetInfo.classId;
//   const detectionFps = FPS_MODES[fpsMode] || 5;
//   const model = tfliteModel.state === 'loaded' ? tfliteModel.model : undefined;
//   const boxedModel = useMemo(() => (model != null ? NitroModules.box(model) : undefined), [model]);
//   const {resize} = useResizePlugin();

//   const updateResult = useRunOnJS((items, info) => {
//     setDetections(items);
//     setDebugInfo(info);
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => setShowSplash(false), 1300);
//     return () => clearTimeout(timer);
//   }, []);

//   useEffect(() => {
//     const timer = setInterval(() => setCurrentDateTime(getDateTime()), 1000);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     loadHistory();
//     loadSettings();
//   }, []);

//   useEffect(() => { saveHistory(history); }, [history]);

//   useEffect(() => {
//     saveSettings();
//   }, [voiceEnabled, soundEnabled, autoSaveEnabled, defaultCamera, confidenceLimit, fpsMode, selectedFilter, selectedTarget]);

//   useEffect(() => {
//     Tts.setDefaultRate(0.48);
//     Tts.setDefaultPitch(1.0);
//     Tts.setDefaultLanguage('en-IN').catch(() => {});
//   }, []);

//   useEffect(() => {
//     let cancelled = false;
//     async function loadModelFromAndroidAssets() {
//       try {
//         setTfliteModel({state: 'loading', model: undefined, error: ''});
//         const modelPath = `${RNFS.DocumentDirectoryPath}/best.tflite`;
//         const exists = await RNFS.exists(modelPath);
//         if (!exists) await RNFS.copyFileAssets('best.tflite', modelPath);
//         const loadedModel = await loadTensorflowModel({url: `file://${modelPath}`}, []);
//         if (!cancelled) setTfliteModel({state: 'loaded', model: loadedModel, error: ''});
//       } catch (error) {
//         if (!cancelled) setTfliteModel({state: 'error', model: undefined, error: String(error?.message || error)});
//       }
//     }
//     loadModelFromAndroidAssets();
//     return () => { cancelled = true; };
//   }, []);

//   useEffect(() => {
//     if (!started || detectionPaused || cameraSwitching || detections.length === 0) return;
//     const top = detections[0];
//     const label = getLabel(top.classId);
//     const now = Date.now();
//     const shouldSave = lastSavedRef.current.label !== label || now - lastSavedRef.current.time > 7000;

//     if (autoSaveEnabled && shouldSave) {
//       lastSavedRef.current = {label, time: now};
//       setHistory(prev => [{id: makeId(), objectName: label, confidence: top.confidence, objectCount: detections.length, dateTime: getDateTime(), timestamp: now, imageUri: ''}, ...prev].slice(0, 50));
//     }

//     if (voiceEnabled) {
//       const timeGapOk = now - lastSpokenRef.current.time > 7000;
//       const objectChanged = lastSpokenRef.current.label !== label;
//       const targetFound = selectedTarget !== 'None' && label === selectedTarget;
//       const importantObject = label === 'person' || label === 'cell phone';
//       if (top.confidence >= 45 && (objectChanged || timeGapOk)) {
//         lastSpokenRef.current = {label, time: now};
//         Tts.stop();
//         if (targetFound) Tts.speak(`Target found. ${label} detected`);
//         else if (importantObject) Tts.speak(`Alert. ${label} detected`);
//         else Tts.speak(`${label} detected`);
//       }
//     }

//     if (soundEnabled && top.confidence >= 45 && now - lastVibrationRef.current > 2500) {
//       lastVibrationRef.current = now;
//       Vibration.vibrate(180);
//     }
//   }, [detections, started, detectionPaused, cameraSwitching, voiceEnabled, soundEnabled, autoSaveEnabled, selectedTarget]);

//   useEffect(() => {
//     if (!started || detectionPaused || detections.length === 0) return;
//     setSession(prev => {
//       const next = {...prev, totalDetections: prev.totalDetections + detections.length, objectCounts: {...prev.objectCounts}};
//       detections.forEach(item => {
//         const name = getLabel(item.classId);
//         next.objectCounts[name] = (next.objectCounts[name] || 0) + 1;
//         if (item.confidence > next.highestConfidence) {
//           next.highestConfidence = item.confidence;
//           next.highestObject = name;
//         }
//       });
//       return next;
//     });
//   }, [detections, started, detectionPaused]);

//   async function loadHistory() {
//     try {
//       const stored = await AsyncStorage.getItem(HISTORY_KEY);
//       if (stored) setHistory(JSON.parse(stored));
//     } catch (error) { console.log('History load error:', error); }
//   }

//   async function saveHistory(items) {
//     try { await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items)); }
//     catch (error) { console.log('History save error:', error); }
//   }

//   async function loadSettings() {
//     try {
//       const stored = await AsyncStorage.getItem(SETTINGS_KEY);
//       if (!stored) return;
//       const settings = JSON.parse(stored);
//       setVoiceEnabled(settings.voiceEnabled ?? true);
//       setSoundEnabled(settings.soundEnabled ?? true);
//       setAutoSaveEnabled(settings.autoSaveEnabled ?? true);
//       setDefaultCamera(settings.defaultCamera ?? 'back');
//       setConfidenceLimit(settings.confidenceLimit ?? 0.6);
//       setFpsMode(settings.fpsMode ?? 'Balanced');
//       setSelectedFilter(settings.selectedFilter ?? 'All');
//       setSelectedTarget(settings.selectedTarget ?? 'None');
//     } catch (error) { console.log('Settings load error:', error); }
//   }

//   async function saveSettings() {
//     try {
//       const settings = {voiceEnabled, soundEnabled, autoSaveEnabled, defaultCamera, confidenceLimit, fpsMode, selectedFilter, selectedTarget};
//       await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
//     } catch (error) { console.log('Settings save error:', error); }
//   }

//   async function clearHistory() {
//     setHistory([]);
//     await AsyncStorage.removeItem(HISTORY_KEY);
//   }

//   async function handleStart() {
//     const granted = await requestPermission();
//     if (granted) {
//       setCameraPosition(defaultCamera);
//       setSession(createEmptySession());
//       setLastSummary(null);
//       setStarted(true);
//     }
//   }

//   function toggleCamera() {
//     Tts.stop();
//     setCameraSwitching(true);
//     setDetections([]);
//     setTorchOn(false);
//     setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'));
//     setTimeout(() => setCameraSwitching(false), 900);
//   }

//   function cycleFpsMode() {
//     if (fpsMode === 'Fast') setFpsMode('Balanced');
//     else if (fpsMode === 'Balanced') setFpsMode('Accurate');
//     else setFpsMode('Fast');
//   }

//   function changeConfidence(delta) {
//     setConfidenceLimit(prev => Number(Math.min(0.95, Math.max(0.1, prev + delta)).toFixed(2)));
//   }

//   function cycleFilter() {
//     const index = CATEGORY_FILTERS.findIndex(item => item.label === selectedFilter);
//     setSelectedFilter(CATEGORY_FILTERS[(index + 1) % CATEGORY_FILTERS.length].label);
//     setDetections([]);
//   }

//   function cycleTarget() {
//     const index = TARGET_OBJECTS.findIndex(item => item.label === selectedTarget);
//     setSelectedTarget(TARGET_OBJECTS[(index + 1) % TARGET_OBJECTS.length].label);
//     setDetections([]);
//   }

//   function getHighestDetection() {
//     return detections.length > 0 ? detections[0] : null;
//   }

//   async function captureScreenshot() {
//     try {
//       if (!viewShotRef.current) return '';
//       const uri = await viewShotRef.current.capture();
//       const top = getHighestDetection();
//       const entry = {
//         id: makeId(),
//         objectName: top ? getLabel(top.classId) : 'No object',
//         confidence: top ? top.confidence : 0,
//         objectCount: detections.length,
//         dateTime: getDateTime(),
//         timestamp: Date.now(),
//         imageUri: uri,
//       };
//       setHistory(prev => [entry, ...prev].slice(0, 50));
//       setSession(prev => ({...prev, screenshots: prev.screenshots + 1}));
//       if (voiceEnabled) { Tts.stop(); Tts.speak('Screenshot captured'); }
//       return uri;
//     } catch (error) {
//       console.log('Screenshot error:', error);
//       return '';
//     }
//   }

//   function stopDetectionAndShowSummary() {
//     Tts.stop();
//     const finalSummary = {...session, stoppedAt: Date.now()};
//     setLastSummary(finalSummary);
//     setShowSummary(true);
//     setDetections([]);
//     setTorchOn(false);
//     setStarted(false);
//   }

//   const frameProcessor = useFrameProcessor(
//     frame => {
//       'worklet';
//       if (detectionPaused || cameraSwitching) return;
//       runAtTargetFps(detectionFps, () => {
//         'worklet';
//         if (boxedModel == null) {
//           updateResult([], {boxCount: 0, maxScore: 0, maxClass: -1, status: 'Model not ready'});
//           return;
//         }
//         function getOutputValue(output, boxCount, boxIndex, channelIndex) {
//           if (OUTPUT_LAYOUT === 'box_first') return output[boxIndex * CHANNELS + channelIndex];
//           return output[channelIndex * boxCount + boxIndex];
//         }
//         function clamp(value, min, max) {
//           if (value < min) return min;
//           if (value > max) return max;
//           return value;
//         }
//         function normalizeBoxValue(value) {
//           if (value > 2) return value / MODEL_SIZE;
//           return value;
//         }
//         function calculateIou(a, b) {
//           const x1 = Math.max(a.x, b.x);
//           const y1 = Math.max(a.y, b.y);
//           const x2 = Math.min(a.x + a.w, b.x + b.w);
//           const y2 = Math.min(a.y + a.h, b.y + b.h);
//           const intersectionW = Math.max(0, x2 - x1);
//           const intersectionH = Math.max(0, y2 - y1);
//           const intersectionArea = intersectionW * intersectionH;
//           const unionArea = a.w * a.h + b.w * b.h - intersectionArea;
//           if (unionArea <= 0) return 0;
//           return intersectionArea / unionArea;
//         }
//         const tflite = boxedModel.unbox();
//         const resized = resize(frame, {scale: {width: MODEL_SIZE, height: MODEL_SIZE}, pixelFormat: 'rgb', dataType: 'float32'});
//         let inputBuffer;
//         if (NORMALIZE_INPUT) {
//           const rawInput = new Float32Array(resized.buffer, resized.byteOffset, resized.byteLength / 4);
//           const normalizedInput = new Float32Array(rawInput.length);
//           for (let i = 0; i < rawInput.length; i++) normalizedInput[i] = rawInput[i] / 255.0;
//           inputBuffer = normalizedInput.buffer;
//         } else {
//           inputBuffer = resized.buffer.slice(resized.byteOffset, resized.byteOffset + resized.byteLength);
//         }
//         const outputs = tflite.runSync([inputBuffer]);
//         if (outputs.length === 0 || outputs[0] == null) {
//           updateResult([], {boxCount: 0, maxScore: 0, maxClass: -1, status: 'No model output'});
//           return;
//         }
//         const output = new Float32Array(outputs[0]);
//         const boxCount = Math.floor(output.length / CHANNELS);
//         if (boxCount <= 0) {
//           updateResult([], {boxCount: 0, maxScore: 0, maxClass: -1, status: 'Invalid output'});
//           return;
//         }
//         const candidates = [];
//         let maxScoreOverall = 0;
//         let maxClassOverall = -1;
//         for (let i = 0; i < boxCount; i++) {
//           let bestScore = 0;
//           let bestClass = -1;
//           for (let c = 0; c < 80; c++) {
//             const score = getOutputValue(output, boxCount, i, 4 + c);
//             if (score > bestScore) {
//               bestScore = score;
//               bestClass = c;
//             }
//           }
//           if (bestScore > maxScoreOverall) {
//             maxScoreOverall = bestScore;
//             maxClassOverall = bestClass;
//           }
//           if (targetClassId !== -1 && bestClass !== targetClassId) continue;
//           if (targetClassId === -1 && allowedClassIds.length > 0 && !allowedClassIds.includes(bestClass)) continue;
//           if (bestScore >= confidenceLimit && bestClass >= 0) {
//             const cx = normalizeBoxValue(getOutputValue(output, boxCount, i, 0));
//             const cy = normalizeBoxValue(getOutputValue(output, boxCount, i, 1));
//             const bw = normalizeBoxValue(getOutputValue(output, boxCount, i, 2));
//             const bh = normalizeBoxValue(getOutputValue(output, boxCount, i, 3));
//             const x = clamp(cx - bw / 2, 0, 1);
//             const y = clamp(cy - bh / 2, 0, 1);
//             const w = clamp(bw, 0, 1);
//             const h = clamp(bh, 0, 1);
//             if (w > 0.02 && h > 0.02) candidates.push({classId: bestClass, confidence: Math.round(bestScore * 100), x, y, w, h});
//           }
//         }
//         candidates.sort((a, b) => b.confidence - a.confidence);
//         const limitedCandidates = candidates.slice(0, MAX_CANDIDATES);
//         const finalDetections = [];
//         for (let i = 0; i < limitedCandidates.length; i++) {
//           const item = limitedCandidates[i];
//           let shouldAdd = true;
//           for (let j = 0; j < finalDetections.length; j++) {
//             const existing = finalDetections[j];
//             if (existing.classId === item.classId && calculateIou(existing, item) > NMS_LIMIT) {
//               shouldAdd = false;
//               break;
//             }
//           }
//           if (shouldAdd) finalDetections.push(item);
//           if (finalDetections.length >= MAX_RESULTS) break;
//         }
//         updateResult(finalDetections, {boxCount, maxScore: Math.round(maxScoreOverall * 100), maxClass: maxClassOverall, status: finalDetections.length > 0 ? 'Detected' : 'Running'});
//       });
//     },
//     [boxedModel, detectionPaused, cameraSwitching, detectionFps, confidenceLimit, allowedClassIds, targetClassId],
//   );

//   const highestDetection = getHighestDetection();
//   const highestLabel = highestDetection ? getLabel(highestDetection.classId) : 'None';
//   const highestConfidence = highestDetection ? highestDetection.confidence : 0;
//   const debugLabel = debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

//   if (showSplash) {
//     return (
//       <SafeAreaView style={styles.splash}>
//         <StatusBar barStyle="light-content" backgroundColor="#020617" />
//         <View style={styles.splashLogo}><Text style={styles.splashLogoText}>AI</Text></View>
//         <Text style={styles.splashTitle}>SmartVision AI</Text>
//         <Text style={styles.splashSubtitle}>Offline YOLOv8 Edge AI Mobile App</Text>
//         <ActivityIndicator size="large" color="#22c55e" style={{marginTop: 24}} />
//       </SafeAreaView>
//     );
//   }

//   if (!started) {
//     return (
//       <SafeAreaView style={styles.landing}>
//         <StatusBar barStyle="light-content" backgroundColor="#050816" />
//         <View style={styles.heroCard}>
//           <View style={styles.logoBox}><Text style={styles.logoText}>AI</Text></View>
//           <Text style={styles.heroTitle}>SmartVision AI Mobile</Text>
//           <Text style={styles.heroText}>Offline real-time object detection with YOLOv8 TFLite, live bounding boxes, category filters, target search mode, voice alert, vibration alert, screenshot capture, local history, settings page and session summary.</Text>
//           <View style={styles.featureWrap}>
//             {['Offline AI', 'COCO 80', 'Voice Alert', 'Target Mode', 'History', 'Summary'].map(x => <Text key={x} style={styles.feature}>{x}</Text>)}
//           </View>
//           <View style={styles.statsRow}>
//             <SmallStat title="Mode" value={fpsMode} />
//             <SmallStat title="Filter" value={selectedFilter} />
//             <SmallStat title="Target" value={selectedTarget} />
//           </View>
//           <Pressable style={styles.greenButton} onPress={handleStart}><Text style={styles.greenText}>Enter App</Text></Pressable>
//           <View style={styles.actionRow}>
//             <Pressable style={styles.graySmall} onPress={() => setShowInfo(true)}><Text style={styles.whiteBold}>Model Info</Text></Pressable>
//             <Pressable style={styles.graySmall} onPress={() => setShowSettings(true)}><Text style={styles.whiteBold}>Settings</Text></Pressable>
//           </View>
//           <Text style={styles.note}>Works offline • No internet required for detection</Text>
//         </View>
//         <ModelInfoModal visible={showInfo} onClose={() => setShowInfo(false)} fpsMode={fpsMode} detectionFps={detectionFps} confidenceLimit={confidenceLimit} selectedFilter={selectedFilter} selectedTarget={selectedTarget} debugInfo={debugInfo} />
//         <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} autoSaveEnabled={autoSaveEnabled} setAutoSaveEnabled={setAutoSaveEnabled} defaultCamera={defaultCamera} setDefaultCamera={setDefaultCamera} selectedFilter={selectedFilter} cycleFilter={cycleFilter} selectedTarget={selectedTarget} cycleTarget={cycleTarget} fpsMode={fpsMode} cycleFpsMode={cycleFpsMode} confidenceLimit={confidenceLimit} changeConfidence={changeConfidence} clearHistory={clearHistory} />
//       </SafeAreaView>
//     );
//   }

//   if (!hasPermission) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>Camera Permission Required</Text>
//         <Text style={styles.centerText}>SmartVision AI needs camera access to detect objects in real time. All detection processing happens offline on your mobile.</Text>
//         <Pressable style={styles.greenButton} onPress={handleStart}><Text style={styles.greenText}>Allow Camera</Text></Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (device == null) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>No Camera Found</Text>
//         <Text style={styles.centerText}>Camera is not available.</Text>
//         <Pressable style={styles.greenButton} onPress={toggleCamera}><Text style={styles.greenText}>Try Other Camera</Text></Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'loading') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <ActivityIndicator size="large" color="#22c55e" />
//         <Text style={styles.centerTitle}>Loading AI Model...</Text>
//         <Text style={styles.centerText}>Please wait.</Text>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'error') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.errorTitle}>Model Loading Error</Text>
//         <Text style={styles.centerText}>{tfliteModel.error || 'Failed to load best.tflite'}</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#000000" />
//       <ViewShot ref={viewShotRef} style={styles.captureArea} options={{format: 'jpg', quality: 0.92}}>
//         {cameraSwitching ? (
//           <View style={styles.switchingOverlay}>
//             <ActivityIndicator size="large" color="#22c55e" />
//             <Text style={styles.switchingText}>Switching camera...</Text>
//           </View>
//         ) : (
//           <Camera
//             key={cameraPosition}
//             style={StyleSheet.absoluteFill}
//             device={device}
//             isActive={started && !cameraSwitching}
//             frameProcessor={frameProcessor}
//             pixelFormat="yuv"
//             torch={torchOn && cameraPosition === 'back' && device?.hasTorch ? 'on' : 'off'}
//             androidPreviewViewType="texture-view"
//           />
//         )}

//         {detections.map((item, index) => {
//           const left = item.x * screenWidth;
//           const top = item.y * screenHeight;
//           const width = item.w * screenWidth;
//           const height = item.h * screenHeight;
//           return (
//             <View key={`${item.classId}-${index}`} style={[styles.boundingBox, {left, top, width, height}]}>
//               <Text style={styles.boundingText}>{getLabel(item.classId)} {item.confidence}%</Text>
//             </View>
//           );
//         })}

//         <SafeAreaView style={styles.topBar}>
//           <View style={{flex: 1}}>
//             <Text style={styles.appTitle}>SmartVision AI</Text>
//             <Text style={styles.appSubtitle}>
//               {cameraSwitching ? 'Switching camera...' : detectionPaused ? 'Detection paused' : detections.length > 0 ? `${detections.length} detected | Top: ${highestLabel} ${highestConfidence}%` : selectedTarget !== 'None' ? `Searching for ${selectedTarget}...` : `Scanning | Max: ${debugInfo.maxScore}% ${debugLabel}`}
//             </Text>
//             <Text style={styles.dateText}>{currentDateTime}</Text>
//           </View>
//           <View style={styles.topActions}>
//             <Pressable style={styles.roundButton} onPress={() => setShowInfo(true)}><Text style={styles.roundText}>i</Text></Pressable>
//             <Pressable style={styles.roundButton} onPress={() => setShowSettings(true)}><Text style={styles.roundText}>⚙</Text></Pressable>
//             <View style={detectionPaused ? styles.pauseBadge : styles.liveBadge}><Text style={styles.liveText}>{detectionPaused ? 'PAUSE' : 'LIVE'}</Text></View>
//           </View>
//         </SafeAreaView>

//         <View style={styles.sideActions}>
//           <Pressable style={styles.floatBtn} onPress={toggleCamera}><Text style={styles.floatText}>↺</Text></Pressable>
//           <Pressable style={[styles.floatBtn, torchOn && styles.floatActive]} onPress={() => { if (cameraPosition === 'back' && device?.hasTorch) setTorchOn(v => !v); }}><Text style={styles.floatText}>⚡</Text></Pressable>
//           <Pressable style={[styles.floatBtn, voiceEnabled && styles.floatActive]} onPress={() => { Tts.stop(); setVoiceEnabled(v => !v); }}><Text style={styles.floatText}>🔊</Text></Pressable>
//           <Pressable style={[styles.floatBtn, detectionPaused && styles.floatWarn]} onPress={() => setDetectionPaused(v => !v)}><Text style={styles.floatText}>{detectionPaused ? '▶' : 'Ⅱ'}</Text></Pressable>
//         </View>

//         <View style={styles.bottomPanel}>
//           <View style={styles.statsRow}>
//             <SmallStat title="Count" value={detections.length} />
//             <SmallStat title="Top Object" value={highestLabel} />
//             <SmallStat title="Conf." value={`${highestConfidence}%`} />
//           </View>
//           {selectedTarget !== 'None' && <View style={[styles.targetBanner, highestLabel === selectedTarget && styles.targetFound]}><Text style={styles.targetText}>{highestLabel === selectedTarget ? `Target found: ${selectedTarget}` : `Searching target: ${selectedTarget}`}</Text></View>}
//           <Text style={styles.statusLine} numberOfLines={1}>{debugInfo.status} | Max: {debugInfo.maxScore}% {debugLabel} | FPS: {fpsMode} | Filter: {selectedFilter} | Target: {selectedTarget}</Text>
//           {detections.length === 0 ? (
//             <View style={styles.emptySmall}><Text style={styles.emptyTitle}>No object detected</Text><Text style={styles.emptyText}>Camera view is visible. Open controls for settings.</Text></View>
//           ) : (
//             <ScrollView style={styles.resultList}>{detections.map((item, index) => <View key={index} style={styles.resultCard}><Text style={styles.resultTitle}>{getLabel(item.classId)}</Text><Text style={styles.resultSub}>{item.confidence}% | {currentDateTime}</Text></View>)}</ScrollView>
//           )}
//           <View style={styles.bottomActions}>
//             <Pressable style={styles.mainAction} onPress={() => setShowControls(true)}><Text style={styles.whiteBold}>Controls</Text></Pressable>
//             <Pressable style={styles.grayAction} onPress={captureScreenshot}><Text style={styles.whiteBold}>Capture</Text></Pressable>
//             <Pressable style={styles.grayAction} onPress={() => setShowHistory(true)}><Text style={styles.whiteBold}>History</Text></Pressable>
//             <Pressable style={styles.stopAction} onPress={stopDetectionAndShowSummary}><Text style={styles.whiteBold}>Stop</Text></Pressable>
//           </View>
//         </View>
//       </ViewShot>

//       <ModelInfoModal visible={showInfo} onClose={() => setShowInfo(false)} fpsMode={fpsMode} detectionFps={detectionFps} confidenceLimit={confidenceLimit} selectedFilter={selectedFilter} selectedTarget={selectedTarget} debugInfo={debugInfo} />
//       <HistoryModal visible={showHistory} onClose={() => setShowHistory(false)} history={history} onClear={clearHistory} />
//       <ControlsModal visible={showControls} onClose={() => setShowControls(false)} cameraPosition={cameraPosition} toggleCamera={toggleCamera} torchOn={torchOn} setTorchOn={setTorchOn} device={device} voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} detectionPaused={detectionPaused} setDetectionPaused={setDetectionPaused} fpsMode={fpsMode} cycleFpsMode={cycleFpsMode} selectedFilter={selectedFilter} cycleFilter={cycleFilter} selectedTarget={selectedTarget} cycleTarget={cycleTarget} confidenceLimit={confidenceLimit} changeConfidence={changeConfidence} captureScreenshot={captureScreenshot} openHistory={() => {setShowControls(false); setShowHistory(true);}} openSettings={() => {setShowControls(false); setShowSettings(true);}} />
//       <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} voiceEnabled={voiceEnabled} setVoiceEnabled={setVoiceEnabled} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} autoSaveEnabled={autoSaveEnabled} setAutoSaveEnabled={setAutoSaveEnabled} defaultCamera={defaultCamera} setDefaultCamera={setDefaultCamera} selectedFilter={selectedFilter} cycleFilter={cycleFilter} selectedTarget={selectedTarget} cycleTarget={cycleTarget} fpsMode={fpsMode} cycleFpsMode={cycleFpsMode} confidenceLimit={confidenceLimit} changeConfidence={changeConfidence} clearHistory={clearHistory} />
//       <SessionSummaryModal visible={showSummary} onClose={() => setShowSummary(false)} summary={lastSummary} />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   splash: {flex: 1, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center', padding: 24},
//   splashLogo: {width: 110, height: 110, borderRadius: 34, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 26, borderWidth: 2, borderColor: '#60a5fa'},
//   splashLogoText: {color: '#ffffff', fontSize: 42, fontWeight: '900'},
//   splashTitle: {color: '#ffffff', fontSize: 32, fontWeight: '900'},
//   splashSubtitle: {color: '#94a3b8', fontSize: 16, marginTop: 8, textAlign: 'center'},
//   landing: {flex: 1, backgroundColor: '#050816', justifyContent: 'center', padding: 20},
//   heroCard: {backgroundColor: '#101828', borderRadius: 30, padding: 22, borderWidth: 1, borderColor: '#263148'},
//   logoBox: {width: 76, height: 76, borderRadius: 22, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center', marginBottom: 22},
//   logoText: {color: '#ffffff', fontSize: 30, fontWeight: '900'},
//   heroTitle: {color: '#ffffff', fontSize: 30, fontWeight: '900', marginBottom: 12},
//   heroText: {color: '#cbd5e1', fontSize: 15, lineHeight: 23, marginBottom: 18},
//   featureWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 16},
//   feature: {backgroundColor: '#172554', color: '#bfdbfe', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, fontWeight: '800', fontSize: 12},
//   note: {color: '#94a3b8', fontSize: 13, marginTop: 15, textAlign: 'center'},
//   centerScreen: {flex: 1, backgroundColor: '#050816', justifyContent: 'center', alignItems: 'center', padding: 24},
//   centerTitle: {color: '#ffffff', fontSize: 22, fontWeight: '900', marginTop: 14, textAlign: 'center'},
//   centerText: {color: '#cbd5e1', fontSize: 15, marginTop: 8, textAlign: 'center'},
//   errorTitle: {color: '#f87171', fontSize: 22, fontWeight: '900', textAlign: 'center'},
//   container: {flex: 1, backgroundColor: '#000000'},
//   captureArea: {flex: 1, backgroundColor: '#000000'},
//   switchingOverlay: {...StyleSheet.absoluteFillObject, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center'},
//   switchingText: {color: '#ffffff', fontSize: 16, fontWeight: '900', marginTop: 12},
//   topBar: {position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 14, backgroundColor: 'rgba(0,0,0,0.42)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
//   appTitle: {color: '#ffffff', fontSize: 24, fontWeight: '900'},
//   appSubtitle: {color: '#e2e8f0', fontSize: 13, marginTop: 2},
//   dateText: {color: '#cbd5e1', fontSize: 11, marginTop: 3},
//   topActions: {flexDirection: 'row', alignItems: 'center', gap: 8},
//   roundButton: {width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(15,23,42,0.85)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#475569'},
//   roundText: {color: '#ffffff', fontWeight: '900', fontSize: 16},
//   liveBadge: {backgroundColor: '#dc2626', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999},
//   pauseBadge: {backgroundColor: '#f59e0b', paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999},
//   liveText: {color: '#ffffff', fontWeight: '900', fontSize: 12},
//   sideActions: {position: 'absolute', right: 12, top: 142, gap: 10},
//   floatBtn: {width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(15,23,42,0.86)', borderWidth: 1, borderColor: 'rgba(148,163,184,0.45)', justifyContent: 'center', alignItems: 'center'},
//   floatActive: {backgroundColor: '#2563eb', borderColor: '#60a5fa'},
//   floatWarn: {backgroundColor: '#f59e0b', borderColor: '#fde68a'},
//   floatText: {color: '#ffffff', fontSize: 18, fontWeight: '900'},
//   boundingBox: {position: 'absolute', borderWidth: 3, borderColor: '#22c55e', borderRadius: 12, backgroundColor: 'rgba(34,197,94,0.08)'},
//   boundingText: {position: 'absolute', top: -32, left: 0, backgroundColor: '#22c55e', color: '#052e16', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9, fontWeight: '900', fontSize: 12, overflow: 'hidden'},
//   bottomPanel: {position: 'absolute', left: 12, right: 12, bottom: 14, backgroundColor: 'rgba(15,23,42,0.82)', borderRadius: 22, padding: 10, borderWidth: 1, borderColor: 'rgba(148,163,184,0.35)'},
//   statsRow: {flexDirection: 'row', gap: 8},
//   statBox: {flex: 1, backgroundColor: 'rgba(2,6,23,0.78)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: 'rgba(71,85,105,0.75)'},
//   statValue: {color: '#ffffff', fontSize: 16, fontWeight: '900'},
//   statTitle: {color: '#cbd5e1', fontSize: 10, marginTop: 2},
//   targetBanner: {backgroundColor: 'rgba(37,99,235,0.22)', borderWidth: 1, borderColor: '#60a5fa', borderRadius: 12, paddingVertical: 7, paddingHorizontal: 10, marginTop: 8},
//   targetFound: {backgroundColor: 'rgba(34,197,94,0.22)', borderColor: '#22c55e'},
//   targetText: {color: '#ffffff', fontWeight: '900', fontSize: 12},
//   statusLine: {color: '#e2e8f0', fontSize: 11, marginTop: 7, marginBottom: 7},
//   emptySmall: {backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 10},
//   emptyTitle: {color: '#ffffff', fontSize: 14, fontWeight: '900'},
//   emptyText: {color: '#cbd5e1', fontSize: 12, marginTop: 3},
//   resultList: {maxHeight: 90},
//   resultCard: {backgroundColor: '#ffffff', borderRadius: 13, paddingHorizontal: 10, paddingVertical: 8, marginBottom: 7},
//   resultTitle: {color: '#111827', fontSize: 15, fontWeight: '900', textTransform: 'capitalize'},
//   resultSub: {color: '#4b5563', fontSize: 11, marginTop: 2},
//   bottomActions: {flexDirection: 'row', gap: 7, marginTop: 9},
//   mainAction: {flex: 1.2, backgroundColor: '#2563eb', paddingVertical: 10, borderRadius: 13, alignItems: 'center'},
//   grayAction: {flex: 1, backgroundColor: '#334155', paddingVertical: 10, borderRadius: 13, alignItems: 'center'},
//   stopAction: {flex: 0.75, backgroundColor: '#ef4444', paddingVertical: 10, borderRadius: 13, alignItems: 'center'},
//   modalBackdrop: {flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'center', padding: 18},
//   modalBox: {backgroundColor: '#0f172a', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#334155'},
//   largeModalBox: {backgroundColor: '#0f172a', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#334155', maxHeight: '86%'},
//   modalHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
//   modalTitle: {color: '#ffffff', fontSize: 22, fontWeight: '900', marginBottom: 4},
//   modalSub: {color: '#94a3b8', fontSize: 13},
//   closeBtn: {width: 34, height: 34, borderRadius: 17, backgroundColor: '#ef4444', justifyContent: 'center', alignItems: 'center'},
//   closeText: {color: '#ffffff', fontWeight: '900'},
//   modalScroll: {marginTop: 14},
//   infoRow: {flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#1e293b', paddingVertical: 10, gap: 10},
//   infoKey: {color: '#94a3b8', fontSize: 14, fontWeight: '800'},
//   infoValue: {color: '#ffffff', fontSize: 14, fontWeight: '900', flex: 1, textAlign: 'right'},
//   controlGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16},
//   controlButton: {width: '31.7%', backgroundColor: '#1e293b', borderRadius: 15, paddingVertical: 11, paddingHorizontal: 9, borderWidth: 1, borderColor: '#334155'},
//   controlActive: {backgroundColor: '#2563eb', borderColor: '#60a5fa'},
//   disabled: {opacity: 0.45},
//   controlLabel: {color: '#cbd5e1', fontSize: 11, fontWeight: '900'},
//   controlValue: {color: '#ffffff', fontSize: 12, fontWeight: '900', marginTop: 4},
//   confBox: {backgroundColor: '#020617', borderRadius: 16, padding: 12, marginTop: 12},
//   confTitle: {color: '#ffffff', fontSize: 14, fontWeight: '900', marginBottom: 10},
//   confRow: {flexDirection: 'row', alignItems: 'center', gap: 10},
//   adjustBtn: {width: 38, height: 38, borderRadius: 19, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center'},
//   adjustText: {color: '#ffffff', fontSize: 22, fontWeight: '900'},
//   confBar: {flex: 1, height: 12, backgroundColor: '#1e293b', borderRadius: 999, overflow: 'hidden'},
//   confFill: {height: 12, backgroundColor: '#22c55e', borderRadius: 999},
//   actionRow: {flexDirection: 'row', gap: 10, marginTop: 12},
//   greenButton: {backgroundColor: '#22c55e', paddingVertical: 14, borderRadius: 16, alignItems: 'center', marginTop: 12},
//   greenSmall: {flex: 1, backgroundColor: '#22c55e', paddingVertical: 13, borderRadius: 15, alignItems: 'center'},
//   greenText: {color: '#052e16', fontWeight: '900', fontSize: 15},
//   graySmall: {flex: 1, backgroundColor: '#334155', paddingVertical: 13, borderRadius: 15, alignItems: 'center'},
//   redButton: {backgroundColor: '#ef4444', paddingVertical: 13, borderRadius: 15, alignItems: 'center', marginTop: 10},
//   whiteBold: {color: '#ffffff', fontWeight: '900', fontSize: 13},
//   emptyBox: {backgroundColor: '#111827', borderRadius: 15, padding: 18},
//   historyItem: {backgroundColor: '#111827', borderRadius: 15, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#263148'},
//   historyImage: {width: '100%', height: 150, borderRadius: 14, marginBottom: 10, backgroundColor: '#020617'},
//   historyObject: {color: '#ffffff', fontSize: 17, fontWeight: '900', textTransform: 'capitalize'},
//   historyText: {color: '#cbd5e1', fontSize: 12, marginTop: 4},
//   settingRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#111827', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 10, borderWidth: 1, borderColor: '#263148'},
//   settingText: {color: '#ffffff', fontSize: 15, fontWeight: '900'},
//   settingBlock: {marginBottom: 12},
//   settingLabel: {color: '#94a3b8', fontSize: 13, fontWeight: '800', marginBottom: 6},
//   settingButton: {backgroundColor: '#1e293b', borderRadius: 14, paddingVertical: 13, paddingHorizontal: 14, borderWidth: 1, borderColor: '#334155'},
//   settingButtonText: {color: '#ffffff', fontSize: 15, fontWeight: '900'},
//   aboutBox: {backgroundColor: '#111827', borderRadius: 15, padding: 14, marginTop: 12, borderWidth: 1, borderColor: '#263148'},
//   aboutTitle: {color: '#ffffff', fontSize: 15, fontWeight: '900'},
//   aboutText: {color: '#cbd5e1', fontSize: 13, marginTop: 5, lineHeight: 19},
//   sectionTitle: {color: '#ffffff', fontSize: 16, fontWeight: '900', marginTop: 16, marginBottom: 8},
//   summaryRow: {flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#111827', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8, borderWidth: 1, borderColor: '#263148'},
//   summaryName: {color: '#ffffff', fontSize: 14, fontWeight: '900', textTransform: 'capitalize'},
//   summaryCount: {color: '#22c55e', fontSize: 14, fontWeight: '900'},
// });


// import React, {useEffect, useMemo, useRef, useState} from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
//   ScrollView,
//   Pressable,
//   StatusBar,
//   useWindowDimensions,
//   Modal,
//   Image,
//   Switch,
//   Vibration,
// } from 'react-native';

// import {SafeAreaView} from 'react-native-safe-area-context';

// import {
//   Camera,
//   useCameraDevice,
//   useCameraPermission,
//   useFrameProcessor,
//   runAtTargetFps,
// } from 'react-native-vision-camera';

// import {loadTensorflowModel} from 'react-native-fast-tflite';
// import RNFS from 'react-native-fs';
// import {NitroModules} from 'react-native-nitro-modules';
// import {useResizePlugin} from 'vision-camera-resize-plugin';
// import {useRunOnJS} from 'react-native-worklets-core';
// import Tts from 'react-native-tts';
// import ViewShot from 'react-native-view-shot';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import {COCO_LABELS} from './src/labels/cocoLabels';

// const MODEL_SIZE = 320;
// const CHANNELS = 84;
// const NMS_LIMIT = 0.45;
// const MAX_CANDIDATES = 40;
// const MAX_RESULTS = 5;
// const OUTPUT_LAYOUT = 'channel_first';
// const NORMALIZE_INPUT = false;

// const HISTORY_KEY = 'SMARTVISION_AI_HISTORY_V4';
// const SETTINGS_KEY = 'SMARTVISION_AI_SETTINGS_V1';

// const FPS_MODES = {
//   Fast: 8,
//   Balanced: 5,
//   Accurate: 3,
// };

// const CATEGORY_FILTERS = [
//   {label: 'All', classIds: []},
//   {label: 'People', classIds: [0]},
//   {label: 'Vehicles', classIds: [1, 2, 3, 5, 7]},
//   {label: 'Electronics', classIds: [62, 63, 64, 65, 66, 67]},
//   {label: 'Daily Objects', classIds: [24, 26, 28, 39, 41, 73]},
//   {label: 'Furniture', classIds: [56, 57, 59, 60]},
//   {label: 'Food', classIds: [46, 47, 48, 49, 50, 51, 52, 53, 54, 55]},
// ];

// const TARGET_OBJECTS = [
//   {label: 'None', classId: -1},
//   {label: 'Person', classId: 0},
//   {label: 'Car', classId: 2},
//   {label: 'Bottle', classId: 39},
//   {label: 'Cup', classId: 41},
//   {label: 'Chair', classId: 56},
//   {label: 'Laptop', classId: 63},
//   {label: 'Cell phone', classId: 67},
//   {label: 'Book', classId: 73},
// ];

// function getLabel(classId) {
//   return COCO_LABELS[classId] || `Class ${classId}`;
// }

// function makeId() {
//   return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
// }

// function getDateTime() {
//   return new Date().toLocaleString();
// }

// function createEmptySession() {
//   return {
//     startedAt: Date.now(),
//     stoppedAt: null,
//     totalDetections: 0,
//     screenshots: 0,
//     highestConfidence: 0,
//     highestObject: 'None',
//     objectCounts: {},
//   };
// }

// function formatDuration(ms) {
//   const totalSeconds = Math.max(0, Math.floor(ms / 1000));
//   const minutes = Math.floor(totalSeconds / 60);
//   const seconds = totalSeconds % 60;

//   if (minutes <= 0) {
//     return `${seconds}s`;
//   }

//   return `${minutes}m ${seconds}s`;
// }

// function normalizeFileUrl(uri) {
//   if (!uri) {
//     return '';
//   }

//   if (uri.startsWith('file://') || uri.startsWith('content://')) {
//     return uri;
//   }

//   return `file://${uri}`;
// }

// function SmallStat({title, value}) {
//   return (
//     <View style={styles.statBox}>
//       <Text style={styles.statValue} numberOfLines={1}>
//         {value}
//       </Text>
//       <Text style={styles.statTitle}>{title}</Text>
//     </View>
//   );
// }

// function InfoRow({k, v}) {
//   return (
//     <View style={styles.infoRow}>
//       <Text style={styles.infoKey}>{k}</Text>
//       <Text style={styles.infoValue}>{v}</Text>
//     </View>
//   );
// }

// function ControlButton({label, value, active, disabled, onPress}) {
//   return (
//     <Pressable
//       disabled={disabled}
//       onPress={onPress}
//       style={[
//         styles.controlButton,
//         active && styles.controlActive,
//         disabled && styles.disabled,
//       ]}>
//       <Text style={styles.controlLabel}>{label}</Text>
//       <Text style={styles.controlValue} numberOfLines={1}>
//         {value}
//       </Text>
//     </Pressable>
//   );
// }

// function ModelInfoModal({
//   visible,
//   onClose,
//   fpsMode,
//   detectionFps,
//   confidenceLimit,
//   selectedFilter,
//   selectedTarget,
//   debugInfo,
// }) {
//   const debugLabel =
//     debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.modalBox}>
//           <Text style={styles.modalTitle}>Offline Model Information</Text>
//           <Text style={styles.modalSub}>On-device YOLOv8 TFLite inference</Text>

//           <InfoRow k="App" v="SmartVision AI Mobile" />
//           <InfoRow k="Model" v="YOLOv8 TFLite" />
//           <InfoRow k="Input" v="320 × 320 × 3" />
//           <InfoRow k="Output" v="84 × 2100" />
//           <InfoRow k="Classes" v="COCO 80" />
//           <InfoRow k="Processing" v="100% Offline" />
//           <InfoRow k="FPS Mode" v={`${fpsMode} / ${detectionFps} FPS`} />
//           <InfoRow k="Confidence" v={`${Math.round(confidenceLimit * 100)}%`} />
//           <InfoRow k="Category" v={selectedFilter} />
//           <InfoRow k="Target" v={selectedTarget} />
//           <InfoRow k="Status" v={debugInfo.status} />
//           <InfoRow k="Max Score" v={`${debugInfo.maxScore}% ${debugLabel}`} />

//           <Pressable style={styles.grayFullButton} onPress={onClose}>
//             <Text style={styles.whiteBold}>Close</Text>
//           </Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function HistoryModal({visible, onClose, history, onClear}) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Detection History</Text>
//               <Text style={styles.modalSub}>Saved locally on this mobile</Text>
//             </View>

//             <Pressable style={styles.closeBtn} onPress={onClose}>
//               <Text style={styles.closeText}>X</Text>
//             </Pressable>
//           </View>

//           <ScrollView style={styles.modalScroll}>
//             {history.length === 0 ? (
//               <View style={styles.emptyBox}>
//                 <Text style={styles.emptyTitle}>No history saved</Text>
//                 <Text style={styles.emptyText}>
//                   Detected objects and captured images will appear here.
//                 </Text>
//               </View>
//             ) : (
//               history.map(item => (
//                 <View key={item.id} style={styles.historyItem}>
//                   {item.imageUri ? (
//                     <Image
//                       source={{uri: normalizeFileUrl(item.imageUri)}}
//                       style={styles.historyImage}
//                       resizeMode="cover"
//                     />
//                   ) : null}

//                   <Text style={styles.historyObject}>{item.objectName}</Text>
//                   <Text style={styles.historyText}>
//                     Confidence: {item.confidence}% | Count: {item.objectCount}
//                   </Text>
//                   <Text style={styles.historyText}>{item.dateTime}</Text>
//                 </View>
//               ))
//             )}
//           </ScrollView>

//           <Pressable style={styles.redButton} onPress={onClear}>
//             <Text style={styles.whiteBold}>Clear History</Text>
//           </Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function ControlsModal({
//   visible,
//   onClose,
//   cameraPosition,
//   toggleCamera,
//   torchOn,
//   setTorchOn,
//   device,
//   voiceEnabled,
//   setVoiceEnabled,
//   soundEnabled,
//   setSoundEnabled,
//   detectionPaused,
//   setDetectionPaused,
//   fpsMode,
//   cycleFpsMode,
//   selectedFilter,
//   cycleFilter,
//   selectedTarget,
//   cycleTarget,
//   confidenceLimit,
//   changeConfidence,
//   captureScreenshot,
//   openHistory,
//   openSettings,
// }) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Control Center</Text>
//               <Text style={styles.modalSub}>
//                 Camera, detection, target and alerts
//               </Text>
//             </View>

//             <Pressable style={styles.closeBtn} onPress={onClose}>
//               <Text style={styles.closeText}>X</Text>
//             </Pressable>
//           </View>

//           <View style={styles.controlGrid}>
//             <ControlButton
//               label="Camera"
//               value={cameraPosition === 'back' ? 'Back' : 'Front'}
//               active={cameraPosition === 'front'}
//               onPress={toggleCamera}
//             />

//             <ControlButton
//               label="Flash"
//               value={torchOn ? 'ON' : 'OFF'}
//               active={torchOn}
//               disabled={cameraPosition === 'front' || !device?.hasTorch}
//               onPress={() => {
//                 if (cameraPosition === 'back' && device?.hasTorch) {
//                   setTorchOn(v => !v);
//                 }
//               }}
//             />

//             <ControlButton
//               label="Voice"
//               value={voiceEnabled ? 'ON' : 'OFF'}
//               active={voiceEnabled}
//               onPress={() => {
//                 Tts.stop();
//                 setVoiceEnabled(v => !v);
//               }}
//             />

//             <ControlButton
//               label="Sound"
//               value={soundEnabled ? 'ON' : 'OFF'}
//               active={soundEnabled}
//               onPress={() => setSoundEnabled(v => !v)}
//             />

//             <ControlButton
//               label="Detection"
//               value={detectionPaused ? 'Paused' : 'Running'}
//               active={!detectionPaused}
//               onPress={() => {
//                 Tts.stop();
//                 setDetectionPaused(v => !v);
//               }}
//             />

//             <ControlButton
//               label="FPS"
//               value={fpsMode}
//               active={fpsMode === 'Fast'}
//               onPress={cycleFpsMode}
//             />

//             <ControlButton
//               label="Category"
//               value={selectedFilter}
//               active={selectedFilter !== 'All'}
//               onPress={cycleFilter}
//             />

//             <ControlButton
//               label="Target"
//               value={selectedTarget}
//               active={selectedTarget !== 'None'}
//               onPress={cycleTarget}
//             />

//             <ControlButton
//               label="Settings"
//               value="Open"
//               active={false}
//               onPress={openSettings}
//             />
//           </View>

//           <View style={styles.confBox}>
//             <Text style={styles.confTitle}>
//               Confidence: {Math.round(confidenceLimit * 100)}%
//             </Text>

//             <View style={styles.confRow}>
//               <Pressable
//                 style={styles.adjustBtn}
//                 onPress={() => changeConfidence(-0.05)}>
//                 <Text style={styles.adjustText}>-</Text>
//               </Pressable>

//               <View style={styles.confBar}>
//                 <View
//                   style={[
//                     styles.confFill,
//                     {width: `${Math.round(confidenceLimit * 100)}%`},
//                   ]}
//                 />
//               </View>

//               <Pressable
//                 style={styles.adjustBtn}
//                 onPress={() => changeConfidence(0.05)}>
//                 <Text style={styles.adjustText}>+</Text>
//               </Pressable>
//             </View>
//           </View>

//           <View style={styles.actionRow}>
//             <Pressable style={styles.greenSmall} onPress={captureScreenshot}>
//               <Text style={styles.greenText}>Capture</Text>
//             </Pressable>

//             <Pressable style={styles.graySmall} onPress={openHistory}>
//               <Text style={styles.whiteBold}>History</Text>
//             </Pressable>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function SettingSwitch({title, value, onValueChange}) {
//   return (
//     <View style={styles.settingRow}>
//       <Text style={styles.settingText}>{title}</Text>
//       <Switch value={value} onValueChange={onValueChange} />
//     </View>
//   );
// }

// function SettingButton({title, value, onPress}) {
//   return (
//     <View style={styles.settingBlock}>
//       <Text style={styles.settingLabel}>{title}</Text>
//       <Pressable style={styles.settingButton} onPress={onPress}>
//         <Text style={styles.settingButtonText}>{value}</Text>
//       </Pressable>
//     </View>
//   );
// }

// function SettingsModal({
//   visible,
//   onClose,
//   voiceEnabled,
//   setVoiceEnabled,
//   soundEnabled,
//   setSoundEnabled,
//   autoSaveEnabled,
//   setAutoSaveEnabled,
//   defaultCamera,
//   setDefaultCamera,
//   selectedFilter,
//   cycleFilter,
//   selectedTarget,
//   cycleTarget,
//   fpsMode,
//   cycleFpsMode,
//   confidenceLimit,
//   changeConfidence,
//   clearHistory,
// }) {
//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.largeModalBox}>
//           <View style={styles.modalHeader}>
//             <View>
//               <Text style={styles.modalTitle}>Settings</Text>
//               <Text style={styles.modalSub}>Customize SmartVision AI</Text>
//             </View>

//             <Pressable style={styles.closeBtn} onPress={onClose}>
//               <Text style={styles.closeText}>X</Text>
//             </Pressable>
//           </View>

//           <ScrollView style={styles.modalScroll}>
//             <SettingSwitch
//               title="Voice Alert"
//               value={voiceEnabled}
//               onValueChange={setVoiceEnabled}
//             />

//             <SettingSwitch
//               title="Sound / Vibration Alert"
//               value={soundEnabled}
//               onValueChange={setSoundEnabled}
//             />

//             <SettingSwitch
//               title="Auto Save History"
//               value={autoSaveEnabled}
//               onValueChange={setAutoSaveEnabled}
//             />

//             <SettingButton
//               title="Default Camera"
//               value={defaultCamera}
//               onPress={() =>
//                 setDefaultCamera(v => (v === 'back' ? 'front' : 'back'))
//               }
//             />

//             <SettingButton
//               title="Category Filter"
//               value={selectedFilter}
//               onPress={cycleFilter}
//             />

//             <SettingButton
//               title="Target Object Search"
//               value={selectedTarget}
//               onPress={cycleTarget}
//             />

//             <SettingButton
//               title="FPS Mode"
//               value={fpsMode}
//               onPress={cycleFpsMode}
//             />

//             <View style={styles.confBox}>
//               <Text style={styles.confTitle}>
//                 Confidence: {Math.round(confidenceLimit * 100)}%
//               </Text>

//               <View style={styles.confRow}>
//                 <Pressable
//                   style={styles.adjustBtn}
//                   onPress={() => changeConfidence(-0.05)}>
//                   <Text style={styles.adjustText}>-</Text>
//                 </Pressable>

//                 <View style={styles.confBar}>
//                   <View
//                     style={[
//                       styles.confFill,
//                       {width: `${Math.round(confidenceLimit * 100)}%`},
//                     ]}
//                   />
//                 </View>

//                 <Pressable
//                   style={styles.adjustBtn}
//                   onPress={() => changeConfidence(0.05)}>
//                   <Text style={styles.adjustText}>+</Text>
//                 </Pressable>
//               </View>
//             </View>

//             <View style={styles.aboutBox}>
//               <Text style={styles.aboutTitle}>About App</Text>
//               <Text style={styles.aboutText}>
//                 SmartVision AI Mobile runs YOLOv8 TFLite object detection
//                 directly on Android. Detection works fully offline.
//               </Text>
//             </View>

//             <Pressable style={styles.redButton} onPress={clearHistory}>
//               <Text style={styles.whiteBold}>Clear History</Text>
//             </Pressable>
//           </ScrollView>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// function SessionSummaryModal({visible, onClose, summary}) {
//   if (!summary) {
//     return null;
//   }

//   const durationMs =
//     (summary.stoppedAt || Date.now()) - (summary.startedAt || Date.now());

//   const sortedObjects = Object.entries(summary.objectCounts || {})
//     .sort((a, b) => b[1] - a[1])
//     .slice(0, 6);

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalBackdrop}>
//         <View style={styles.modalBox}>
//           <Text style={styles.modalTitle}>Session Summary</Text>
//           <Text style={styles.modalSub}>Detection performance report</Text>

//           <View style={styles.statsRow}>
//             <SmallStat title="Duration" value={formatDuration(durationMs)} />
//             <SmallStat title="Objects" value={summary.totalDetections} />
//             <SmallStat title="Screenshots" value={summary.screenshots} />
//           </View>

//           <InfoRow k="Top Object" v={summary.highestObject} />
//           <InfoRow k="Highest Confidence" v={`${summary.highestConfidence}%`} />

//           <Text style={styles.sectionTitle}>Most Detected</Text>

//           {sortedObjects.length === 0 ? (
//             <Text style={styles.emptyText}>No objects detected.</Text>
//           ) : (
//             sortedObjects.map(([name, count]) => (
//               <View key={name} style={styles.summaryRow}>
//                 <Text style={styles.summaryName}>{name}</Text>
//                 <Text style={styles.summaryCount}>{count}</Text>
//               </View>
//             ))
//           )}

//           <Pressable style={styles.greenButton} onPress={onClose}>
//             <Text style={styles.greenText}>Close</Text>
//           </Pressable>
//         </View>
//       </View>
//     </Modal>
//   );
// }

// export default function App() {
//   const {hasPermission, requestPermission} = useCameraPermission();
//   const {width: screenWidth, height: screenHeight} = useWindowDimensions();

//   const [showSplash, setShowSplash] = useState(true);
//   const [started, setStarted] = useState(false);
//   const [cameraPosition, setCameraPosition] = useState('back');
//   const [cameraSwitching, setCameraSwitching] = useState(false);
//   const [torchOn, setTorchOn] = useState(false);
//   const [voiceEnabled, setVoiceEnabled] = useState(true);
//   const [soundEnabled, setSoundEnabled] = useState(true);
//   const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
//   const [defaultCamera, setDefaultCamera] = useState('back');
//   const [detectionPaused, setDetectionPaused] = useState(false);
//   const [confidenceLimit, setConfidenceLimit] = useState(0.6);
//   const [fpsMode, setFpsMode] = useState('Balanced');
//   const [selectedFilter, setSelectedFilter] = useState('All');
//   const [selectedTarget, setSelectedTarget] = useState('None');
//   const [detections, setDetections] = useState([]);
//   const [history, setHistory] = useState([]);
//   const [currentDateTime, setCurrentDateTime] = useState(getDateTime());
//   const [showInfo, setShowInfo] = useState(false);
//   const [showHistory, setShowHistory] = useState(false);
//   const [showControls, setShowControls] = useState(false);
//   const [showSettings, setShowSettings] = useState(false);
//   const [showSummary, setShowSummary] = useState(false);
//   const [session, setSession] = useState(createEmptySession());
//   const [lastSummary, setLastSummary] = useState(null);

//   const [debugInfo, setDebugInfo] = useState({
//     boxCount: 0,
//     maxScore: 0,
//     maxClass: -1,
//     status: 'Waiting',
//   });

//   const [tfliteModel, setTfliteModel] = useState({
//     state: 'loading',
//     model: undefined,
//     error: '',
//   });

//   const device = useCameraDevice(cameraPosition);
//   const viewShotRef = useRef(null);
//   const lastSpokenRef = useRef({label: '', time: 0});
//   const lastSavedRef = useRef({label: '', time: 0});
//   const lastVibrationRef = useRef(0);

//   const selectedFilterInfo = useMemo(() => {
//     return (
//       CATEGORY_FILTERS.find(item => item.label === selectedFilter) ||
//       CATEGORY_FILTERS[0]
//     );
//   }, [selectedFilter]);

//   const selectedTargetInfo = useMemo(() => {
//     return (
//       TARGET_OBJECTS.find(item => item.label === selectedTarget) ||
//       TARGET_OBJECTS[0]
//     );
//   }, [selectedTarget]);

//   const allowedClassIds = selectedFilterInfo.classIds;
//   const targetClassId = selectedTargetInfo.classId;
//   const detectionFps = FPS_MODES[fpsMode] || 5;

//   const model = tfliteModel.state === 'loaded' ? tfliteModel.model : undefined;

//   const boxedModel = useMemo(() => {
//     return model != null ? NitroModules.box(model) : undefined;
//   }, [model]);

//   const {resize} = useResizePlugin();

//   const updateResult = useRunOnJS((items, info) => {
//     setDetections(items);
//     setDebugInfo(info);
//   }, []);

//   useEffect(() => {
//     const timer = setTimeout(() => setShowSplash(false), 1300);
//     return () => clearTimeout(timer);
//   }, []);

//   useEffect(() => {
//     const timer = setInterval(() => setCurrentDateTime(getDateTime()), 1000);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     loadHistory();
//     loadSettings();
//   }, []);

//   useEffect(() => {
//     saveHistory(history);
//   }, [history]);

//   useEffect(() => {
//     saveSettings();
//   }, [
//     voiceEnabled,
//     soundEnabled,
//     autoSaveEnabled,
//     defaultCamera,
//     confidenceLimit,
//     fpsMode,
//     selectedFilter,
//     selectedTarget,
//   ]);

//   useEffect(() => {
//     Tts.setDefaultRate(0.48);
//     Tts.setDefaultPitch(1.0);
//     Tts.setDefaultLanguage('en-IN').catch(() => {});
//   }, []);

//   useEffect(() => {
//     let cancelled = false;

//     async function loadModelFromAndroidAssets() {
//       try {
//         setTfliteModel({
//           state: 'loading',
//           model: undefined,
//           error: '',
//         });

//         const modelPath = `${RNFS.DocumentDirectoryPath}/best.tflite`;
//         const exists = await RNFS.exists(modelPath);

//         if (!exists) {
//           await RNFS.copyFileAssets('best.tflite', modelPath);
//         }

//         const loadedModel = await loadTensorflowModel(
//           {url: `file://${modelPath}`},
//           [],
//         );

//         if (!cancelled) {
//           setTfliteModel({
//             state: 'loaded',
//             model: loadedModel,
//             error: '',
//           });
//         }
//       } catch (error) {
//         if (!cancelled) {
//           setTfliteModel({
//             state: 'error',
//             model: undefined,
//             error: String(error?.message || error),
//           });
//         }
//       }
//     }

//     loadModelFromAndroidAssets();

//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   useEffect(() => {
//     if (
//       !started ||
//       detectionPaused ||
//       cameraSwitching ||
//       detections.length === 0
//     ) {
//       return;
//     }

//     const top = detections[0];
//     const label = getLabel(top.classId);
//     const now = Date.now();

//     const shouldSave =
//       lastSavedRef.current.label !== label ||
//       now - lastSavedRef.current.time > 7000;

//     if (autoSaveEnabled && shouldSave) {
//       lastSavedRef.current = {label, time: now};

//       setHistory(prev =>
//         [
//           {
//             id: makeId(),
//             objectName: label,
//             confidence: top.confidence,
//             objectCount: detections.length,
//             dateTime: getDateTime(),
//             timestamp: now,
//             imageUri: '',
//           },
//           ...prev,
//         ].slice(0, 50),
//       );
//     }

//     if (voiceEnabled) {
//       const timeGapOk = now - lastSpokenRef.current.time > 7000;
//       const objectChanged = lastSpokenRef.current.label !== label;
//       const targetFound = selectedTarget !== 'None' && label === selectedTarget;
//       const importantObject = label === 'person' || label === 'cell phone';

//       if (top.confidence >= 45 && (objectChanged || timeGapOk)) {
//         lastSpokenRef.current = {label, time: now};
//         Tts.stop();

//         if (targetFound) {
//           Tts.speak(`Target found. ${label} detected`);
//         } else if (importantObject) {
//           Tts.speak(`Alert. ${label} detected`);
//         } else {
//           Tts.speak(`${label} detected`);
//         }
//       }
//     }

//     if (
//       soundEnabled &&
//       top.confidence >= 45 &&
//       now - lastVibrationRef.current > 2500
//     ) {
//       lastVibrationRef.current = now;
//       Vibration.vibrate(180);
//     }
//   }, [
//     detections,
//     started,
//     detectionPaused,
//     cameraSwitching,
//     voiceEnabled,
//     soundEnabled,
//     autoSaveEnabled,
//     selectedTarget,
//   ]);

//   useEffect(() => {
//     if (!started || detectionPaused || detections.length === 0) {
//       return;
//     }

//     setSession(prev => {
//       const next = {
//         ...prev,
//         totalDetections: prev.totalDetections + detections.length,
//         objectCounts: {...prev.objectCounts},
//       };

//       detections.forEach(item => {
//         const name = getLabel(item.classId);
//         next.objectCounts[name] = (next.objectCounts[name] || 0) + 1;

//         if (item.confidence > next.highestConfidence) {
//           next.highestConfidence = item.confidence;
//           next.highestObject = name;
//         }
//       });

//       return next;
//     });
//   }, [detections, started, detectionPaused]);

//   async function loadHistory() {
//     try {
//       const stored = await AsyncStorage.getItem(HISTORY_KEY);
//       if (stored) {
//         setHistory(JSON.parse(stored));
//       }
//     } catch (error) {
//       console.log('History load error:', error);
//     }
//   }

//   async function saveHistory(items) {
//     try {
//       await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(items));
//     } catch (error) {
//       console.log('History save error:', error);
//     }
//   }

//   async function loadSettings() {
//     try {
//       const stored = await AsyncStorage.getItem(SETTINGS_KEY);
//       if (!stored) {
//         return;
//       }

//       const settings = JSON.parse(stored);

//       setVoiceEnabled(settings.voiceEnabled ?? true);
//       setSoundEnabled(settings.soundEnabled ?? true);
//       setAutoSaveEnabled(settings.autoSaveEnabled ?? true);
//       setDefaultCamera(settings.defaultCamera ?? 'back');
//       setConfidenceLimit(settings.confidenceLimit ?? 0.6);
//       setFpsMode(settings.fpsMode ?? 'Balanced');
//       setSelectedFilter(settings.selectedFilter ?? 'All');
//       setSelectedTarget(settings.selectedTarget ?? 'None');
//     } catch (error) {
//       console.log('Settings load error:', error);
//     }
//   }

//   async function saveSettings() {
//     try {
//       const settings = {
//         voiceEnabled,
//         soundEnabled,
//         autoSaveEnabled,
//         defaultCamera,
//         confidenceLimit,
//         fpsMode,
//         selectedFilter,
//         selectedTarget,
//       };

//       await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
//     } catch (error) {
//       console.log('Settings save error:', error);
//     }
//   }

//   async function clearHistory() {
//     setHistory([]);
//     await AsyncStorage.removeItem(HISTORY_KEY);
//   }

//   async function handleStart() {
//     const granted = await requestPermission();

//     if (granted) {
//       setCameraPosition(defaultCamera);
//       setSession(createEmptySession());
//       setLastSummary(null);
//       setStarted(true);
//     }
//   }

//   function toggleCamera() {
//     Tts.stop();
//     setCameraSwitching(true);
//     setDetections([]);
//     setTorchOn(false);
//     setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'));
//     setTimeout(() => setCameraSwitching(false), 900);
//   }

//   function cycleFpsMode() {
//     if (fpsMode === 'Fast') {
//       setFpsMode('Balanced');
//     } else if (fpsMode === 'Balanced') {
//       setFpsMode('Accurate');
//     } else {
//       setFpsMode('Fast');
//     }
//   }

//   function changeConfidence(delta) {
//     setConfidenceLimit(prev =>
//       Number(Math.min(0.95, Math.max(0.1, prev + delta)).toFixed(2)),
//     );
//   }

//   function cycleFilter() {
//     const index = CATEGORY_FILTERS.findIndex(
//       item => item.label === selectedFilter,
//     );
//     setSelectedFilter(CATEGORY_FILTERS[(index + 1) % CATEGORY_FILTERS.length].label);
//     setDetections([]);
//   }

//   function cycleTarget() {
//     const index = TARGET_OBJECTS.findIndex(item => item.label === selectedTarget);
//     setSelectedTarget(TARGET_OBJECTS[(index + 1) % TARGET_OBJECTS.length].label);
//     setDetections([]);
//   }

//   function getHighestDetection() {
//     return detections.length > 0 ? detections[0] : null;
//   }

//   async function captureScreenshot() {
//     try {
//       if (!viewShotRef.current) {
//         return '';
//       }

//       const uri = await viewShotRef.current.capture();
//       const top = getHighestDetection();

//       const entry = {
//         id: makeId(),
//         objectName: top ? getLabel(top.classId) : 'No object',
//         confidence: top ? top.confidence : 0,
//         objectCount: detections.length,
//         dateTime: getDateTime(),
//         timestamp: Date.now(),
//         imageUri: uri,
//       };

//       setHistory(prev => [entry, ...prev].slice(0, 50));
//       setSession(prev => ({...prev, screenshots: prev.screenshots + 1}));

//       if (voiceEnabled) {
//         Tts.stop();
//         Tts.speak('Screenshot captured');
//       }

//       return uri;
//     } catch (error) {
//       console.log('Screenshot error:', error);
//       return '';
//     }
//   }

//   function stopDetectionAndShowSummary() {
//     Tts.stop();

//     const finalSummary = {...session, stoppedAt: Date.now()};

//     setLastSummary(finalSummary);
//     setShowSummary(true);
//     setDetections([]);
//     setTorchOn(false);
//     setStarted(false);
//   }

//   const frameProcessor = useFrameProcessor(
//     frame => {
//       'worklet';

//       if (detectionPaused || cameraSwitching) {
//         return;
//       }

//       runAtTargetFps(detectionFps, () => {
//         'worklet';

//         if (boxedModel == null) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'Model not ready',
//           });
//           return;
//         }

//         function getOutputValue(output, boxCount, boxIndex, channelIndex) {
//           if (OUTPUT_LAYOUT === 'box_first') {
//             return output[boxIndex * CHANNELS + channelIndex];
//           }
//           return output[channelIndex * boxCount + boxIndex];
//         }

//         function clamp(value, min, max) {
//           if (value < min) {
//             return min;
//           }
//           if (value > max) {
//             return max;
//           }
//           return value;
//         }

//         function normalizeBoxValue(value) {
//           if (value > 2) {
//             return value / MODEL_SIZE;
//           }
//           return value;
//         }

//         function calculateIou(a, b) {
//           const x1 = Math.max(a.x, b.x);
//           const y1 = Math.max(a.y, b.y);
//           const x2 = Math.min(a.x + a.w, b.x + b.w);
//           const y2 = Math.min(a.y + a.h, b.y + b.h);

//           const intersectionW = Math.max(0, x2 - x1);
//           const intersectionH = Math.max(0, y2 - y1);
//           const intersectionArea = intersectionW * intersectionH;
//           const unionArea = a.w * a.h + b.w * b.h - intersectionArea;

//           if (unionArea <= 0) {
//             return 0;
//           }

//           return intersectionArea / unionArea;
//         }

//         const tflite = boxedModel.unbox();

//         const resized = resize(frame, {
//           scale: {width: MODEL_SIZE, height: MODEL_SIZE},
//           pixelFormat: 'rgb',
//           dataType: 'float32',
//         });

//         let inputBuffer;

//         if (NORMALIZE_INPUT) {
//           const rawInput = new Float32Array(
//             resized.buffer,
//             resized.byteOffset,
//             resized.byteLength / 4,
//           );

//           const normalizedInput = new Float32Array(rawInput.length);

//           for (let i = 0; i < rawInput.length; i++) {
//             normalizedInput[i] = rawInput[i] / 255.0;
//           }

//           inputBuffer = normalizedInput.buffer;
//         } else {
//           inputBuffer = resized.buffer.slice(
//             resized.byteOffset,
//             resized.byteOffset + resized.byteLength,
//           );
//         }

//         const outputs = tflite.runSync([inputBuffer]);

//         if (outputs.length === 0 || outputs[0] == null) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'No model output',
//           });
//           return;
//         }

//         const output = new Float32Array(outputs[0]);
//         const boxCount = Math.floor(output.length / CHANNELS);

//         if (boxCount <= 0) {
//           updateResult([], {
//             boxCount: 0,
//             maxScore: 0,
//             maxClass: -1,
//             status: 'Invalid output',
//           });
//           return;
//         }

//         const candidates = [];
//         let maxScoreOverall = 0;
//         let maxClassOverall = -1;

//         for (let i = 0; i < boxCount; i++) {
//           let bestScore = 0;
//           let bestClass = -1;

//           for (let c = 0; c < 80; c++) {
//             const score = getOutputValue(output, boxCount, i, 4 + c);

//             if (score > bestScore) {
//               bestScore = score;
//               bestClass = c;
//             }
//           }

//           if (bestScore > maxScoreOverall) {
//             maxScoreOverall = bestScore;
//             maxClassOverall = bestClass;
//           }

//           if (targetClassId !== -1 && bestClass !== targetClassId) {
//             continue;
//           }

//           if (
//             targetClassId === -1 &&
//             allowedClassIds.length > 0 &&
//             !allowedClassIds.includes(bestClass)
//           ) {
//             continue;
//           }

//           if (bestScore >= confidenceLimit && bestClass >= 0) {
//             const cx = normalizeBoxValue(getOutputValue(output, boxCount, i, 0));
//             const cy = normalizeBoxValue(getOutputValue(output, boxCount, i, 1));
//             const bw = normalizeBoxValue(getOutputValue(output, boxCount, i, 2));
//             const bh = normalizeBoxValue(getOutputValue(output, boxCount, i, 3));

//             const x = clamp(cx - bw / 2, 0, 1);
//             const y = clamp(cy - bh / 2, 0, 1);
//             const w = clamp(bw, 0, 1);
//             const h = clamp(bh, 0, 1);

//             if (w > 0.02 && h > 0.02) {
//               candidates.push({
//                 classId: bestClass,
//                 confidence: Math.round(bestScore * 100),
//                 x,
//                 y,
//                 w,
//                 h,
//               });
//             }
//           }
//         }

//         candidates.sort((a, b) => b.confidence - a.confidence);

//         const limitedCandidates = candidates.slice(0, MAX_CANDIDATES);
//         const finalDetections = [];

//         for (let i = 0; i < limitedCandidates.length; i++) {
//           const item = limitedCandidates[i];
//           let shouldAdd = true;

//           for (let j = 0; j < finalDetections.length; j++) {
//             const existing = finalDetections[j];

//             if (
//               existing.classId === item.classId &&
//               calculateIou(existing, item) > NMS_LIMIT
//             ) {
//               shouldAdd = false;
//               break;
//             }
//           }

//           if (shouldAdd) {
//             finalDetections.push(item);
//           }

//           if (finalDetections.length >= MAX_RESULTS) {
//             break;
//           }
//         }

//         updateResult(finalDetections, {
//           boxCount,
//           maxScore: Math.round(maxScoreOverall * 100),
//           maxClass: maxClassOverall,
//           status: finalDetections.length > 0 ? 'Detected' : 'Running',
//         });
//       });
//     },
//     [
//       boxedModel,
//       detectionPaused,
//       cameraSwitching,
//       detectionFps,
//       confidenceLimit,
//       allowedClassIds,
//       targetClassId,
//     ],
//   );

//   const highestDetection = getHighestDetection();
//   const highestLabel = highestDetection
//     ? getLabel(highestDetection.classId)
//     : 'None';
//   const highestConfidence = highestDetection ? highestDetection.confidence : 0;
//   const debugLabel =
//     debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

//   if (showSplash) {
//     return (
//       <SafeAreaView style={styles.splash}>
//         <StatusBar barStyle="light-content" backgroundColor="#020617" />
//         <View style={styles.splashLogo}>
//           <Text style={styles.splashLogoText}>AI</Text>
//         </View>
//         <Text style={styles.splashTitle}>SmartVision AI</Text>
//         <Text style={styles.splashSubtitle}>
//           Offline YOLOv8 Edge AI Mobile App
//         </Text>
//         <ActivityIndicator size="large" color="#22c55e" style={{marginTop: 24}} />
//       </SafeAreaView>
//     );
//   }

//   if (!started) {
//     return (
//       <SafeAreaView style={styles.landing}>
//         <StatusBar barStyle="light-content" backgroundColor="#050816" />

//         <View style={styles.heroCard}>
//           <View style={styles.logoBox}>
//             <Text style={styles.logoText}>AI</Text>
//           </View>

//           <Text style={styles.heroTitle}>SmartVision AI Mobile</Text>

//           <Text style={styles.heroText}>
//             Offline real-time object detection with YOLOv8 TFLite, live
//             bounding boxes, category filters, target search mode, voice alert,
//             vibration alert, screenshot capture, local history, settings page
//             and session summary.
//           </Text>

//           <View style={styles.featureWrap}>
//             {[
//               'Offline AI',
//               'COCO 80',
//               'Voice Alert',
//               'Target Mode',
//               'History',
//               'Summary',
//             ].map(x => (
//               <Text key={x} style={styles.feature}>
//                 {x}
//               </Text>
//             ))}
//           </View>

//           <View style={styles.statsRow}>
//             <SmallStat title="Mode" value={fpsMode} />
//             <SmallStat title="Filter" value={selectedFilter} />
//             <SmallStat title="Target" value={selectedTarget} />
//           </View>

//           <Pressable style={styles.greenButton} onPress={handleStart}>
//             <Text style={styles.greenText}>Enter App</Text>
//           </Pressable>

//           <View style={styles.actionRow}>
//             <Pressable style={styles.graySmall} onPress={() => setShowInfo(true)}>
//               <Text style={styles.whiteBold}>Model Info</Text>
//             </Pressable>

//             <Pressable
//               style={styles.graySmall}
//               onPress={() => setShowSettings(true)}>
//               <Text style={styles.whiteBold}>Settings</Text>
//             </Pressable>
//           </View>

//           <Text style={styles.note}>
//             Works offline • No internet required for detection
//           </Text>
//         </View>

//         <ModelInfoModal
//           visible={showInfo}
//           onClose={() => setShowInfo(false)}
//           fpsMode={fpsMode}
//           detectionFps={detectionFps}
//           confidenceLimit={confidenceLimit}
//           selectedFilter={selectedFilter}
//           selectedTarget={selectedTarget}
//           debugInfo={debugInfo}
//         />

//         <SettingsModal
//           visible={showSettings}
//           onClose={() => setShowSettings(false)}
//           voiceEnabled={voiceEnabled}
//           setVoiceEnabled={setVoiceEnabled}
//           soundEnabled={soundEnabled}
//           setSoundEnabled={setSoundEnabled}
//           autoSaveEnabled={autoSaveEnabled}
//           setAutoSaveEnabled={setAutoSaveEnabled}
//           defaultCamera={defaultCamera}
//           setDefaultCamera={setDefaultCamera}
//           selectedFilter={selectedFilter}
//           cycleFilter={cycleFilter}
//           selectedTarget={selectedTarget}
//           cycleTarget={cycleTarget}
//           fpsMode={fpsMode}
//           cycleFpsMode={cycleFpsMode}
//           confidenceLimit={confidenceLimit}
//           changeConfidence={changeConfidence}
//           clearHistory={clearHistory}
//         />
//       </SafeAreaView>
//     );
//   }

//   if (!hasPermission) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>Camera Permission Required</Text>
//         <Text style={styles.centerText}>
//           SmartVision AI needs camera access to detect objects in real time.
//           All detection processing happens offline on your mobile.
//         </Text>

//         <Pressable style={styles.greenButton} onPress={handleStart}>
//           <Text style={styles.greenText}>Allow Camera</Text>
//         </Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (device == null) {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.centerTitle}>No Camera Found</Text>
//         <Text style={styles.centerText}>Camera is not available.</Text>

//         <Pressable style={styles.greenButton} onPress={toggleCamera}>
//           <Text style={styles.greenText}>Try Other Camera</Text>
//         </Pressable>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'loading') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <ActivityIndicator size="large" color="#22c55e" />
//         <Text style={styles.centerTitle}>Loading AI Model...</Text>
//         <Text style={styles.centerText}>Please wait.</Text>
//       </SafeAreaView>
//     );
//   }

//   if (tfliteModel.state === 'error') {
//     return (
//       <SafeAreaView style={styles.centerScreen}>
//         <Text style={styles.errorTitle}>Model Loading Error</Text>
//         <Text style={styles.centerText}>
//           {tfliteModel.error || 'Failed to load best.tflite'}
//         </Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#000000" />

//       <ViewShot
//         ref={viewShotRef}
//         style={styles.captureArea}
//         options={{format: 'jpg', quality: 0.92}}>
//         {cameraSwitching ? (
//           <View style={styles.switchingOverlay}>
//             <ActivityIndicator size="large" color="#22c55e" />
//             <Text style={styles.switchingText}>Switching camera...</Text>
//           </View>
//         ) : (
//           <Camera
//             key={cameraPosition}
//             style={StyleSheet.absoluteFill}
//             device={device}
//             isActive={started && !cameraSwitching}
//             frameProcessor={frameProcessor}
//             pixelFormat="yuv"
//             torch={
//               torchOn && cameraPosition === 'back' && device?.hasTorch
//                 ? 'on'
//                 : 'off'
//             }
//             androidPreviewViewType="texture-view"
//           />
//         )}

//         {detections.map((item, index) => {
//           const left = item.x * screenWidth;
//           const top = item.y * screenHeight;
//           const width = item.w * screenWidth;
//           const height = item.h * screenHeight;

//           return (
//             <View
//               key={`${item.classId}-${index}`}
//               style={[styles.boundingBox, {left, top, width, height}]}>
//               <Text style={styles.boundingText}>
//                 {getLabel(item.classId)} {item.confidence}%
//               </Text>
//             </View>
//           );
//         })}

//         <SafeAreaView style={styles.topBar}>
//           <View style={{flex: 1}}>
//             <Text style={styles.appTitle}>SmartVision AI</Text>

//             <Text style={styles.appSubtitle}>
//               {cameraSwitching
//                 ? 'Switching camera...'
//                 : detectionPaused
//                   ? 'Detection paused'
//                   : detections.length > 0
//                     ? `${detections.length} detected | Top: ${highestLabel} ${highestConfidence}%`
//                     : selectedTarget !== 'None'
//                       ? `Searching for ${selectedTarget}...`
//                       : `Scanning | Max: ${debugInfo.maxScore}% ${debugLabel}`}
//             </Text>

//             <Text style={styles.dateText}>{currentDateTime}</Text>
//           </View>

//           <View style={styles.topActions}>
//             <Pressable style={styles.roundButton} onPress={() => setShowInfo(true)}>
//               <Text style={styles.roundText}>i</Text>
//             </Pressable>

//             <Pressable
//               style={styles.roundButton}
//               onPress={() => setShowSettings(true)}>
//               <Text style={styles.roundText}>⚙</Text>
//             </Pressable>

//             <View style={detectionPaused ? styles.pauseBadge : styles.liveBadge}>
//               <Text style={styles.liveText}>
//                 {detectionPaused ? 'PAUSE' : 'LIVE'}
//               </Text>
//             </View>
//           </View>
//         </SafeAreaView>

//         <View style={styles.sideActions}>
//           <Pressable style={styles.floatBtn} onPress={toggleCamera}>
//             <Text style={styles.floatText}>↺</Text>
//           </Pressable>

//           <Pressable
//             style={[styles.floatBtn, torchOn && styles.floatActive]}
//             onPress={() => {
//               if (cameraPosition === 'back' && device?.hasTorch) {
//                 setTorchOn(v => !v);
//               }
//             }}>
//             <Text style={styles.floatText}>⚡</Text>
//           </Pressable>

//           <Pressable
//             style={[styles.floatBtn, voiceEnabled && styles.floatActive]}
//             onPress={() => {
//               Tts.stop();
//               setVoiceEnabled(v => !v);
//             }}>
//             <Text style={styles.floatText}>🔊</Text>
//           </Pressable>

//           <Pressable
//             style={[styles.floatBtn, detectionPaused && styles.floatWarn]}
//             onPress={() => setDetectionPaused(v => !v)}>
//             <Text style={styles.floatText}>{detectionPaused ? '▶' : 'Ⅱ'}</Text>
//           </Pressable>
//         </View>

//         <View style={styles.bottomPanel}>
//           <View style={styles.statsRow}>
//             <SmallStat title="Count" value={detections.length} />
//             <SmallStat title="Top Object" value={highestLabel} />
//             <SmallStat title="Conf." value={`${highestConfidence}%`} />
//           </View>

//           {selectedTarget !== 'None' && (
//             <View
//               style={[
//                 styles.targetBanner,
//                 highestLabel === selectedTarget && styles.targetFound,
//               ]}>
//               <Text style={styles.targetText}>
//                 {highestLabel === selectedTarget
//                   ? `Target found: ${selectedTarget}`
//                   : `Searching target: ${selectedTarget}`}
//               </Text>
//             </View>
//           )}

//           <Text style={styles.statusLine} numberOfLines={1}>
//             {debugInfo.status} | Max: {debugInfo.maxScore}% {debugLabel} | FPS:{' '}
//             {fpsMode} | Filter: {selectedFilter} | Target: {selectedTarget}
//           </Text>

//           {detections.length === 0 ? (
//             <View style={styles.emptySmall}>
//               <Text style={styles.emptyTitle}>No object detected</Text>
//               <Text style={styles.emptyText}>
//                 Camera view is visible. Open controls for settings.
//               </Text>
//             </View>
//           ) : (
//             <ScrollView style={styles.resultList}>
//               {detections.map((item, index) => (
//                 <View key={index} style={styles.resultCard}>
//                   <Text style={styles.resultTitle}>{getLabel(item.classId)}</Text>
//                   <Text style={styles.resultSub}>
//                     {item.confidence}% | {currentDateTime}
//                   </Text>
//                 </View>
//               ))}
//             </ScrollView>
//           )}

//           <View style={styles.bottomActions}>
//             <Pressable
//               style={styles.mainAction}
//               onPress={() => setShowControls(true)}>
//               <Text style={styles.whiteBold}>Controls</Text>
//             </Pressable>

//             <Pressable style={styles.grayAction} onPress={captureScreenshot}>
//               <Text style={styles.whiteBold}>Capture</Text>
//             </Pressable>

//             <Pressable
//               style={styles.grayAction}
//               onPress={() => setShowHistory(true)}>
//               <Text style={styles.whiteBold}>History</Text>
//             </Pressable>

//             <Pressable style={styles.stopAction} onPress={stopDetectionAndShowSummary}>
//               <Text style={styles.whiteBold}>Stop</Text>
//             </Pressable>
//           </View>
//         </View>
//       </ViewShot>

//       <ModelInfoModal
//         visible={showInfo}
//         onClose={() => setShowInfo(false)}
//         fpsMode={fpsMode}
//         detectionFps={detectionFps}
//         confidenceLimit={confidenceLimit}
//         selectedFilter={selectedFilter}
//         selectedTarget={selectedTarget}
//         debugInfo={debugInfo}
//       />

//       <HistoryModal
//         visible={showHistory}
//         onClose={() => setShowHistory(false)}
//         history={history}
//         onClear={clearHistory}
//       />

//       <ControlsModal
//         visible={showControls}
//         onClose={() => setShowControls(false)}
//         cameraPosition={cameraPosition}
//         toggleCamera={toggleCamera}
//         torchOn={torchOn}
//         setTorchOn={setTorchOn}
//         device={device}
//         voiceEnabled={voiceEnabled}
//         setVoiceEnabled={setVoiceEnabled}
//         soundEnabled={soundEnabled}
//         setSoundEnabled={setSoundEnabled}
//         detectionPaused={detectionPaused}
//         setDetectionPaused={setDetectionPaused}
//         fpsMode={fpsMode}
//         cycleFpsMode={cycleFpsMode}
//         selectedFilter={selectedFilter}
//         cycleFilter={cycleFilter}
//         selectedTarget={selectedTarget}
//         cycleTarget={cycleTarget}
//         confidenceLimit={confidenceLimit}
//         changeConfidence={changeConfidence}
//         captureScreenshot={captureScreenshot}
//         openHistory={() => {
//           setShowControls(false);
//           setShowHistory(true);
//         }}
//         openSettings={() => {
//           setShowControls(false);
//           setShowSettings(true);
//         }}
//       />

//       <SettingsModal
//         visible={showSettings}
//         onClose={() => setShowSettings(false)}
//         voiceEnabled={voiceEnabled}
//         setVoiceEnabled={setVoiceEnabled}
//         soundEnabled={soundEnabled}
//         setSoundEnabled={setSoundEnabled}
//         autoSaveEnabled={autoSaveEnabled}
//         setAutoSaveEnabled={setAutoSaveEnabled}
//         defaultCamera={defaultCamera}
//         setDefaultCamera={setDefaultCamera}
//         selectedFilter={selectedFilter}
//         cycleFilter={cycleFilter}
//         selectedTarget={selectedTarget}
//         cycleTarget={cycleTarget}
//         fpsMode={fpsMode}
//         cycleFpsMode={cycleFpsMode}
//         confidenceLimit={confidenceLimit}
//         changeConfidence={changeConfidence}
//         clearHistory={clearHistory}
//       />

//       <SessionSummaryModal
//         visible={showSummary}
//         onClose={() => setShowSummary(false)}
//         summary={lastSummary}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   splash: {
//     flex: 1,
//     backgroundColor: '#020617',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   splashLogo: {
//     width: 110,
//     height: 110,
//     borderRadius: 34,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 26,
//     borderWidth: 2,
//     borderColor: '#60a5fa',
//   },
//   splashLogoText: {
//     color: '#ffffff',
//     fontSize: 42,
//     fontWeight: '900',
//   },
//   splashTitle: {
//     color: '#ffffff',
//     fontSize: 32,
//     fontWeight: '900',
//   },
//   splashSubtitle: {
//     color: '#94a3b8',
//     fontSize: 16,
//     marginTop: 8,
//     textAlign: 'center',
//   },
//   landing: {
//     flex: 1,
//     backgroundColor: '#050816',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   heroCard: {
//     backgroundColor: '#101828',
//     borderRadius: 30,
//     padding: 22,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   logoBox: {
//     width: 76,
//     height: 76,
//     borderRadius: 22,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 22,
//   },
//   logoText: {
//     color: '#ffffff',
//     fontSize: 30,
//     fontWeight: '900',
//   },
//   heroTitle: {
//     color: '#ffffff',
//     fontSize: 30,
//     fontWeight: '900',
//     marginBottom: 12,
//   },
//   heroText: {
//     color: '#cbd5e1',
//     fontSize: 15,
//     lineHeight: 23,
//     marginBottom: 18,
//   },
//   featureWrap: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 9,
//     marginBottom: 16,
//   },
//   feature: {
//     backgroundColor: '#172554',
//     color: '#bfdbfe',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 999,
//     fontWeight: '800',
//     fontSize: 12,
//   },
//   note: {
//     color: '#94a3b8',
//     fontSize: 13,
//     marginTop: 15,
//     textAlign: 'center',
//   },
//   centerScreen: {
//     flex: 1,
//     backgroundColor: '#050816',
//     justifyContent: 'center',
//     alignItems: 'center',
//     padding: 24,
//   },
//   centerTitle: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//     marginTop: 14,
//     textAlign: 'center',
//   },
//   centerText: {
//     color: '#cbd5e1',
//     fontSize: 15,
//     marginTop: 8,
//     textAlign: 'center',
//   },
//   errorTitle: {
//     color: '#f87171',
//     fontSize: 22,
//     fontWeight: '900',
//     textAlign: 'center',
//   },
//   container: {
//     flex: 1,
//     backgroundColor: '#000000',
//   },
//   captureArea: {
//     flex: 1,
//     backgroundColor: '#000000',
//   },
//   switchingOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: '#020617',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   switchingText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//     marginTop: 12,
//   },
//   topBar: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     paddingHorizontal: 18,
//     paddingTop: 10,
//     paddingBottom: 14,
//     backgroundColor: 'rgba(0,0,0,0.42)',
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   appTitle: {
//     color: '#ffffff',
//     fontSize: 24,
//     fontWeight: '900',
//   },
//   appSubtitle: {
//     color: '#e2e8f0',
//     fontSize: 13,
//     marginTop: 2,
//   },
//   dateText: {
//     color: '#cbd5e1',
//     fontSize: 11,
//     marginTop: 3,
//   },
//   topActions: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   roundButton: {
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: 'rgba(15,23,42,0.85)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#475569',
//   },
//   roundText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 16,
//   },
//   liveBadge: {
//     backgroundColor: '#dc2626',
//     paddingHorizontal: 13,
//     paddingVertical: 9,
//     borderRadius: 999,
//   },
//   pauseBadge: {
//     backgroundColor: '#f59e0b',
//     paddingHorizontal: 13,
//     paddingVertical: 9,
//     borderRadius: 999,
//   },
//   liveText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 12,
//   },
//   sideActions: {
//     position: 'absolute',
//     right: 12,
//     top: 142,
//     gap: 10,
//   },
//   floatBtn: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: 'rgba(15,23,42,0.86)',
//     borderWidth: 1,
//     borderColor: 'rgba(148,163,184,0.45)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   floatActive: {
//     backgroundColor: '#2563eb',
//     borderColor: '#60a5fa',
//   },
//   floatWarn: {
//     backgroundColor: '#f59e0b',
//     borderColor: '#fde68a',
//   },
//   floatText: {
//     color: '#ffffff',
//     fontSize: 18,
//     fontWeight: '900',
//   },
//   boundingBox: {
//     position: 'absolute',
//     borderWidth: 3,
//     borderColor: '#22c55e',
//     borderRadius: 12,
//     backgroundColor: 'rgba(34,197,94,0.08)',
//   },
//   boundingText: {
//     position: 'absolute',
//     top: -32,
//     left: 0,
//     backgroundColor: '#22c55e',
//     color: '#052e16',
//     paddingHorizontal: 9,
//     paddingVertical: 5,
//     borderRadius: 9,
//     fontWeight: '900',
//     fontSize: 12,
//     overflow: 'hidden',
//   },
//   bottomPanel: {
//     position: 'absolute',
//     left: 12,
//     right: 12,
//     bottom: 14,
//     backgroundColor: 'rgba(15,23,42,0.82)',
//     borderRadius: 22,
//     padding: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(148,163,184,0.35)',
//   },
//   statsRow: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   statBox: {
//     flex: 1,
//     backgroundColor: 'rgba(2,6,23,0.78)',
//     borderRadius: 14,
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(71,85,105,0.75)',
//   },
//   statValue: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//   },
//   statTitle: {
//     color: '#cbd5e1',
//     fontSize: 10,
//     marginTop: 2,
//   },
//   targetBanner: {
//     backgroundColor: 'rgba(37,99,235,0.22)',
//     borderWidth: 1,
//     borderColor: '#60a5fa',
//     borderRadius: 12,
//     paddingVertical: 7,
//     paddingHorizontal: 10,
//     marginTop: 8,
//   },
//   targetFound: {
//     backgroundColor: 'rgba(34,197,94,0.22)',
//     borderColor: '#22c55e',
//   },
//   targetText: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 12,
//   },
//   statusLine: {
//     color: '#e2e8f0',
//     fontSize: 11,
//     marginTop: 7,
//     marginBottom: 7,
//   },
//   emptySmall: {
//     backgroundColor: 'rgba(255,255,255,0.08)',
//     borderRadius: 14,
//     padding: 10,
//   },
//   emptyTitle: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//   },
//   emptyText: {
//     color: '#cbd5e1',
//     fontSize: 12,
//     marginTop: 3,
//   },
//   resultList: {
//     maxHeight: 90,
//   },
//   resultCard: {
//     backgroundColor: '#ffffff',
//     borderRadius: 13,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     marginBottom: 7,
//   },
//   resultTitle: {
//     color: '#111827',
//     fontSize: 15,
//     fontWeight: '900',
//     textTransform: 'capitalize',
//   },
//   resultSub: {
//     color: '#4b5563',
//     fontSize: 11,
//     marginTop: 2,
//   },
//   bottomActions: {
//     flexDirection: 'row',
//     gap: 7,
//     marginTop: 9,
//   },
//   mainAction: {
//     flex: 1.2,
//     backgroundColor: '#2563eb',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   grayAction: {
//     flex: 1,
//     backgroundColor: '#334155',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   stopAction: {
//     flex: 0.75,
//     backgroundColor: '#ef4444',
//     paddingVertical: 10,
//     borderRadius: 13,
//     alignItems: 'center',
//   },
//   modalBackdrop: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.72)',
//     justifyContent: 'center',
//     padding: 18,
//   },
//   modalBox: {
//     backgroundColor: '#0f172a',
//     borderRadius: 24,
//     padding: 20,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   largeModalBox: {
//     backgroundColor: '#0f172a',
//     borderRadius: 24,
//     padding: 18,
//     borderWidth: 1,
//     borderColor: '#334155',
//     maxHeight: '86%',
//   },
//   modalHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   modalTitle: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//     marginBottom: 4,
//   },
//   modalSub: {
//     color: '#94a3b8',
//     fontSize: 13,
//   },
//   closeBtn: {
//     width: 34,
//     height: 34,
//     borderRadius: 17,
//     backgroundColor: '#ef4444',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   closeText: {
//     color: '#ffffff',
//     fontWeight: '900',
//   },
//   modalScroll: {
//     marginTop: 14,
//   },
//   infoRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     borderBottomWidth: 1,
//     borderBottomColor: '#1e293b',
//     paddingVertical: 10,
//     gap: 10,
//   },
//   infoKey: {
//     color: '#94a3b8',
//     fontSize: 14,
//     fontWeight: '800',
//   },
//   infoValue: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//     flex: 1,
//     textAlign: 'right',
//   },
//   controlGrid: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//     marginTop: 16,
//   },
//   controlButton: {
//     width: '31.7%',
//     backgroundColor: '#1e293b',
//     borderRadius: 15,
//     paddingVertical: 11,
//     paddingHorizontal: 9,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   controlActive: {
//     backgroundColor: '#2563eb',
//     borderColor: '#60a5fa',
//   },
//   disabled: {
//     opacity: 0.45,
//   },
//   controlLabel: {
//     color: '#cbd5e1',
//     fontSize: 11,
//     fontWeight: '900',
//   },
//   controlValue: {
//     color: '#ffffff',
//     fontSize: 12,
//     fontWeight: '900',
//     marginTop: 4,
//   },
//   confBox: {
//     backgroundColor: '#020617',
//     borderRadius: 16,
//     padding: 12,
//     marginTop: 12,
//   },
//   confTitle: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//     marginBottom: 10,
//   },
//   confRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 10,
//   },
//   adjustBtn: {
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: '#2563eb',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   adjustText: {
//     color: '#ffffff',
//     fontSize: 22,
//     fontWeight: '900',
//   },
//   confBar: {
//     flex: 1,
//     height: 12,
//     backgroundColor: '#1e293b',
//     borderRadius: 999,
//     overflow: 'hidden',
//   },
//   confFill: {
//     height: 12,
//     backgroundColor: '#22c55e',
//     borderRadius: 999,
//   },
//   actionRow: {
//     flexDirection: 'row',
//     gap: 10,
//     marginTop: 12,
//   },
//   greenButton: {
//     backgroundColor: '#22c55e',
//     paddingVertical: 14,
//     borderRadius: 16,
//     alignItems: 'center',
//     marginTop: 12,
//   },
//   greenSmall: {
//     flex: 1,
//     backgroundColor: '#22c55e',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//   },
//   greenText: {
//     color: '#052e16',
//     fontWeight: '900',
//     fontSize: 15,
//   },
//   graySmall: {
//     flex: 1,
//     backgroundColor: '#334155',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//   },
//   redButton: {
//     backgroundColor: '#ef4444',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   grayFullButton: {
//     backgroundColor: '#334155',
//     paddingVertical: 13,
//     borderRadius: 15,
//     alignItems: 'center',
//     marginTop: 10,
//   },
//   whiteBold: {
//     color: '#ffffff',
//     fontWeight: '900',
//     fontSize: 13,
//   },
//   emptyBox: {
//     backgroundColor: '#111827',
//     borderRadius: 15,
//     padding: 18,
//   },
//   historyItem: {
//     backgroundColor: '#111827',
//     borderRadius: 15,
//     padding: 12,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   historyImage: {
//     width: '100%',
//     height: 150,
//     borderRadius: 14,
//     marginBottom: 10,
//     backgroundColor: '#020617',
//   },
//   historyObject: {
//     color: '#ffffff',
//     fontSize: 17,
//     fontWeight: '900',
//     textTransform: 'capitalize',
//   },
//   historyText: {
//     color: '#cbd5e1',
//     fontSize: 12,
//     marginTop: 4,
//   },
//   settingRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     backgroundColor: '#111827',
//     borderRadius: 14,
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   settingText: {
//     color: '#ffffff',
//     fontSize: 15,
//     fontWeight: '900',
//   },
//   settingBlock: {
//     marginBottom: 12,
//   },
//   settingLabel: {
//     color: '#94a3b8',
//     fontSize: 13,
//     fontWeight: '800',
//     marginBottom: 6,
//   },
//   settingButton: {
//     backgroundColor: '#1e293b',
//     borderRadius: 14,
//     paddingVertical: 13,
//     paddingHorizontal: 14,
//     borderWidth: 1,
//     borderColor: '#334155',
//   },
//   settingButtonText: {
//     color: '#ffffff',
//     fontSize: 15,
//     fontWeight: '900',
//   },
//   aboutBox: {
//     backgroundColor: '#111827',
//     borderRadius: 15,
//     padding: 14,
//     marginTop: 12,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   aboutTitle: {
//     color: '#ffffff',
//     fontSize: 15,
//     fontWeight: '900',
//   },
//   aboutText: {
//     color: '#cbd5e1',
//     fontSize: 13,
//     marginTop: 5,
//     lineHeight: 19,
//   },
//   sectionTitle: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '900',
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   summaryRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     backgroundColor: '#111827',
//     borderRadius: 12,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     marginBottom: 8,
//     borderWidth: 1,
//     borderColor: '#263148',
//   },
//   summaryName: {
//     color: '#ffffff',
//     fontSize: 14,
//     fontWeight: '900',
//     textTransform: 'capitalize',
//   },
//   summaryCount: {
//     color: '#22c55e',
//     fontSize: 14,
//     fontWeight: '900',
//   },
// });



import React, {useEffect, useMemo, useRef, useState} from 'react';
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
  Image,
  Switch,
  Vibration,
  Alert,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
  runAtTargetFps,
} from 'react-native-vision-camera';

import {loadTensorflowModel} from 'react-native-fast-tflite';
import RNFS from 'react-native-fs';
import {NitroModules} from 'react-native-nitro-modules';
import {useResizePlugin} from 'vision-camera-resize-plugin';
import {useRunOnJS} from 'react-native-worklets-core';
import Tts from 'react-native-tts';
import ViewShot from 'react-native-view-shot';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {COCO_LABELS} from './src/labels/cocoLabels';

const MODEL_SIZE = 320;
const CHANNELS = 84;
const NMS_LIMIT = 0.45;
const MAX_CANDIDATES = 40;
const MAX_RESULTS = 10;
const OUTPUT_LAYOUT = 'channel_first';
const NORMALIZE_INPUT = false;

const BOTTLE_CLASS_ID = 39;
const BOTTLE_CONFIDENCE_LIMIT = 0.25;
const AUTO_CAPTURE_GAP_MS = 10000;

const HISTORY_KEY = 'SMARTVISION_AI_HISTORY_V4';
const SETTINGS_KEY = 'SMARTVISION_AI_SETTINGS_V1';

const FPS_MODES = {
  Fast: 8,
  Balanced: 5,
  Accurate: 3,
};

const CATEGORY_FILTERS = [
  {label: 'All', classIds: []},
  {label: 'People', classIds: [0]},
  {label: 'Vehicles', classIds: [1, 2, 3, 5, 7]},
  {label: 'Electronics', classIds: [62, 63, 64, 65, 66, 67]},
  {label: 'Daily Objects', classIds: [24, 26, 28, 39, 41, 73]},
  {label: 'Furniture', classIds: [56, 57, 59, 60]},
  {label: 'Food', classIds: [46, 47, 48, 49, 50, 51, 52, 53, 54, 55]},
];

const TARGET_OBJECTS = [
  {label: 'None', classId: -1},
  {label: 'Person', classId: 0},
  {label: 'Car', classId: 2},
  {label: 'Bottle', classId: 39},
  {label: 'Cup', classId: 41},
  {label: 'Chair', classId: 56},
  {label: 'Laptop', classId: 63},
  {label: 'Cell phone', classId: 67},
  {label: 'Book', classId: 73},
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

function createEmptySession() {
  return {
    startedAt: Date.now(),
    stoppedAt: null,
    totalDetections: 0,
    screenshots: 0,
    highestConfidence: 0,
    highestObject: 'None',
    objectCounts: {},
  };
}

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes <= 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
}

function normalizeFileUrl(uri) {
  if (!uri) {
    return '';
  }

  if (uri.startsWith('file://') || uri.startsWith('content://')) {
    return uri;
  }

  return `file://${uri}`;
}

function SmallStat({title, value}) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function InfoRow({k, v}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoKey}>{k}</Text>
      <Text style={styles.infoValue}>{v}</Text>
    </View>
  );
}

function ControlButton({label, value, active, disabled, onPress}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.controlButton,
        active && styles.controlActive,
        disabled && styles.disabled,
      ]}>
      <Text style={styles.controlLabel}>{label}</Text>
      <Text style={styles.controlValue} numberOfLines={1}>
        {value}
      </Text>
    </Pressable>
  );
}

function ModelInfoModal({
  visible,
  onClose,
  fpsMode,
  detectionFps,
  confidenceLimit,
  selectedFilter,
  selectedTarget,
  debugInfo,
}) {
  const debugLabel =
    debugInfo.maxClass >= 0 ? getLabel(debugInfo.maxClass) : 'None';

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>Offline Model Information</Text>
          <Text style={styles.modalSub}>On-device YOLOv8 TFLite inference</Text>

          <InfoRow k="App" v="SmartVision AI Mobile" />
          <InfoRow k="Model" v="YOLOv8 TFLite" />
          <InfoRow k="Input" v="320 × 320 × 3" />
          <InfoRow k="Output" v="84 × 2100" />
          <InfoRow k="Classes" v="COCO 80" />
          <InfoRow k="Processing" v="100% Offline" />
          <InfoRow k="FPS Mode" v={`${fpsMode} / ${detectionFps} FPS`} />
          <InfoRow k="Confidence" v={`${Math.round(confidenceLimit * 100)}%`} />
          <InfoRow k="Category" v={selectedFilter} />
          <InfoRow k="Target" v={selectedTarget} />
          <InfoRow k="Status" v={debugInfo.status} />
          <InfoRow k="Max Score" v={`${debugInfo.maxScore}% ${debugLabel}`} />

          <Pressable style={styles.grayFullButton} onPress={onClose}>
            <Text style={styles.whiteBold}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function HistoryModal({visible, onClose, history, onClear}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.largeModalBox}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Detection History</Text>
              <Text style={styles.modalSub}>Saved locally on this mobile</Text>
            </View>

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalScroll}>
            {history.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No history saved</Text>
                <Text style={styles.emptyText}>
                  Detected objects and captured images will appear here.
                </Text>
              </View>
            ) : (
              history.map(item => (
                <View key={item.id} style={styles.historyItem}>
                  {item.imageUri ? (
                    <Image
                      source={{uri: normalizeFileUrl(item.imageUri)}}
                      style={styles.historyImage}
                      resizeMode="cover"
                    />
                  ) : null}

                  <Text style={styles.historyObject}>{item.objectName}</Text>
                  <Text style={styles.historyText}>
                    Confidence: {item.confidence}% | Count: {item.objectCount}
                  </Text>
                  <Text style={styles.historyText}>{item.dateTime}</Text>
                </View>
              ))
            )}
          </ScrollView>

          <Pressable style={styles.redButton} onPress={onClear}>
            <Text style={styles.whiteBold}>Clear History</Text>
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
  soundEnabled,
  setSoundEnabled,
  detectionPaused,
  setDetectionPaused,
  fpsMode,
  cycleFpsMode,
  selectedFilter,
  cycleFilter,
  selectedTarget,
  cycleTarget,
  confidenceLimit,
  changeConfidence,
  captureScreenshot,
  openHistory,
  openSettings,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.largeModalBox}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Control Center</Text>
              <Text style={styles.modalSub}>
                Camera, detection, target and alerts
              </Text>
            </View>

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <View style={styles.controlGrid}>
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
                  setTorchOn(v => !v);
                }
              }}
            />

            <ControlButton
              label="Voice"
              value={voiceEnabled ? 'ON' : 'OFF'}
              active={voiceEnabled}
              onPress={() => {
                Tts.stop();
                setVoiceEnabled(v => !v);
              }}
            />

            <ControlButton
              label="Sound"
              value={soundEnabled ? 'ON' : 'OFF'}
              active={soundEnabled}
              onPress={() => setSoundEnabled(v => !v)}
            />

            <ControlButton
              label="Detection"
              value={detectionPaused ? 'Paused' : 'Running'}
              active={!detectionPaused}
              onPress={() => {
                Tts.stop();
                setDetectionPaused(v => !v);
              }}
            />

            <ControlButton
              label="FPS"
              value={fpsMode}
              active={fpsMode === 'Fast'}
              onPress={cycleFpsMode}
            />

            <ControlButton
              label="Category"
              value={selectedFilter}
              active={selectedFilter !== 'All'}
              onPress={cycleFilter}
            />

            <ControlButton
              label="Target"
              value={selectedTarget}
              active={selectedTarget !== 'None'}
              onPress={cycleTarget}
            />

            <ControlButton
              label="Settings"
              value="Open"
              active={false}
              onPress={openSettings}
            />
          </View>

          <View style={styles.confBox}>
            <Text style={styles.confTitle}>
              Confidence: {Math.round(confidenceLimit * 100)}%
            </Text>

            <View style={styles.confRow}>
              <Pressable
                style={styles.adjustBtn}
                onPress={() => changeConfidence(-0.05)}>
                <Text style={styles.adjustText}>-</Text>
              </Pressable>

              <View style={styles.confBar}>
                <View
                  style={[
                    styles.confFill,
                    {width: `${Math.round(confidenceLimit * 100)}%`},
                  ]}
                />
              </View>

              <Pressable
                style={styles.adjustBtn}
                onPress={() => changeConfidence(0.05)}>
                <Text style={styles.adjustText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.greenSmall} onPress={captureScreenshot}>
              <Text style={styles.greenText}>Capture</Text>
            </Pressable>

            <Pressable style={styles.graySmall} onPress={openHistory}>
              <Text style={styles.whiteBold}>History</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function SettingSwitch({title, value, onValueChange}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingText}>{title}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

function SettingButton({title, value, onPress}) {
  return (
    <View style={styles.settingBlock}>
      <Text style={styles.settingLabel}>{title}</Text>
      <Pressable style={styles.settingButton} onPress={onPress}>
        <Text style={styles.settingButtonText}>{value}</Text>
      </Pressable>
    </View>
  );
}

function SettingsModal({
  visible,
  onClose,
  voiceEnabled,
  setVoiceEnabled,
  soundEnabled,
  setSoundEnabled,
  autoSaveEnabled,
  setAutoSaveEnabled,
  autoCaptureEnabled,
  setAutoCaptureEnabled,
  fullScreenMode,
  setFullScreenMode,
  defaultCamera,
  setDefaultCamera,
  selectedFilter,
  cycleFilter,
  selectedTarget,
  cycleTarget,
  fpsMode,
  cycleFpsMode,
  confidenceLimit,
  changeConfidence,
  clearHistory,
  exportCsvReport,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.largeModalBox}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Settings</Text>
              <Text style={styles.modalSub}>Customize SmartVision AI</Text>
            </View>

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalScroll}>
            <SettingSwitch
              title="Voice Alert"
              value={voiceEnabled}
              onValueChange={setVoiceEnabled}
            />

            <SettingSwitch
              title="Sound / Vibration Alert"
              value={soundEnabled}
              onValueChange={setSoundEnabled}
            />

            <SettingSwitch
              title="Auto Save History"
              value={autoSaveEnabled}
              onValueChange={setAutoSaveEnabled}
            />

            <SettingSwitch
              title="Auto Capture Target"
              value={autoCaptureEnabled}
              onValueChange={setAutoCaptureEnabled}
            />

            <SettingSwitch
              title="Full Screen Detection"
              value={fullScreenMode}
              onValueChange={setFullScreenMode}
            />

            <SettingButton
              title="Default Camera"
              value={defaultCamera}
              onPress={() =>
                setDefaultCamera(v => (v === 'back' ? 'front' : 'back'))
              }
            />

            <SettingButton
              title="Category Filter"
              value={selectedFilter}
              onPress={cycleFilter}
            />

            <SettingButton
              title="Target Object Search"
              value={selectedTarget}
              onPress={cycleTarget}
            />

            <SettingButton
              title="FPS Mode"
              value={fpsMode}
              onPress={cycleFpsMode}
            />

            <View style={styles.confBox}>
              <Text style={styles.confTitle}>
                Confidence: {Math.round(confidenceLimit * 100)}%
              </Text>

              <View style={styles.confRow}>
                <Pressable
                  style={styles.adjustBtn}
                  onPress={() => changeConfidence(-0.05)}>
                  <Text style={styles.adjustText}>-</Text>
                </Pressable>

                <View style={styles.confBar}>
                  <View
                    style={[
                      styles.confFill,
                      {width: `${Math.round(confidenceLimit * 100)}%`},
                    ]}
                  />
                </View>

                <Pressable
                  style={styles.adjustBtn}
                  onPress={() => changeConfidence(0.05)}>
                  <Text style={styles.adjustText}>+</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.aboutBox}>
              <Text style={styles.aboutTitle}>About App</Text>
              <Text style={styles.aboutText}>
                SmartVision AI Mobile runs YOLOv8 TFLite object detection
                directly on Android. Detection works fully offline.
              </Text>
            </View>

            <Pressable style={styles.grayFullButton} onPress={exportCsvReport}>
              <Text style={styles.whiteBold}>Export CSV Report</Text>
            </Pressable>

            <Pressable style={styles.redButton} onPress={clearHistory}>
              <Text style={styles.whiteBold}>Clear History</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function SessionSummaryModal({visible, onClose, summary}) {
  if (!summary) {
    return null;
  }

  const durationMs =
    (summary.stoppedAt || Date.now()) - (summary.startedAt || Date.now());

  const sortedObjects = Object.entries(summary.objectCounts || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>Session Summary</Text>
          <Text style={styles.modalSub}>Detection performance report</Text>

          <View style={styles.statsRow}>
            <SmallStat title="Duration" value={formatDuration(durationMs)} />
            <SmallStat title="Objects" value={summary.totalDetections} />
            <SmallStat title="Screenshots" value={summary.screenshots} />
          </View>

          <InfoRow k="Top Object" v={summary.highestObject} />
          <InfoRow k="Highest Confidence" v={`${summary.highestConfidence}%`} />

          <Text style={styles.sectionTitle}>Most Detected</Text>

          {sortedObjects.length === 0 ? (
            <Text style={styles.emptyText}>No objects detected.</Text>
          ) : (
            sortedObjects.map(([name, count]) => (
              <View key={name} style={styles.summaryRow}>
                <Text style={styles.summaryName}>{name}</Text>
                <Text style={styles.summaryCount}>{count}</Text>
              </View>
            ))
          )}

          <Pressable style={styles.greenButton} onPress={onClose}>
            <Text style={styles.greenText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}


function AnalyticsModal({visible, onClose, history, session}) {
  const objectCounts = {};

  history.forEach(item => {
    const key = item.objectName || 'Unknown';
    objectCounts[key] = (objectCounts[key] || 0) + 1;
  });

  Object.entries(session?.objectCounts || {}).forEach(([key, value]) => {
    objectCounts[key] = Math.max(objectCounts[key] || 0, value || 0);
  });

  const sortedObjects = Object.entries(objectCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const bottleCount = objectCounts.bottle || objectCounts.Bottle || 0;
  const personCount = objectCounts.person || objectCounts.Person || 0;
  const phoneCount = objectCounts['cell phone'] || objectCounts['Cell phone'] || 0;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackdrop}>
        <View style={styles.largeModalBox}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Offline Analytics</Text>
              <Text style={styles.modalSub}>Local report without internet</Text>
            </View>

            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <View style={[styles.statsRow, {marginTop: 14}]}>
            <SmallStat title="History" value={history.length} />
            <SmallStat title="Bottle" value={bottleCount} />
            <SmallStat title="Person" value={personCount} />
          </View>

          <View style={[styles.statsRow, {marginTop: 8}]}>
            <SmallStat title="Phone" value={phoneCount} />
            <SmallStat title="Screenshots" value={session?.screenshots || 0} />
            <SmallStat title="Highest" value={`${session?.highestConfidence || 0}%`} />
          </View>

          <Text style={styles.sectionTitle}>Most Detected Objects</Text>

          <ScrollView style={styles.modalScroll}>
            {sortedObjects.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No analytics yet</Text>
                <Text style={styles.emptyText}>
                  Start detection and analytics will appear here.
                </Text>
              </View>
            ) : (
              sortedObjects.map(([name, count]) => (
                <View key={name} style={styles.summaryRow}>
                  <Text style={styles.summaryName}>{name}</Text>
                  <Text style={styles.summaryCount}>{count}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function App() {
  const {hasPermission, requestPermission} = useCameraPermission();
  const {width: screenWidth, height: screenHeight} = useWindowDimensions();

  const [showSplash, setShowSplash] = useState(true);
  const [started, setStarted] = useState(false);
  const [cameraPosition, setCameraPosition] = useState('back');
  const [cameraSwitching, setCameraSwitching] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [autoCaptureEnabled, setAutoCaptureEnabled] = useState(true);
  const [fullScreenMode, setFullScreenMode] = useState(false);
  const [defaultCamera, setDefaultCamera] = useState('back');
  const [detectionPaused, setDetectionPaused] = useState(false);
  const [confidenceLimit, setConfidenceLimit] = useState(0.6);
  const [fpsMode, setFpsMode] = useState('Balanced');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedTarget, setSelectedTarget] = useState('None');
  const [detections, setDetections] = useState([]);
  const [history, setHistory] = useState([]);
  const [currentDateTime, setCurrentDateTime] = useState(getDateTime());
  const [showInfo, setShowInfo] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [session, setSession] = useState(createEmptySession());
  const [lastSummary, setLastSummary] = useState(null);

  const [debugInfo, setDebugInfo] = useState({
    boxCount: 0,
    maxScore: 0,
    maxClass: -1,
    status: 'Waiting',
  });

  const [tfliteModel, setTfliteModel] = useState({
    state: 'loading',
    model: undefined,
    error: '',
  });

  const device = useCameraDevice(cameraPosition);
  const viewShotRef = useRef(null);
  const lastSpokenRef = useRef({label: '', time: 0});
  const lastSavedRef = useRef({label: '', time: 0});
  const lastAutoCaptureRef = useRef({label: '', time: 0});
  const lastVibrationRef = useRef(0);

  const selectedFilterInfo = useMemo(() => {
    return (
      CATEGORY_FILTERS.find(item => item.label === selectedFilter) ||
      CATEGORY_FILTERS[0]
    );
  }, [selectedFilter]);

  const selectedTargetInfo = useMemo(() => {
    return (
      TARGET_OBJECTS.find(item => item.label === selectedTarget) ||
      TARGET_OBJECTS[0]
    );
  }, [selectedTarget]);

  const allowedClassIds = selectedFilterInfo.classIds;
  const targetClassId = selectedTargetInfo.classId;
  const detectionFps = FPS_MODES[fpsMode] || 5;

  const model = tfliteModel.state === 'loaded' ? tfliteModel.model : undefined;

  const boxedModel = useMemo(() => {
    return model != null ? NitroModules.box(model) : undefined;
  }, [model]);

  const {resize} = useResizePlugin();

  const updateResult = useRunOnJS((items, info) => {
    setDetections(items);
    setDebugInfo(info);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(getDateTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadHistory();
    loadSettings();
  }, []);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    saveSettings();
  }, [
    voiceEnabled,
    soundEnabled,
    autoSaveEnabled,
    autoCaptureEnabled,
    fullScreenMode,
    defaultCamera,
    confidenceLimit,
    fpsMode,
    selectedFilter,
    selectedTarget,
  ]);

  useEffect(() => {
    Tts.setDefaultRate(0.48);
    Tts.setDefaultPitch(1.0);
    Tts.setDefaultLanguage('en-IN').catch(() => {});
  }, []);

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
          {url: `file://${modelPath}`},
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

    if (autoSaveEnabled && shouldSave) {
      lastSavedRef.current = {label, time: now};

      setHistory(prev =>
        [
          {
            id: makeId(),
            objectName: label,
            confidence: top.confidence,
            objectCount: detections.length,
            dateTime: getDateTime(),
            timestamp: now,
            imageUri: '',
          },
          ...prev,
        ].slice(0, 50),
      );
    }

    if (voiceEnabled) {
      const timeGapOk = now - lastSpokenRef.current.time > 7000;
      const objectChanged = lastSpokenRef.current.label !== label;
      const targetFound = selectedTarget !== 'None' && label === selectedTarget;
      const importantObject = label === 'person' || label === 'cell phone';

      if (top.confidence >= 45 && (objectChanged || timeGapOk)) {
        lastSpokenRef.current = {label, time: now};
        Tts.stop();

        if (targetFound) {
          Tts.speak(`Target found. ${label} detected`);
        } else if (importantObject) {
          Tts.speak(`Alert. ${label} detected`);
        } else {
          Tts.speak(`${label} detected`);
        }
      }
    }

    if (
      soundEnabled &&
      top.confidence >= 45 &&
      now - lastVibrationRef.current > 2500
    ) {
      lastVibrationRef.current = now;
      Vibration.vibrate(180);
    }
  }, [
    detections,
    started,
    detectionPaused,
    cameraSwitching,
    voiceEnabled,
    soundEnabled,
    autoSaveEnabled,
    selectedTarget,
  ]);


  useEffect(() => {
    if (
      !started ||
      detectionPaused ||
      cameraSwitching ||
      !autoCaptureEnabled ||
      selectedTarget === 'None' ||
      detections.length === 0
    ) {
      return;
    }

    const target = detections.find(item => getLabel(item.classId) === selectedTarget);

    if (!target || target.confidence < 30) {
      return;
    }

    const now = Date.now();
    const canCapture =
      lastAutoCaptureRef.current.label !== selectedTarget ||
      now - lastAutoCaptureRef.current.time > AUTO_CAPTURE_GAP_MS;

    if (!canCapture) {
      return;
    }

    lastAutoCaptureRef.current = {label: selectedTarget, time: now};

    setTimeout(() => {
      captureScreenshot();
    }, 300);
  }, [
    detections,
    started,
    detectionPaused,
    cameraSwitching,
    autoCaptureEnabled,
    selectedTarget,
  ]);

  useEffect(() => {
    if (!started || detectionPaused || detections.length === 0) {
      return;
    }

    setSession(prev => {
      const next = {
        ...prev,
        totalDetections: prev.totalDetections + detections.length,
        objectCounts: {...prev.objectCounts},
      };

      detections.forEach(item => {
        const name = getLabel(item.classId);
        next.objectCounts[name] = (next.objectCounts[name] || 0) + 1;

        if (item.confidence > next.highestConfidence) {
          next.highestConfidence = item.confidence;
          next.highestObject = name;
        }
      });

      return next;
    });
  }, [detections, started, detectionPaused]);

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

  async function loadSettings() {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_KEY);
      if (!stored) {
        return;
      }

      const settings = JSON.parse(stored);

      setVoiceEnabled(settings.voiceEnabled ?? true);
      setSoundEnabled(settings.soundEnabled ?? true);
      setAutoSaveEnabled(settings.autoSaveEnabled ?? true);
      setAutoCaptureEnabled(settings.autoCaptureEnabled ?? true);
      setFullScreenMode(settings.fullScreenMode ?? false);
      setDefaultCamera(settings.defaultCamera ?? 'back');
      setConfidenceLimit(settings.confidenceLimit ?? 0.6);
      setFpsMode(settings.fpsMode ?? 'Balanced');
      setSelectedFilter(settings.selectedFilter ?? 'All');
      setSelectedTarget(settings.selectedTarget ?? 'None');
    } catch (error) {
      console.log('Settings load error:', error);
    }
  }

  async function saveSettings() {
    try {
      const settings = {
        voiceEnabled,
        soundEnabled,
        autoSaveEnabled,
        autoCaptureEnabled,
        fullScreenMode,
        defaultCamera,
        confidenceLimit,
        fpsMode,
        selectedFilter,
        selectedTarget,
      };

      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.log('Settings save error:', error);
    }
  }

  async function clearHistory() {
    setHistory([]);
    await AsyncStorage.removeItem(HISTORY_KEY);
  }

  async function handleStart() {
    const granted = await requestPermission();

    if (granted) {
      setCameraPosition(defaultCamera);
      setSession(createEmptySession());
      setLastSummary(null);
      setStarted(true);
    }
  }

  function toggleCamera() {
    Tts.stop();
    setCameraSwitching(true);
    setDetections([]);
    setTorchOn(false);
    setCameraPosition(prev => (prev === 'back' ? 'front' : 'back'));
    setTimeout(() => setCameraSwitching(false), 900);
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
    setConfidenceLimit(prev =>
      Number(Math.min(0.95, Math.max(0.1, prev + delta)).toFixed(2)),
    );
  }

  function cycleFilter() {
    const index = CATEGORY_FILTERS.findIndex(
      item => item.label === selectedFilter,
    );
    setSelectedFilter(CATEGORY_FILTERS[(index + 1) % CATEGORY_FILTERS.length].label);
    setDetections([]);
  }

  function cycleTarget() {
    const index = TARGET_OBJECTS.findIndex(item => item.label === selectedTarget);
    setSelectedTarget(TARGET_OBJECTS[(index + 1) % TARGET_OBJECTS.length].label);
    setDetections([]);
  }

  function getHighestDetection() {
    return detections.length > 0 ? detections[0] : null;
  }

  async function captureScreenshot() {
    try {
      if (!viewShotRef.current) {
        return '';
      }

      const uri = await viewShotRef.current.capture();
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
      setSession(prev => ({...prev, screenshots: prev.screenshots + 1}));

      if (voiceEnabled) {
        Tts.stop();
        Tts.speak('Screenshot captured');
      }

      return uri;
    } catch (error) {
      console.log('Screenshot error:', error);
      return '';
    }
  }


  async function exportCsvReport() {
    try {
      const safe = value => `"${String(value ?? '').replace(/"/g, '""')}"`;

      const rows = [
        ['Date Time', 'Object Name', 'Confidence', 'Object Count', 'Image Path'],
        ...history.map(item => [
          item.dateTime,
          item.objectName,
          `${item.confidence}%`,
          item.objectCount,
          item.imageUri || '',
        ]),
      ];

      const csv = rows.map(row => row.map(safe).join(',')).join('\n');
      const folder = `${RNFS.DocumentDirectoryPath}/SmartVisionReports`;
      await RNFS.mkdir(folder);

      const path = `${folder}/SmartVision_Report_${Date.now()}.csv`;
      await RNFS.writeFile(path, csv, 'utf8');

      Alert.alert(
        'CSV Report Saved',
        `Offline report saved successfully.\n\nPath:\n${path}`,
      );

      if (voiceEnabled) {
        Tts.stop();
        Tts.speak('CSV report saved');
      }

      return path;
    } catch (error) {
      console.log('CSV export error:', error);
      Alert.alert('CSV Export Error', String(error?.message || error));
      return '';
    }
  }

  function stopDetectionAndShowSummary() {
    Tts.stop();

    const finalSummary = {...session, stoppedAt: Date.now()};

    setLastSummary(finalSummary);
    setShowSummary(true);
    setDetections([]);
    setTorchOn(false);
    setStarted(false);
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
          const unionArea = a.w * a.h + b.w * b.h - intersectionArea;

          if (unionArea <= 0) {
            return 0;
          }

          return intersectionArea / unionArea;
        }

        const tflite = boxedModel.unbox();

        const resized = resize(frame, {
          scale: {width: MODEL_SIZE, height: MODEL_SIZE},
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

          if (targetClassId !== -1 && bestClass !== targetClassId) {
            continue;
          }

          if (
            targetClassId === -1 &&
            allowedClassIds.length > 0 &&
            !allowedClassIds.includes(bestClass)
          ) {
            continue;
          }

          const requiredConfidence =
            bestClass === BOTTLE_CLASS_ID
              ? Math.min(confidenceLimit, BOTTLE_CONFIDENCE_LIMIT)
              : confidenceLimit;

          if (bestScore >= requiredConfidence && bestClass >= 0) {
            const cx = normalizeBoxValue(getOutputValue(output, boxCount, i, 0));
            const cy = normalizeBoxValue(getOutputValue(output, boxCount, i, 1));
            const bw = normalizeBoxValue(getOutputValue(output, boxCount, i, 2));
            const bh = normalizeBoxValue(getOutputValue(output, boxCount, i, 3));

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
      allowedClassIds,
      targetClassId,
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
        <Text style={styles.splashTitle}>SmartVision AI</Text>
        <Text style={styles.splashSubtitle}>
          Offline YOLOv8 Edge AI Mobile App
        </Text>
        <ActivityIndicator size="large" color="#22c55e" style={{marginTop: 24}} />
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

          <Text style={styles.heroTitle}>SmartVision AI Mobile</Text>

          <Text style={styles.heroText}>
            Offline real-time object detection with YOLOv8 TFLite, live
            bounding boxes, category filters, target search mode, voice alert,
            vibration alert, screenshot capture, local history, settings page
            and session summary.
          </Text>

          <View style={styles.featureWrap}>
            {[
              'Offline AI',
              'COCO 80',
              'Voice Alert',
              'Target Mode',
              'History',
              'Summary',
            ].map(x => (
              <Text key={x} style={styles.feature}>
                {x}
              </Text>
            ))}
          </View>

          <View style={styles.statsRow}>
            <SmallStat title="Mode" value={fpsMode} />
            <SmallStat title="Filter" value={selectedFilter} />
            <SmallStat title="Target" value={selectedTarget} />
          </View>

          <Pressable style={styles.greenButton} onPress={handleStart}>
            <Text style={styles.greenText}>Enter App</Text>
          </Pressable>

          <View style={styles.actionRow}>
            <Pressable style={styles.graySmall} onPress={() => setShowInfo(true)}>
              <Text style={styles.whiteBold}>Model Info</Text>
            </Pressable>

            <Pressable
              style={styles.graySmall}
              onPress={() => setShowSettings(true)}>
              <Text style={styles.whiteBold}>Settings</Text>
            </Pressable>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.graySmall} onPress={() => setShowAnalytics(true)}>
              <Text style={styles.whiteBold}>Analytics</Text>
            </Pressable>

            <Pressable style={styles.graySmall} onPress={exportCsvReport}>
              <Text style={styles.whiteBold}>CSV Report</Text>
            </Pressable>
          </View>

          <Text style={styles.note}>
            Works offline • No internet required for detection
          </Text>
        </View>

        <ModelInfoModal
          visible={showInfo}
          onClose={() => setShowInfo(false)}
          fpsMode={fpsMode}
          detectionFps={detectionFps}
          confidenceLimit={confidenceLimit}
          selectedFilter={selectedFilter}
          selectedTarget={selectedTarget}
          debugInfo={debugInfo}
        />

        <SettingsModal
          visible={showSettings}
          onClose={() => setShowSettings(false)}
          voiceEnabled={voiceEnabled}
          setVoiceEnabled={setVoiceEnabled}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          autoSaveEnabled={autoSaveEnabled}
          setAutoSaveEnabled={setAutoSaveEnabled}
          autoCaptureEnabled={autoCaptureEnabled}
          setAutoCaptureEnabled={setAutoCaptureEnabled}
          fullScreenMode={fullScreenMode}
          setFullScreenMode={setFullScreenMode}
          defaultCamera={defaultCamera}
          setDefaultCamera={setDefaultCamera}
          selectedFilter={selectedFilter}
          cycleFilter={cycleFilter}
          selectedTarget={selectedTarget}
          cycleTarget={cycleTarget}
          fpsMode={fpsMode}
          cycleFpsMode={cycleFpsMode}
          confidenceLimit={confidenceLimit}
          changeConfidence={changeConfidence}
          clearHistory={clearHistory}
          exportCsvReport={exportCsvReport}
        />
      </SafeAreaView>
    );
  }

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.centerTitle}>Camera Permission Required</Text>
        <Text style={styles.centerText}>
          SmartVision AI needs camera access to detect objects in real time.
          All detection processing happens offline on your mobile.
        </Text>

        <Pressable style={styles.greenButton} onPress={handleStart}>
          <Text style={styles.greenText}>Allow Camera</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (device == null) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <Text style={styles.centerTitle}>No Camera Found</Text>
        <Text style={styles.centerText}>Camera is not available.</Text>

        <Pressable style={styles.greenButton} onPress={toggleCamera}>
          <Text style={styles.greenText}>Try Other Camera</Text>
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
        options={{format: 'jpg', quality: 0.92}}>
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
              style={[styles.boundingBox, {left, top, width, height}]}>
              <Text style={styles.boundingText}>
                {getLabel(item.classId)} {item.confidence}%
              </Text>
            </View>
          );
        })}

        <SafeAreaView style={styles.topBar}>
          <View style={{flex: 1}}>
            <Text style={styles.appTitle}>SmartVision AI</Text>

            <Text style={styles.appSubtitle}>
              {cameraSwitching
                ? 'Switching camera...'
                : detectionPaused
                  ? 'Detection paused'
                  : detections.length > 0
                    ? `${detections.length} detected | Top: ${highestLabel} ${highestConfidence}%`
                    : selectedTarget !== 'None'
                      ? `Searching for ${selectedTarget}...`
                      : `Scanning | Max: ${debugInfo.maxScore}% ${debugLabel}`}
            </Text>

            <Text style={styles.dateText}>{currentDateTime}</Text>
          </View>

          <View style={styles.topActions}>
            <Pressable style={styles.roundButton} onPress={() => setShowInfo(true)}>
              <Text style={styles.roundText}>i</Text>
            </Pressable>

            <Pressable
              style={styles.roundButton}
              onPress={() => setShowSettings(true)}>
              <Text style={styles.roundText}>⚙</Text>
            </Pressable>

            <View style={detectionPaused ? styles.pauseBadge : styles.liveBadge}>
              <Text style={styles.liveText}>
                {detectionPaused ? 'PAUSE' : 'LIVE'}
              </Text>
            </View>
          </View>
        </SafeAreaView>

        <View style={styles.sideActions}>
          <Pressable style={styles.floatBtn} onPress={toggleCamera}>
            <Text style={styles.floatText}>↺</Text>
          </Pressable>

          <Pressable
            style={[styles.floatBtn, torchOn && styles.floatActive]}
            onPress={() => {
              if (cameraPosition === 'back' && device?.hasTorch) {
                setTorchOn(v => !v);
              }
            }}>
            <Text style={styles.floatText}>⚡</Text>
          </Pressable>

          <Pressable
            style={[styles.floatBtn, voiceEnabled && styles.floatActive]}
            onPress={() => {
              Tts.stop();
              setVoiceEnabled(v => !v);
            }}>
            <Text style={styles.floatText}>🔊</Text>
          </Pressable>

          <Pressable
            style={[styles.floatBtn, detectionPaused && styles.floatWarn]}
            onPress={() => setDetectionPaused(v => !v)}>
            <Text style={styles.floatText}>{detectionPaused ? '▶' : 'Ⅱ'}</Text>
          </Pressable>

          <Pressable
            style={[styles.floatBtn, fullScreenMode && styles.floatActive]}
            onPress={() => setFullScreenMode(v => !v)}>
            <Text style={styles.floatText}>⛶</Text>
          </Pressable>
        </View>

        {!fullScreenMode && <View style={styles.bottomPanel}>
          <View style={styles.statsRow}>
            <SmallStat title="Count" value={detections.length} />
            <SmallStat title="Top Object" value={highestLabel} />
            <SmallStat title="Conf." value={`${highestConfidence}%`} />
          </View>

          {selectedTarget !== 'None' && (
            <View
              style={[
                styles.targetBanner,
                highestLabel === selectedTarget && styles.targetFound,
              ]}>
              <Text style={styles.targetText}>
                {highestLabel === selectedTarget
                  ? `Target found: ${selectedTarget}`
                  : `Searching target: ${selectedTarget}`}
              </Text>
            </View>
          )}

          <Text style={styles.statusLine} numberOfLines={1}>
            {debugInfo.status} | Max: {debugInfo.maxScore}% {debugLabel} | FPS:{' '}
            {fpsMode} | Filter: {selectedFilter} | Target: {selectedTarget}
          </Text>

          {detections.length === 0 ? (
            <View style={styles.emptySmall}>
              <Text style={styles.emptyTitle}>No object detected</Text>
              <Text style={styles.emptyText}>
                Camera view is visible. Open controls for settings.
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.resultList}>
              {detections.map((item, index) => (
                <View key={index} style={styles.resultCard}>
                  <Text style={styles.resultTitle}>{getLabel(item.classId)}</Text>
                  <Text style={styles.resultSub}>
                    {item.confidence}% | {currentDateTime}
                  </Text>
                </View>
              ))}
            </ScrollView>
          )}

          <View style={styles.bottomActions}>
            <Pressable
              style={styles.mainAction}
              onPress={() => setShowControls(true)}>
              <Text style={styles.whiteBold}>Controls</Text>
            </Pressable>

            <Pressable style={styles.grayAction} onPress={captureScreenshot}>
              <Text style={styles.whiteBold}>Capture</Text>
            </Pressable>

            <Pressable
              style={styles.grayAction}
              onPress={() => setShowHistory(true)}>
              <Text style={styles.whiteBold}>History</Text>
            </Pressable>

            <Pressable style={styles.grayAction} onPress={() => setShowAnalytics(true)}>
              <Text style={styles.whiteBold}>Stats</Text>
            </Pressable>

            <Pressable style={styles.stopAction} onPress={stopDetectionAndShowSummary}>
              <Text style={styles.whiteBold}>Stop</Text>
            </Pressable>
          </View>
        </View>}
      </ViewShot>

      <ModelInfoModal
        visible={showInfo}
        onClose={() => setShowInfo(false)}
        fpsMode={fpsMode}
        detectionFps={detectionFps}
        confidenceLimit={confidenceLimit}
        selectedFilter={selectedFilter}
        selectedTarget={selectedTarget}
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
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        detectionPaused={detectionPaused}
        setDetectionPaused={setDetectionPaused}
        fpsMode={fpsMode}
        cycleFpsMode={cycleFpsMode}
        selectedFilter={selectedFilter}
        cycleFilter={cycleFilter}
        selectedTarget={selectedTarget}
        cycleTarget={cycleTarget}
        confidenceLimit={confidenceLimit}
        changeConfidence={changeConfidence}
        captureScreenshot={captureScreenshot}
        openHistory={() => {
          setShowControls(false);
          setShowHistory(true);
        }}
        openSettings={() => {
          setShowControls(false);
          setShowSettings(true);
        }}
      />

      <SettingsModal
        visible={showSettings}
        onClose={() => setShowSettings(false)}
        voiceEnabled={voiceEnabled}
        setVoiceEnabled={setVoiceEnabled}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        autoSaveEnabled={autoSaveEnabled}
        setAutoSaveEnabled={setAutoSaveEnabled}
        autoCaptureEnabled={autoCaptureEnabled}
        setAutoCaptureEnabled={setAutoCaptureEnabled}
        fullScreenMode={fullScreenMode}
        setFullScreenMode={setFullScreenMode}
        defaultCamera={defaultCamera}
        setDefaultCamera={setDefaultCamera}
        selectedFilter={selectedFilter}
        cycleFilter={cycleFilter}
        selectedTarget={selectedTarget}
        cycleTarget={cycleTarget}
        fpsMode={fpsMode}
        cycleFpsMode={cycleFpsMode}
        confidenceLimit={confidenceLimit}
        changeConfidence={changeConfidence}
        clearHistory={clearHistory}
        exportCsvReport={exportCsvReport}
      />

      <AnalyticsModal
        visible={showAnalytics}
        onClose={() => setShowAnalytics(false)}
        history={history}
        session={session}
      />

      <SessionSummaryModal
        visible={showSummary}
        onClose={() => setShowSummary(false)}
        summary={lastSummary}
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
    textAlign: 'center',
  },
  landing: {
    flex: 1,
    backgroundColor: '#050816',
    justifyContent: 'center',
    padding: 20,
  },
  heroCard: {
    backgroundColor: '#101828',
    borderRadius: 30,
    padding: 22,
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
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 18,
  },
  featureWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 16,
  },
  feature: {
    backgroundColor: '#172554',
    color: '#bfdbfe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    fontWeight: '800',
    fontSize: 12,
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
  roundText: {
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
  sideActions: {
    position: 'absolute',
    right: 12,
    top: 142,
    gap: 10,
  },
  floatBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15,23,42,0.86)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatActive: {
    backgroundColor: '#2563eb',
    borderColor: '#60a5fa',
  },
  floatWarn: {
    backgroundColor: '#f59e0b',
    borderColor: '#fde68a',
  },
  floatText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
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
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(2,6,23,0.78)',
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(71,85,105,0.75)',
  },
  statValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  statTitle: {
    color: '#cbd5e1',
    fontSize: 10,
    marginTop: 2,
  },
  targetBanner: {
    backgroundColor: 'rgba(37,99,235,0.22)',
    borderWidth: 1,
    borderColor: '#60a5fa',
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  targetFound: {
    backgroundColor: 'rgba(34,197,94,0.22)',
    borderColor: '#22c55e',
  },
  targetText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 12,
  },
  statusLine: {
    color: '#e2e8f0',
    fontSize: 11,
    marginTop: 7,
    marginBottom: 7,
  },
  emptySmall: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 10,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  emptyText: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 3,
  },
  resultList: {
    maxHeight: 90,
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 7,
  },
  resultTitle: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  resultSub: {
    color: '#4b5563',
    fontSize: 11,
    marginTop: 2,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 9,
  },
  mainAction: {
    flex: 1.2,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  grayAction: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
  },
  stopAction: {
    flex: 0.75,
    backgroundColor: '#ef4444',
    paddingVertical: 10,
    borderRadius: 13,
    alignItems: 'center',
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
  largeModalBox: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
    maxHeight: '86%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  modalSub: {
    color: '#94a3b8',
    fontSize: 13,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#ffffff',
    fontWeight: '900',
  },
  modalScroll: {
    marginTop: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    paddingVertical: 10,
    gap: 10,
  },
  infoKey: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '800',
  },
  infoValue: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    flex: 1,
    textAlign: 'right',
  },
  controlGrid: {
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
  controlActive: {
    backgroundColor: '#2563eb',
    borderColor: '#60a5fa',
  },
  disabled: {
    opacity: 0.45,
  },
  controlLabel: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '900',
  },
  controlValue: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 4,
  },
  confBox: {
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  confTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    marginBottom: 10,
  },
  confRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adjustBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adjustText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
  },
  confBar: {
    flex: 1,
    height: 12,
    backgroundColor: '#1e293b',
    borderRadius: 999,
    overflow: 'hidden',
  },
  confFill: {
    height: 12,
    backgroundColor: '#22c55e',
    borderRadius: 999,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  greenButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  greenSmall: {
    flex: 1,
    backgroundColor: '#22c55e',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
  },
  greenText: {
    color: '#052e16',
    fontWeight: '900',
    fontSize: 15,
  },
  graySmall: {
    flex: 1,
    backgroundColor: '#334155',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
  },
  redButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  grayFullButton: {
    backgroundColor: '#334155',
    paddingVertical: 13,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  whiteBold: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 13,
  },
  emptyBox: {
    backgroundColor: '#111827',
    borderRadius: 15,
    padding: 18,
  },
  historyItem: {
    backgroundColor: '#111827',
    borderRadius: 15,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#263148',
  },
  historyImage: {
    width: '100%',
    height: 150,
    borderRadius: 14,
    marginBottom: 10,
    backgroundColor: '#020617',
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
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#263148',
  },
  settingText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
  settingBlock: {
    marginBottom: 12,
  },
  settingLabel: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  settingButton: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  settingButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
  aboutBox: {
    backgroundColor: '#111827',
    borderRadius: 15,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#263148',
  },
  aboutTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
  aboutText: {
    color: '#cbd5e1',
    fontSize: 13,
    marginTop: 5,
    lineHeight: 19,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 16,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#263148',
  },
  summaryName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  summaryCount: {
    color: '#22c55e',
    fontSize: 14,
    fontWeight: '900',
  },
});