export const APP_ID = 'shuttle-routine';
export const STORAGE_KEY = 'shuttle-routine:v1';
export const SCHEMA_VERSION = 2;
export function isoDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('日期格式不正确');
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(y,m-1,d,12);
  if (y<2000 || y>2200 || isoDate(date)!==value) throw new Error('日期无效');
  return date;
}
export function addDays(value, amount) { const d=parseDate(value); d.setDate(d.getDate()+amount); return isoDate(d); }
export function mondayOf(value) { const d=parseDate(value); return addDays(value,-((d.getDay()+6)%7)); }
export function dayDistance(start,end) {
  const utc = v => { const d=parseDate(v); return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()); };
  return Math.round((utc(end)-utc(start))/86400000);
}
export function weekOf(start,date) { return Math.floor(dayDistance(start,date)/7)+1; }
export function dayKind(date) {
  return ['badminton','strength','rest','badminton','function','badminton','rest'][parseDate(date).getDay()];
}
export function mealKind(date) {
  return ['sunday','monday','rest','evening','thursday','evening','rest'][parseDate(date).getDay()];
}
export function initialState(today=isoDate()) { return {startDate:mondayOf(today),days:{}}; }
export function emptyDay() { return {completed:false,exercises:{},meals:{},bodyWeight:'',sleep:'',knee:'',notes:'',sessionStatus:'',effort:''}; }
function plain(value) { return value && typeof value==='object' && !Array.isArray(value) && Object.getPrototypeOf(value)===Object.prototype; }
function ensure(condition,message) { if (!condition) throw new Error(message); }
function numeric(value,max,label) {
  ensure(typeof value==='string' && value.length<=16 && (value==='' || /^\d+(?:\.\d{0,3})?$/.test(value)),`${label}格式不正确`);
  ensure(value==='' || (Number.isFinite(Number(value)) && Number(value)>=0 && Number(value)<=max),`${label}超出范围`);
  return value;
}
export function validateState(input) {
  ensure(plain(input),'备份内容不是有效的记录');
  parseDate(input.startDate);
  ensure(mondayOf(input.startDate)===input.startDate,'计划起始日必须是周一');
  ensure(plain(input.days) && Object.keys(input.days).length<=6000,'日期记录无效或过多');
  const days={};
  for (const [date,day] of Object.entries(input.days)) {
    parseDate(date);
    ensure(plain(day) && typeof day.completed==='boolean','每日记录不完整');
    ensure(plain(day.exercises) && Object.keys(day.exercises).length<=100,'动作记录无效');
    ensure(plain(day.meals) && Object.keys(day.meals).length<=20,'餐食记录无效');
    const exercises={}; const meals={};
    for (const [id,record] of Object.entries(day.exercises)) {
      ensure(/^(?:mon-a|mon-b|thu|court)-\d{1,2}$/.test(id),'备份中有无法识别的动作');
      ensure(plain(record) && typeof record.done==='boolean' && Array.isArray(record.sets) && record.sets.length<=8,'动作数据不完整');
      exercises[id]={done:record.done,sets:record.sets.map(s=>{
        ensure(plain(s),'训练组数据无效');
        return {weight:numeric(s.weight,1500,'重量'),reps:numeric(s.reps,9999,'次数或秒数')};
      })};
    }
    for (const [id,done] of Object.entries(day.meals)) {
      ensure(/^meal-\d{1,2}$/.test(id) && typeof done==='boolean','餐食打卡无效'); meals[id]=done;
    }
    ensure(typeof day.notes==='string' && day.notes.length<=2000,'备注超过2000字或格式不正确');
    ensure(['','none','yes'].includes(day.knee),'膝盖感受记录无效');
    const sessionStatus=day.sessionStatus??(day.completed?'complete':'');
    const effort=day.effort??'';
    ensure(['','complete','partial','skipped'].includes(sessionStatus),'完成情况记录无效');
    ensure(['','easy','right','hard'].includes(effort),'训练感受记录无效');
    ensure(day.completed===(sessionStatus==='complete'),'完成标记与反馈不一致');
    days[date]={completed:day.completed,exercises,meals,bodyWeight:numeric(day.bodyWeight,500,'体重'),sleep:numeric(day.sleep,24,'睡眠'),knee:day.knee,notes:day.notes,sessionStatus,effort};
  }
  return {startDate:input.startDate,days};
}
export function makeBackup(state,markdown,now=new Date()) {
  return {app:APP_ID,schemaVersion:SCHEMA_VERSION,exportedAt:now.toISOString(),planId:'badminton-8weeks-v1',planMarkdown:markdown,data:validateState(state)};
}
export function readBackup(text) {
  ensure(typeof text==='string' && text.length<=5*1024*1024,'备份文件超过5 MB');
  let backup; try { backup=JSON.parse(text.replace(/^\uFEFF/,'')); } catch { throw new Error('这不是有效的 JSON 备份文件'); }
  ensure(plain(backup) && backup.app===APP_ID,'请选择由「羽程」导出的备份');
  ensure([1,SCHEMA_VERSION].includes(backup.schemaVersion),'备份版本不受支持，请保留原文件');
  ensure(backup.planId==='badminton-8weeks-v1','备份来自不同训练计划');
  return validateState(backup.data);
}
export function mergeStates(current,incoming,mode='merge') {
  if (mode==='replace') return validateState(incoming);
  return validateState({startDate:current.startDate,days:{...current.days,...incoming.days}});
}
export function csvCell(value) {
  let s=String(value??'');
  if (/^[\s]*[=+@-]/.test(s)) s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
}
export function recordsCSV(state,names={}) {
  const rows=[['日期','类型','动作','组','重量(kg)','实际次数/秒/步','动作完成','当天完成','晨起体重(kg)','睡眠(小时)','膝盖不适','备注','完成情况','训练感受']];
  for (const [date,day] of Object.entries(state.days).sort(([a],[b])=>a.localeCompare(b))) {
    const common=[day.completed?'是':'否',day.bodyWeight,day.sleep,day.knee==='yes'?'有':day.knee==='none'?'无':'',day.notes,({complete:'完成',partial:'部分完成',skipped:'未练'})[day.sessionStatus]||'',({easy:'轻松',right:'刚好',hard:'偏累'})[day.effort]||''];
    rows.push([date,dayKind(date),'每日概况','','','','',...common]);
    for (const [id,ex] of Object.entries(day.exercises)) {
      const sets=ex.sets.length?ex.sets:[{weight:'',reps:''}];
      sets.forEach((set,i)=>rows.push([date,dayKind(date),names[id]||id,ex.sets.length?i+1:'',set.weight,set.reps,ex.done?'是':'否',...common]));
    }
  }
  return '\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
}
