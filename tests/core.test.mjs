import test from 'node:test';
import assert from 'node:assert/strict';
import {isoDate,parseDate,addDays,mondayOf,dayDistance,weekOf,dayKind,mealKind,initialState,emptyDay,validateState,makeBackup,readBackup,mergeStates,recordsCSV} from '../src/core.mjs';
import {PLAN} from '../src/data.mjs';
import {readFileSync} from 'node:fs';

test('日期与周数按本地日历计算，跨夏令时仍准确',()=>{
 assert.equal(mondayOf('2026-11-03'),'2026-11-02');
 assert.equal(addDays('2026-11-01',1),'2026-11-02');
 assert.equal(dayDistance('2026-10-26','2026-11-02'),7);
 assert.equal(dayDistance('2026-03-02','2026-03-09'),7);
 assert.equal(weekOf('2026-11-02','2026-11-09'),2);
 assert.equal(weekOf('2026-11-02','2026-11-01'),0);
 assert.equal(weekOf('2026-11-02','2026-12-28'),9);
 assert.throws(()=>parseDate('2026-02-30'));
 assert.throws(()=>parseDate('__proto__'));
});
test('周一至周日的训练与餐单完整对应原计划',()=>{
 const dates=Array.from({length:7},(_,i)=>addDays('2026-11-02',i));
 assert.deepEqual(dates.map(dayKind),['strength','rest','badminton','function','badminton','rest','badminton']);
 assert.deepEqual(dates.map(mealKind),['monday','rest','evening','thursday','evening','rest','sunday']);
 assert.equal(PLAN.sections.length,14);
 assert.equal(PLAN.sections.reduce((n,s)=>n+s.tables.length,0),15);
 assert.equal(PLAN.workouts.strength.flatMap(g=>g.exercises).length,11);
 assert.equal(PLAN.workouts.function.flatMap(g=>g.exercises).length,9);
 assert.equal(PLAN.workouts.badminton.flatMap(g=>g.exercises).length,5);
 const source=readFileSync(new URL('../plan.md',import.meta.url),'utf8').trim();
 assert.equal(PLAN.markdown.trim(),source);
 for(const heading of source.matchAll(/^## (.+)$/gm))assert(PLAN.sections.some(s=>s.title===heading[1]));
 for(const match of source.matchAll(/^\| (.+) \|$/gm)){
  const cells=match[1].split(' | ');assert(cells.every(c=>PLAN.sections.some(s=>s.html.includes(c.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')))),match[0]);
 }
});
function sample(){const s=initialState('2026-11-03'),d=emptyDay();Object.assign(d,{completed:true,sessionStatus:'complete',bodyWeight:'68.2',sleep:'7.5',knee:'none',notes:'动作控制良好，继续\n保持。'});d.exercises['mon-b-0']={done:true,sets:[{weight:'40',reps:'10'},{weight:'42.5',reps:'8'}]};d.meals['meal-0']=true;s.days['2026-11-02']=d;return s;}
test('备份往返完整保留重量、次数、打卡、身体状态、备注与原文',()=>{
 const state=sample(),payload=makeBackup(state,PLAN.markdown,new Date('2026-11-04T00:00:00Z'));
 assert.deepEqual(readBackup(JSON.stringify(payload)),state);
 assert.equal(payload.planMarkdown,PLAN.markdown);
 assert.equal(payload.exportedAt,'2026-11-04T00:00:00.000Z');
 assert.deepEqual(readBackup('\uFEFF'+JSON.stringify(payload)),state);
});
test('合并与替换遵循明确规则，不修改原数据',()=>{
 const current=sample(),incoming=initialState('2026-11-16');incoming.days['2026-11-03']=emptyDay();incoming.days['2026-11-02']={...emptyDay(),bodyWeight:'69'};
 const merged=mergeStates(current,incoming);
 assert.equal(merged.startDate,current.startDate);
 assert.equal(merged.days['2026-11-02'].bodyWeight,'69');assert.equal(Object.keys(merged.days).length,2);
 assert.equal(current.days['2026-11-02'].bodyWeight,'68.2');
 assert.deepEqual(mergeStates(current,incoming,'replace'),incoming);
});
test('无效、未来版本、原型污染、超限记录不允许覆盖',()=>{
 assert.throws(()=>readBackup('{broken'));
 const backup=makeBackup(sample(),PLAN.markdown);
 for(const mutate of [b=>b.schemaVersion=99,b=>b.app='other',b=>b.data.startDate='2026-11-03',b=>b.data.days['2026-02-30']=emptyDay(),b=>b.data.days['2026-11-02'].sleep='25',b=>b.data.days['2026-11-02'].exercises['__proto__x']={done:true,sets:[]},b=>b.data.days['2026-11-02'].exercises['mon-b-0'].sets[0].weight='Infinity']){
  const copy=structuredClone(backup);mutate(copy);assert.throws(()=>readBackup(JSON.stringify(copy)));
 }
 const malicious=JSON.parse(JSON.stringify(backup).replace('"days":{','"days":{"__proto__":{},'));
 assert.throws(()=>readBackup(JSON.stringify(malicious)));
 assert.throws(()=>readBackup(' '.repeat(5*1024*1024+1)));
 assert.equal({}.polluted,undefined);
});
test('CSV保留所有每日与组记录，正确转义并阻止公式执行',()=>{
 const state=sample();state.days['2026-11-02'].notes='=HYPERLINK("evil")';
 const csv=recordsCSV(state,{'mon-b-0':'腿举'});
 assert(csv.startsWith('\uFEFF'));assert(csv.includes('"42.5","8"'));assert(csv.includes('"腿举"'));assert(csv.includes('"\'=HYPERLINK(""evil"")"'));
 assert.equal(csv.split('\r\n').length,4);
});

test('新反馈可随备份恢复，旧版备份可兼容导入',()=>{
 const state=sample();const day=state.days['2026-11-02'];day.sessionStatus='partial';day.completed=false;day.effort='hard';day.knee='yes';
 const saved=makeBackup(state,PLAN.markdown);assert.equal(saved.schemaVersion,2);assert.deepEqual(readBackup(JSON.stringify(saved)),state);
 assert(recordsCSV(state).includes('"部分完成","偏累"'));
 const old=makeBackup(sample(),PLAN.markdown);old.schemaVersion=1;delete old.data.days['2026-11-02'].sessionStatus;delete old.data.days['2026-11-02'].effort;
 const restored=readBackup(JSON.stringify(old));assert.equal(restored.days['2026-11-02'].sessionStatus,'complete');assert.equal(restored.days['2026-11-02'].effort,'');assert.equal(restored.days['2026-11-02'].exercises['mon-b-0'].sets[0].weight,'40');
 const invalid=structuredClone(saved);invalid.data.days['2026-11-02'].effort='unknown';assert.throws(()=>readBackup(JSON.stringify(invalid)));
});
