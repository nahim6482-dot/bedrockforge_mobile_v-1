import JSZip from 'jszip';
import packIconUrl from '../assets/pack_icon.png?url';
import { compileProject, makeManifests } from './compiler';
import type { EntityProject } from './model';

async function addPackIcon(folder: JSZip): Promise<void> {
  const response = await fetch(packIconUrl);
  if (!response.ok) throw new Error(`Could not load pack icon (${response.status}).`);
  folder.file('pack_icon.png', new Uint8Array(await response.arrayBuffer()));
}

export async function exportAddon(project: EntityProject): Promise<Blob> {
  const result = compileProject(project);
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  const manifests = makeManifests(project);
  const zip = new JSZip();
  const bp = zip.folder('behavior_pack')!;
  const rp = zip.folder('resource_pack')!;
  bp.file('manifest.json', JSON.stringify(manifests.behavior, null, 2));
  rp.file('manifest.json', JSON.stringify(manifests.resource, null, 2));
  await Promise.all([addPackIcon(bp), addPackIcon(rp)]);
  for (const [path, data] of Object.entries(result.files)) {
    const [root, ...rest] = path.split('/');
    const folder = root === 'behavior' ? bp : rp;
    folder.file(rest.join('/'), typeof data === 'string' ? data : JSON.stringify(data, null, 2));
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

export async function exportMcpack(project: EntityProject, kind: 'behavior' | 'resource'): Promise<Blob> {
  const result = compileProject(project);
  if (result.errors.length) throw new Error(result.errors.join('\n'));
  const manifests = makeManifests(project);
  const zip = new JSZip();
  // A .mcpack archive has the pack contents at its root (unlike .mcaddon).
  const root = zip;
  if (kind === 'behavior') {
    // A standalone behavior .mcpack cannot safely depend on a separately
    // exported resource pack because that pack receives a different UUID.
    manifests.behavior.dependencies = manifests.behavior.dependencies.filter((dependency: any) => 'module_name' in dependency);
  }
  root.file('manifest.json', JSON.stringify(manifests[kind], null, 2));
  await addPackIcon(root);
  for (const [path, data] of Object.entries(result.files)) {
    if (path.startsWith(kind === 'behavior' ? 'behavior/' : 'resource/')) {
      root.file(path.split('/').slice(1).join('/'), typeof data === 'string' ? data : JSON.stringify(data, null, 2));
    }
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
