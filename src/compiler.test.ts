import { describe,it,expect } from 'vitest';
import { compileProject } from './compiler';
import { defaultProject } from './model';
describe('BedrockForge compiler guardrails',()=>{
 it('emits the expected entity and script files',()=>{const r=compileProject(defaultProject());expect(r.errors).toHaveLength(0);expect(r.files['behavior/entities/entity.json']).toBeTruthy();expect(r.files['behavior/scripts/main.js']).toContain('@minecraft/server');});
 it('rejects invalid identifiers',()=>{const p=defaultProject();p.identifier='Bad Name';expect(compileProject(p).errors.length).toBeGreaterThan(0);});
 it('enforces the 32-property limit',()=>{const p=defaultProject();p.properties=Array.from({length:33},(_,i)=>({name:`p${i}`,type:'int' as const,default:0}));expect(compileProject(p).errors).toContain('Bedrock entity properties are limited to 32 per entity.');});
 it('warns about per-tick work',()=>{const p=defaultProject();p.rules.push({id:'tick',kind:'trigger',event:'tick'});expect(compileProject(p).warnings.some(x=>x.includes('Per-tick'))).toBe(true);});
});
