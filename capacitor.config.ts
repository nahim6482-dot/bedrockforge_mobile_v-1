import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.bedrockforge.mobile',
  appName: 'BedrockForge Mobile',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: { Filesystem: { } }
};
export default config;
