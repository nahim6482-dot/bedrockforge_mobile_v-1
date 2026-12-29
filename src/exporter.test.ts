import { describe, it, expect, vi, afterEach } from 'vitest';
import JSZip from 'jszip';
import { defaultProject } from './model';
import { exportAddon, exportMcpack } from './exporter';

function mockPackIconFetch() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
    new Response(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), { status: 200 })
  ));
}

describe('pack export', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('includes pack_icon.png in both behavior and resource packs of an mcaddon', async () => {
    mockPackIconFetch();
    const addonBlob = await exportAddon(defaultProject());
    const archive = await JSZip.loadAsync(await addonBlob.arrayBuffer());
    expect(archive.file('behavior_pack/pack_icon.png')).not.toBeNull();
    expect(archive.file('resource_pack/pack_icon.png')).not.toBeNull();
  });

  it('writes an individual mcpack with manifest and icon at the archive root', async () => {
    mockPackIconFetch();
    const mcpackBlob = await exportMcpack(defaultProject(), 'behavior');
    const archive = await JSZip.loadAsync(await mcpackBlob.arrayBuffer());
    expect(archive.file('manifest.json')).not.toBeNull();
    expect(archive.file('pack_icon.png')).not.toBeNull();
    expect(archive.file('behavior_pack/manifest.json')).toBeNull();
    expect(archive.file('scripts/main.js')).not.toBeNull();
    const manifest = JSON.parse(await archive.file('manifest.json')!.async('string'));
    expect(manifest.dependencies.some((dependency: { uuid?: string }) => dependency.uuid)).toBe(false);
  });
});
