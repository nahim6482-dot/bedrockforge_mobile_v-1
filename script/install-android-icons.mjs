import { cp, mkdir, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const source = resolve('android-res');
const destination = resolve('android/app/src/main/res');
try {
  await access(resolve('android/app/src/main/AndroidManifest.xml'));
} catch {
  throw new Error('Android project not found. Run "npx cap add android" first.');
}
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true, force: true });
console.log('Installed BedrockForge launcher icons into the Android project.');
