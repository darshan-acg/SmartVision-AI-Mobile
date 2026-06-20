const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  resolver: {
    assetExts: [...defaultConfig.resolver.assetExts, 'tflite'],
    blockList: [
      /android[\/\\]build[\/\\].*/,
      /android[\/\\]app[\/\\]build[\/\\].*/,
      /android[\/\\]app[\/\\]\.cxx[\/\\].*/,

      /node_modules[\/\\]react-native-worklets-core[\/\\]android[\/\\]\.cxx[\/\\].*/,
      /node_modules[\/\\]react-native-fast-tflite[\/\\]android[\/\\]\.cxx[\/\\].*/,
      /node_modules[\/\\]react-native-vision-camera[\/\\]android[\/\\]\.cxx[\/\\].*/,
      /node_modules[\/\\]vision-camera-resize-plugin[\/\\]android[\/\\]\.cxx[\/\\].*/,
    ],
  },
};

module.exports = mergeConfig(defaultConfig, config);