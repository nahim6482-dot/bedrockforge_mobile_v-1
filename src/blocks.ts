import * as Blockly from 'blockly';
import { javascriptGenerator } from 'blockly/javascript';

Blockly.common.defineBlocksWithJsonArray([
 {type:'bf_on_spawn',message0:'when entity spawns',nextStatement:null,colour:25},
 {type:'bf_impulse',message0:'apply impulse %1 strength %2',args0:[{type:'field_dropdown',name:'DIR',options:[['forward','forward'],['up','up'],['away','away']]},{type:'field_number',name:'POWER',value:0.15,min:0,max:2,precision:0.05}],previousStatement:null,nextStatement:null,colour:210},
 {type:'bf_nearby',message0:'if block below has tag %1',args0:[{type:'field_input',name:'TAG',text:'minecraft:dirt'}],previousStatement:null,nextStatement:null,colour:120},
 {type:'bf_set_state',message0:'set state %1 to %2',args0:[{type:'field_input',name:'KEY',text:'mood'},{type:'field_number',name:'VALUE',value:1}],previousStatement:null,nextStatement:null,colour:285}
]);
javascriptGenerator.forBlock['bf_on_spawn']=()=> '// on spawn\n';
javascriptGenerator.forBlock['bf_impulse']=(block)=>`// impulse ${block.getFieldValue('DIR')} ${block.getFieldValue('POWER')}\n`;
javascriptGenerator.forBlock['bf_nearby']=(block)=>`// nearby tag ${JSON.stringify(block.getFieldValue('TAG'))}\n`;
javascriptGenerator.forBlock['bf_set_state']=(block)=>`// set ${block.getFieldValue('KEY')} = ${block.getFieldValue('VALUE')}\n`;
export const toolbox={
 kind:'categoryToolbox',
 contents:[
  {kind:'category',name:'Events',colour:'#C77D38',contents:[{kind:'block',type:'bf_on_spawn'}]},
  {kind:'category',name:'Movement',colour:'#4E91B8',contents:[{kind:'block',type:'bf_impulse'}]},
  {kind:'category',name:'World',colour:'#6D9A73',contents:[{kind:'block',type:'bf_nearby'}]},
  {kind:'category',name:'State',colour:'#9477B5',contents:[{kind:'block',type:'bf_set_state'}]}
 ]
} as Blockly.utils.toolbox.ToolboxDefinition;
