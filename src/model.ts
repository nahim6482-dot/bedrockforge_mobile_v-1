export type Trigger = 'spawn' | 'tick' | 'hit' | 'nearby_block';
export type Rule =
  | { id:string; kind:'trigger'; event:Trigger }
  | { id:string; kind:'move'; direction:'forward'|'up'|'away'; strength:number }
  | { id:string; kind:'surroundings'; tag:string; radius:number }
  | { id:string; kind:'property'; name:string; value:number };
export interface EntityProject {
  name:string; identifier:string; namespace:string; description:string;
  rules:Rule[]; properties:Array<{name:string;type:'int'|'float'|'bool';default:number|boolean}>;
  animation:{ bob:number; speedReactive:boolean; terrainReactive:boolean };
}
export const defaultProject = ():EntityProject => ({
  name:'New Entity', identifier:'sample_mob', namespace:'bedrockforge',
  description:'Created with BedrockForge Mobile', rules:[
    {id:crypto.randomUUID(),kind:'trigger',event:'spawn'},
    {id:crypto.randomUUID(),kind:'move',direction:'forward',strength:0.15}
  ], properties:[], animation:{bob:0.08,speedReactive:true,terrainReactive:false}
});
export const validIdentifier = (s:string) => /^[a-z0-9_]+$/.test(s);
