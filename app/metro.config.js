const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// react-native-worklets (usado por react-native-reanimated) necesita
// inlineRequires para inicializarse bien; Expo lo deja apagado por default,
// lo que rompe Worklets con "installTurboModule called with 1 arguments
// (expected argument count: 0)" al abrir la app.
// https://github.com/software-mansion/react-native-reanimated/issues/9445
config.transformer.getTransformOptions = async () => ({
  transform: {
    inlineRequires: true,
  },
});

module.exports = config;
