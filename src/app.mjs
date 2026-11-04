import {PLAN} from './data.mjs';
import {STORAGE_KEY,isoDate,parseDate,addDays,mondayOf,weekOf,dayKind,mealKind,initialState,emptyDay,validateState,makeBackup,readBackup,mergeStates,recordsCSV} from './core.mjs';

const ICONS={
 today:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 5 2 2 5-5"/>',
 meals:'<path d="M5 3v7m3-7v7M2 3v7a3 3 0 0 0 6 0M5 13v8M17 3c-3 3-4 7-1 9h3V3h-2Zm2 9v9"/>',
 progress:'<path d="M4 3v17h17M8 15l4-5 4 3 5-8"/>',
 plan:'<path d="M12 5v16m0-16C8 2 4 3 2 4v15c4-2 7-1 10 2 3-3 6-4 10-2V4c-3-1-6-2-10 1Z"/>',
 archive:'<path d="M4 8v13h16V8M3 3h18v5H3zM9 12h6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5"/>',
 left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
 leaf:'<path d="M5 19C-2 4 12 2 21 3c0 11-4 19-14 15M3 22 16 9"/>',
 check:'<path d="m5 12 4 4L20 5"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 dumbbell:'<path d="m7 7 10 10M3 7l4-4m10 18 4-4M2 10l8-8m4 20 8-8M5 13l8-8m-2 14 8-8"/>'
};
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.check}</svg>`;
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=selector=>document.querySelector(selector);
const allExercises=Object.values(PLAN.workouts).flatMap(gs=>gs.flatMap(g=>g.exercises));
const names=Object.fromEntries(allExercises.map(ex=>[ex.id,ex.name]));
const weekdays=['周日','周一','周二','周三','周四','周五','周六'];
const tabs=[['today','今天'],['meals','饮食'],['progress','进展'],['plan','计划']];
const meta={
 strength:{label:'力量日',title:'膝关节强化＋下肢力量',short:'力量',time:'17:00–18:10',desc:'先做好膝周强化，再练下肢力量。每一组都留有余力，为周三的球场表现做好准备。',tag:'RPE 6–7',focus:'增肌 · 基础力量'},
 function:{label:'功能日',title:'稳定与控制，轻量进步',short:'功能',time:'12:00–12:50',desc:'把注意力放在单腿稳定、肌肉耐力和躯干控制，保持低疲劳，为周五留出恢复空间。',tag:'RPE 5–6',focus:'稳定 · 上肢核心'},
 badminton:{label:'羽毛球日',title:'热身到位，再上场',short:'打球',time:'2–3小时',desc:'先用10–12分钟唤醒身体，认真练好启动和急停。打球过程中记得补水、补碳水。',tag:'专项热身',focus:'步伐 · 运动补给'},
 rest:{label:'恢复日',title:'好好恢复，也是训练',short:'恢复',time:'自由安排',desc:'今天给身体留一点空间。休息、散步或拉伸，正常吃饭，让前几天的训练慢慢变成进步。',tag:'休息与轻活动',focus:'恢复 · 正常进食'}
};
let selectedDate=isoDate();
let tab=tabs.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'today';
let mealOverride=null,historyPage=0,pendingImport=null,storageOK=true,toastTimer;
let editingExercise=null;
let state=initialState(selectedDate);
try {
 const raw=localStorage.getItem(STORAGE_KEY);
 if(raw) {
  try { state=validateState(JSON.parse(raw)); }
  catch(error) { localStorage.setItem(STORAGE_KEY+':unreadable',raw); storageWarning('原有记录暂时无法读取，已保留原始副本。请通过「备份与设置」导入有效备份。'); }
 }
} catch { storageOK=false; storageWarning('当前浏览器无法保存记录。你仍可使用页面，请在离开前导出备份。'); }
function storageWarning(message) { const box=$('#storage-warning'); box.textContent=message; box.hidden=false; }
function persist(next=state) {
 state=next;
 try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); storageOK=true; }
 catch { storageOK=false;storageWarning('记录暂时只保留在本次页面中。请导出备份，避免关闭后丢失。'); }
 document.querySelectorAll('.saved').forEach(el=>el.textContent=storageOK?'已保存在此设备':'请导出备份');
 return storageOK;
}
function updateDay(fn) { const d=structuredClone(state.days[selectedDate]||emptyDay()); fn(d); persist({...state,days:{...state.days,[selectedDate]:d}}); }
function dayData(date=selectedDate) { return state.days[date]||emptyDay(); }
function groupsFor(date=selectedDate) { return PLAN.workouts[dayKind(date)]||[]; }
function exercisesFor(date=selectedDate) { return groupsFor(date).flatMap(g=>g.exercises); }
function targetSets(ex) { const w=weekOf(state.startDate,selectedDate); return w>=1&&w<=2?Math.min(ex.sets,2):ex.sets; }
function readExercise(ex,d=dayData()) { return d.exercises[ex.id]||{done:false,sets:ex.loggable?Array.from({length:targetSets(ex)},()=>({weight:'',reps:''})):[]}; }
function ensureExercise(d,ex) { if(!d.exercises[ex.id])d.exercises[ex.id]=structuredClone(readExercise(ex,d));return d.exercises[ex.id]; }
function doneCount(date=selectedDate) { return exercisesFor(date).filter(ex=>dayData(date).exercises[ex.id]?.done).length; }
function weekLabel() { const w=weekOf(state.startDate,selectedDate);return w<1?'计划尚未开始':w>8?'8周计划已结束':`第 ${String(w).padStart(2,'0')} 周 / 共 8 周`; }
function dateLabel(date) { const d=parseDate(date);return `${d.getMonth()+1}月${d.getDate()}日 · ${weekdays[d.getDay()]}`; }
function stageHTML() {
 const w=weekOf(state.startDate,selectedDate);
 if(w<1)return '<strong>开始前：</strong>目前日期早于计划起始日，可在设置中调整第一周周一。';
 if(w>8)return '<strong>8周结束：</strong>回顾力量与恢复情况。若要开始新周期，请先备份，再调整起始日。';
 if(w<=2)return '<strong>第1–2周：</strong>动作学习与膝关节适应，每动作1–2组。羽毛球步伐先控制在约50%–70%速度。';
 if(w<=4)return '<strong>第3–4周：</strong>逐渐达到目标组数，提升动作稳定性。所有动作以无痛、可控为前提。';
 if(w<=6)return '<strong>第5–6周：</strong>恢复良好时小幅增加重量，强化单腿力量。不要同时明显增加重量、组数和球场运动量。';
 if(w===7)return '<strong>第7周：</strong>保持动作质量，适度增加重量或次数。连续两次训练轻松完成且次日无症状加重时，再小幅加重。';
 return '<strong>第8周：</strong>减少约30%训练组数，检查力量与恢复情况。下方目标量保留原计划，请用「减一组」调整实际记录。';
}
function toast(message) { clearTimeout(toastTimer);const el=$('#toast');el.textContent=message;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,3800); }
function hydrateIcons() { document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon)); }
function renderNav() { for(const cls of ['desktop-nav','mobile-nav'])$('.'+cls).innerHTML=tabs.map(([id,label])=>`<a href="#${id}" class="nav-item ${tab===id?'active':''}" ${tab===id?'aria-current="page"':''}>${icon(id)}${label}</a>`).join(''); }
function changeTab(next) { tab=next;history.replaceState(null,'','#'+next);render();window.scrollTo({top:0,behavior:'instant'}); }
function heading(title,subtitle,showDate=true) { return `<div class="page-heading"><div><h1>${title}</h1><p class="muted">${subtitle}</p></div>${showDate?dateControls():''}</div>`; }
function dateControls() {return `<div class="date-controls"><button class="icon-button" data-action="prev-day" aria-label="前一天">${icon('left')}</button><label class="calendar-picker">${icon('today')}<input id="view-date" type="date" value="${selectedDate}" min="2000-01-01" max="2200-12-31" aria-label="查看日期"></label><button class="icon-button" data-action="next-day" aria-label="后一天">${icon('right')}</button>${selectedDate!==isoDate()?'<button class="today-link" data-action="today" aria-label="回今天">今</button>':''}</div>`;}
function weekStrip() { const mon=mondayOf(selectedDate);return `<div class="week-strip" aria-label="本周日期">${Array.from({length:7},(_,i)=>{const date=addDays(mon,i),d=parseDate(date),m=meta[dayKind(date)];return `<button class="day-pill ${date===selectedDate?'selected':''} ${date===isoDate()?'is-today':''}" data-date="${date}" aria-label="${dateLabel(date)}，${m.label}${dayData(date).completed?'，已完成':''}" ${date===selectedDate?'aria-current="date"':''}><span class="weekday">${weekdays[d.getDay()]}</span><span class="day-num">${d.getDate()}</span><span class="day-type">${m.short}</span>${dayData(date).completed?'<span class="day-check" aria-hidden="true">✓</span>':''}</button>`;}).join('')}</div>`; }
function savedBadge() { return `<span class="saved">${storageOK?'已保存在此设备':'请导出备份'}</span>`; }
function nutritionStats(kind=dayKind(selectedDate)) { const row=PLAN.nutrition[kind==='badminton'?0:kind==='rest'?2:1];return `<div class="nutrition-row"><div class="nutrition-stat highlight"><strong>${e(row[1])}</strong><small>全天蛋白质</small></div><div class="nutrition-stat"><strong>${e(row[2])}</strong><small>全天碳水</small></div><div class="nutrition-stat"><strong>50–70 g</strong><small>每日脂肪</small></div></div>`; }
function sessionSummary(d=dayData()) {
 return [({complete:'已完成',partial:'部分完成',skipped:'未练'})[d.sessionStatus]||'',({easy:'轻松',right:'刚好',hard:'偏累'})[d.effort]||'',d.knee==='yes'?'膝盖有不适':d.knee==='none'?'膝盖无不适':''].filter(Boolean).join(' · ');
}
function renderToday() {
 const kind=dayKind(selectedDate),m=meta[kind],d=dayData();
 const timing=kind==='badminton'?(parseDate(selectedDate).getDay()===0?'约19:00结束':'22:00结束'):m.time;
 const title=kind==='function'?'功能性训练 · 上肢核心':kind==='badminton'?'羽毛球 · 2–3小时':kind==='rest'?'休息 / 散步 / 拉伸':'膝关节强化 · 下肢力量';
 return heading(dateLabel(selectedDate),weekLabel())+weekStrip()+`<section class="day-schedule"><div><span class="schedule-label">${kind==='rest'?'今日安排':kind==='badminton'?(parseDate(selectedDate).getDay()===0?'训练时间 · 下午':'训练时间 · 晚间'):'训练时间'}</span><strong class="schedule-time">${timing}</strong><h2>${title}</h2>${kind==='badminton'?'<p>打球前10–12分钟专项热身</p>':''}</div><div class="schedule-actions"><button class="button button-primary" data-action="feedback">${d.sessionStatus||d.effort||d.knee?'查看反馈':'练后反馈'}${icon('right')}</button><button class="button button-outline" data-action="meals">饮食计划 ${icon('right')}</button></div></section>${sessionSummary()?`<div class="feedback-receipt">${icon('check')}<span>${e(sessionSummary())}</span><button data-action="feedback">修改</button></div>`:''}<div class="daily-columns"><section class="training-column">${workoutCards()}<details class="training-guidance"><summary>本周进阶与旧伤提醒</summary><div class="rich-copy"><p>${stageHTML()}</p><p>膝侧刺痛、明显拉扯感或关节不稳时停止相应动作。运动后或第二天旧伤疼痛加重，需要减量。</p><button class="inline-link" data-section="section-4">查看完整强化与安全规则 →</button></div></details><details class="metrics-details" id="daily-metrics"><summary>体重、睡眠与备注 <span>选填</span></summary>${dailyLog()}</details></section><aside class="food-column"><section class="card daily-food"><div class="section-heading"><h2>饮食计划</h2><button class="plain-button" data-action="meals">打卡 / 详情 ${icon('right')}</button></div>${PLAN.meals[mealKind(selectedDate)].map(([time,food])=>`<div class="meal-mini"><span class="meal-time">${e(time)}</span><p>${e(food)}</p></div>`).join('')}<details class="nutrition-details"><summary>营养目标与称重</summary>${nutritionStats()}<p class="small muted">肉类按生重，米饭按熟重，燕麦按干重。</p></details></section></aside></div>`;
}
function workoutCards() {
 const kind=dayKind(selectedDate),d=dayData(),w=weekOf(state.startDate,selectedDate);
 if(kind==='rest')return `<section class="card training-card"><div class="section-heading"><h2>今天休息</h2><span class="badge">恢复日</span></div><p class="rest-copy">轻松散步或拉伸，正常吃饭。每晚尽量睡够7–9小时。</p><p class="small muted">有疲劳或旧伤反应，可以在「练后反馈」中记一下。</p></section>`;
 const note=w>=1&&w<=2?'前2周每动作1–2组':w===8?'本周减少约30%训练组数':'按目标训练量渐进';
 return `<section class="card training-card"><div class="section-heading"><h2>训练计划</h2><span class="sub">${doneCount()} / ${exercisesFor().length} 完成</span></div><p class="training-caption">${note}${kind==='strength'?' · RPE 6–7':kind==='function'?' · RPE 5–6':' · 先保证动作质量'}</p>${groupsFor().map(g=>g.warmup&&kind==='strength'?`<details class="warmup-group" id="warmup-actions"><summary><span>${g.title}<small>${g.duration} · ${g.exercises.length}个动作</small></span><span class="disclosure-plus">＋</span></summary><div>${g.exercises.map(ex=>exerciseHTML(ex,d)).join('')}</div></details>`:`${groupsFor().length>1?'<div class="list-heading">下肢力量与增肌 <span>35–40分钟</span></div>':''}${g.exercises.map(ex=>exerciseHTML(ex,d)).join('')}`).join('')}<div class="training-card-foot"><span>${kind==='strength'?'周日负荷较大时，周一适当减量。':kind==='function'?'保持低疲劳，为周五打球留出恢复。':'前两周步伐控制在约50%–70%速度。'}</span><button class="plain-button" data-action="feedback">练后反馈 →</button></div></section>`;
}
function exerciseHTML(ex,d) {
 const record=readExercise(ex,d),values=record.sets.filter(set=>set.weight!==''||set.reps!=='');
 const label=values.length?'已记'+values.length+'组':'记录';
 return `<article class="exercise ${record.done?'done':''}" data-exercise="${ex.id}"><label class="check-label"><input class="check" type="checkbox" data-ex-check="${ex.id}" ${record.done?'checked':''}><span><span class="exercise-name">${e(ex.name)}</span><span class="exercise-target">${e(ex.target)}</span></span></label>${ex.loggable?`<button class="log-button ${values.length?'has-record':''}" data-action="edit-exercise" data-ex="${ex.id}" aria-label="记录${e(ex.name)}的重量和次数">${label}</button>`:''}</article>`;
}
function exerciseEditor(ex) {
 const record=readExercise(ex);
 return `<p class="muted small">目标 ${e(ex.target)} · 按实际完成量填写</p><div class="set-editor"><div class="set-labels" aria-hidden="true"><span>组</span><span>重量 · kg</span><span>实际 · ${ex.unit}${ex.target.includes('每腿')||ex.target.includes('每侧')?' / 侧':''}</span></div>${record.sets.map((set,i)=>`<div class="set-row"><span>${i+1}</span><input type="number" inputmode="decimal" min="0" max="1500" step="any" data-set="${i}" data-ex="${ex.id}" data-field="weight" value="${e(set.weight)}" aria-label="${e(ex.name)}第${i+1}组重量，千克" placeholder="自重可空"><input type="number" inputmode="decimal" min="0" max="9999" step="any" data-set="${i}" data-ex="${ex.id}" data-field="reps" value="${e(set.reps)}" aria-label="${e(ex.name)}第${i+1}组实际${ex.unit}" placeholder="实际${ex.unit}"></div>`).join('')}<div class="set-actions"><button data-action="add-set" data-ex="${ex.id}" ${record.sets.length>=8?'disabled':''}>＋ 加一组</button><button data-action="remove-set" data-ex="${ex.id}" ${record.sets.length<=1?'disabled':''}>− 减一组</button></div></div><p class="small muted">自重可留空，单侧动作按每侧记录。</p>${savedBadge()}<button class="button button-primary full" data-action="close-dialog">完成</button>`;
}
function openExercise(ex) { editingExercise=ex;$('#exercise-title').textContent=ex.name;$('#exercise-content').innerHTML=exerciseEditor(ex);$('#exercise-dialog').showModal(); }
function feedbackOptions(name,items,current) {return items.map(([value,label])=>`<label class="feedback-choice"><input type="radio" name="${name}" value="${value}" ${current===value?'checked':''}><span>${label}</span></label>`).join('');}
function openFeedback() {
 const d=dayData();$('#feedback-date').textContent=dateLabel(selectedDate);
 $('#feedback-content').innerHTML=`<fieldset><legend>完成情况</legend><div class="feedback-choices">${feedbackOptions('session-status',[['complete','完成了'],['partial','完成一部分'],['skipped','今天没练']],d.sessionStatus)}</div></fieldset><fieldset><legend>练完感觉如何？ <small>选填</small></legend><div class="feedback-choices">${feedbackOptions('effort',[['easy','轻松'],['right','刚好'],['hard','偏累']],d.effort)}</div></fieldset><fieldset><legend>膝盖有不适吗？ <small>选填</small></legend><div class="feedback-choices two">${feedbackOptions('feedback-knee',[['none','没有'],['yes','有不适']],d.knee)}</div></fieldset><p id="feedback-knee-note" class="small muted" ${d.knee==='yes'?'':'hidden'}>停止诱发疼痛的动作；运动后或第二天加重时减量。</p><details class="feedback-more" ${d.notes?'open':''}><summary>补充一句 <span>选填</span></summary><textarea id="feedback-notes" aria-label="反馈备注" maxlength="2000" placeholder="例如：最后两组偏累，登阶更稳了。">${e(d.notes)}</textarea></details><button class="button button-primary full" data-action="save-feedback">保存反馈</button><p class="small muted feedback-privacy">仅保存在当前设备，可随备份导出。</p>`;
 $('#feedback-dialog').showModal();
}
function saveFeedback() {
 const status=$('input[name="session-status"]:checked')?.value||'';
 const effort=$('input[name="effort"]:checked')?.value||'';
 const knee=$('input[name="feedback-knee"]:checked')?.value||'';
 const notes=$('#feedback-notes').value;
 if(!status&&!effort&&!knee&&!notes){toast('点选一项感受，或直接关闭面板');return;}
 updateDay(d=>{const previouslyComplete=d.completed;d.sessionStatus=status;d.completed=status==='complete';d.effort=effort;d.knee=knee;d.notes=notes;if(status==='complete')for(const ex of exercisesFor())ensureExercise(d,ex).done=true;else if(previouslyComplete)for(const ex of exercisesFor())ensureExercise(d,ex).done=false;});
 $('#feedback-dialog').close();render();toast(storageOK?'反馈已保存':'反馈暂存，请导出备份');
}
function dailyLog() {const d=dayData();return `<section class="card"><div class="card-header"><div><h3>身体记录</h3><p class="muted small">${dateLabel(selectedDate)}</p></div>${savedBadge()}</div><div class="form-grid"><label><span class="field-label">晨起体重 · kg</span><input type="number" inputmode="decimal" data-daily="bodyWeight" value="${e(d.bodyWeight)}" min="0.1" max="500" step="any" placeholder="例如 68.0"></label><label><span class="field-label">昨晚睡眠 · 小时</span><input type="number" inputmode="decimal" data-daily="sleep" value="${e(d.sleep)}" min="0" max="24" step="any" placeholder="例如 8"></label><div class="full-width"><span class="field-label">今天膝盖有不适吗？</span><div class="feelings"><button class="feeling" data-knee="none" aria-pressed="${d.knee==='none'}">无不适</button><button class="feeling" data-knee="yes" aria-pressed="${d.knee==='yes'}">有不适</button></div><p id="knee-note" class="small muted" ${d.knee==='yes'?'':'hidden'}>停止诱发疼痛的动作；若肿胀、卡住或打软腿，建议接受专业评估。</p></div><label class="full-width"><span class="field-label">今天的训练感受</span><textarea aria-label="今天的训练感受" data-daily="notes" maxlength="2000" placeholder="例如：登阶控制更稳；打球后腿沉……">${e(d.notes)}</textarea></label></div><p class="note-footer">输入后自动保存。勾选动作或当天完成不会自动填写重量和次数。</p></section>`;}
function sectionExcerpt(index,{removeTables=false}={}) {let html=PLAN.sections[index].html;if(removeTables)html=html.replace(/<div class="table-scroll"[\s\S]*?<\/table><\/div>/g,'');return `<div class="rich-copy">${html}</div>`;}
function renderMeals() {
 const current=mealKind(selectedDate),key=mealOverride||current,reference=key!==current;
 const labels={evening:'周三 / 周五',sunday:'周日',monday:'周一',thursday:'周四',rest:'周二 / 周六'};
 const kind=key==='evening'||key==='sunday'?'badminton':key==='rest'?'rest':'strength';
 const tips=key==='evening'?sectionExcerpt(6,{removeTables:true}):key==='sunday'?sectionExcerpt(7,{removeTables:true}):key==='rest'?sectionExcerpt(9,{removeTables:true}):'<div class="rich-copy"><p>肉类按生重、米饭按熟重、燕麦按干重。训练前可安排香蕉或面包，训练后正常吃饭，保证蛋白质。</p><p>蛋白粉仅在饮食不足时补充，不需要每次训练后固定饮用。</p></div>';
 return heading('饮食计划',`${dateLabel(selectedDate)} · 按训练日安排餐食`)+`<div class="meal-tabs" aria-label="选择餐单">${Object.entries(labels).map(([k,l])=>`<button class="chip ${key===k?'active':''}" data-meal-kind="${k}" aria-pressed="${key===k}">${l}</button>`).join('')}</div><div class="meal-page-grid"><section class="card"><div class="card-header"><div><h2>${labels[key]} · 餐食安排</h2><p class="muted small">${reference?'当前显示参考餐单；切回当天餐单可打卡。':'勾选已完成的餐食，按选定日期保存。'}</p></div><span class="badge">${meta[kind].label}</span></div>${nutritionStats(kind)}${PLAN.meals[key].map(([time,food],i)=>{const done=dayData().meals[`meal-${i}`];return `<div class="meal-item ${done&&!reference?'done':''}">${reference?`<div><span class="when">${e(time)}</span><span class="food">${e(food)}</span></div>`:`<label class="check-label"><input class="check" type="checkbox" data-meal-check="meal-${i}" ${done?'checked':''}><span><span class="when">${e(time)}</span><span class="food">${e(food)}</span></span></label>`}</div>`;}).join('')}${reference?'<button class="button button-soft full" data-action="current-meals">回到当天餐单</button>':''}</section><aside><section class="card"><span class="eyebrow">FUEL & RECOVERY</span><h3 style="margin-top:10px">补给与恢复</h3>${tips}</section><section class="card"><h3>每日营养与调整</h3>${sectionExcerpt(5,{removeTables:true})}<button class="inline-link" data-section="section-13">查看食物蛋白质与称重速查 →</button></section></aside></div>`;
}
function loggedDays() {return Object.entries(state.days).filter(([,d])=>d.completed||Object.values(d.exercises).some(ex=>ex.done||ex.sets.some(s=>s.weight!==''||s.reps!==''))||Object.values(d.meals).some(Boolean)||d.bodyWeight||d.sleep||d.knee||d.notes||d.sessionStatus||d.effort).sort(([a],[b])=>b.localeCompare(a));}
function renderProgress() {
 const entries=loggedDays(),completed=entries.filter(([date,d])=>d.completed&&dayKind(date)!=='rest').length;
 const mon=mondayOf(selectedDate),weekDone=Array.from({length:7},(_,i)=>addDays(mon,i)).filter(date=>dayData(date).completed&&dayKind(date)!=='rest').length;
 const weights=entries.filter(([,d])=>Number(d.bodyWeight)>0),latest=weights[0];
 return heading('训练记录',`从 ${state.startDate} 开始 · ${weekLabel()}`,false)+`<div class="stats-grid"><div class="stat-box accent"><small>累计训练完成</small><strong>${completed}<span style="font-size:13px"> 次</span></strong><p>健身与羽毛球日</p></div><div class="stat-box"><small>所选周已完成</small><strong>${weekDone}<span style="font-size:13px"> / 5</span></strong><p>${dateLabel(mon).split(' · ')[0]}起的一周</p></div><div class="stat-box"><small>最近晨起体重</small><strong>${latest?e(latest[1].bodyWeight):'—'}<span style="font-size:13px"> kg</span></strong><p>${latest?latest[0]:'记录后显示趋势'}</p></div></div><div class="content-grid"><div class="column"><section class="card"><div class="card-header"><div><h2>你的8周训练日历</h2><p class="muted small">点击一周，查看该周周一的训练</p></div><span class="badge">按日期记录</span></div><div class="week-grid">${Array.from({length:8},(_,i)=>{const start=addDays(state.startDate,i*7),count=Array.from({length:7},(_,j)=>addDays(start,j)).filter(date=>dayData(date).completed&&dayKind(date)!=='rest').length;return `<button class="week-card ${weekOf(state.startDate,selectedDate)===i+1?'current':''}" data-week="${i}"><strong>第 ${String(i+1).padStart(2,'0')} 周</strong><span>${parseDate(start).getMonth()+1}/${parseDate(start).getDate()} · ${count}/5次训练</span><div class="week-dots" aria-label="本周每天完成情况">${Array.from({length:7},(_,j)=>{const date=addDays(start,j);return `<i class="${dayData(date).completed?'done':dayKind(date)==='rest'?'rest':''}"></i>`;}).join('')}</div></button>`;}).join('')}</div><p class="week-legend"><span><i></i>已完成</span><span>空心为恢复日</span></p></section><section class="card"><h3>循序渐进，留出恢复空间</h3>${sectionExcerpt(10)}<button class="inline-link" data-section="section-4">查看旧伤强化进阶 →</button></section></div><aside class="column"><section class="card"><div class="card-header"><div><h3>体重趋势</h3><p class="muted small">最近14次晨起记录</p></div><span class="badge">kg</span></div>${weightChart(weights)}</section><section class="card"><div class="card-header"><div><h3>训练与身体记录</h3><p class="muted small">${entries.length}天记录 · 最新在前</p></div>${savedBadge()}</div>${historyHTML(entries)}<button class="inline-link" data-action="backup">导出记录或恢复备份 →</button></section></aside></div>`;
}
function weightChart(entries) {
 const list=entries.slice(0,14).reverse();if(!list.length)return '<div class="weight-empty">记下晨起体重后<br>这里会显示你的变化趋势</div>';
 const vals=list.map(([,d])=>Number(d.bodyWeight)),low=Math.min(...vals)-.3,high=Math.max(...vals)+.3;
 const points=vals.map((v,i)=>[list.length===1?150:15+i/(list.length-1)*270,130-(v-low)/(high-low)*110]);
 const path=points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
 return `<svg class="weight-chart" viewBox="0 0 300 150" role="img" aria-label="${e(list.map(([date,d])=>date+'：'+d.bodyWeight+'千克').join('；'))}"><defs><linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#aac38a" stop-opacity=".35"/><stop offset="1" stop-color="#aac38a" stop-opacity="0"/></linearGradient></defs>${[30,75,120].map(y=>`<path d="M10 ${y}H290" stroke="#e8eddf" stroke-dasharray="3 4"/>`).join('')}<path d="${path} L${points.at(-1)[0]},145 L${points[0][0]},145Z" fill="url(#weight-fill)"/><path d="${path}" fill="none" stroke="#5b8054" stroke-width="2.5" stroke-linecap="round"/>${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="${i===points.length-1?'#df784d':'#5b8054'}" stroke="#fff" stroke-width="2"/>`).join('')}<text x="${Math.min(260,Math.max(36,points.at(-1)[0]))}" y="${Math.max(13,points.at(-1)[1]-14)}" text-anchor="middle" fill="#56754d" font-size="12">${vals.at(-1)} kg</text></svg><div class="chart-labels"><span>${list[0][0].slice(5)}</span><span>${list.at(-1)[0].slice(5)}</span></div>`;
}
function historyHTML(entries) {
 const pages=Math.ceil(entries.length/8);historyPage=Math.max(0,Math.min(historyPage,pages-1));
 if(!entries.length)return `<div class="empty-state">${icon('progress')}<br>还没有记录<br>从今天的第一个动作开始吧。</div>`;
 return entries.slice(historyPage*8,historyPage*8+8).map(([date,d])=>`<div class="record-row"><span class="record-date">${date.slice(5).replace('-',' / ')}<br>${weekdays[parseDate(date).getDay()]}</span><div class="record-info"><strong>${meta[dayKind(date)].label}${d.completed?' · 已完成':''}</strong><p>${[d.bodyWeight?d.bodyWeight+' kg':'',d.sleep?'睡眠'+d.sleep+'h':'',d.knee==='yes'?'膝盖有不适':'',({partial:'部分完成',skipped:'未练'})[d.sessionStatus]||'',({easy:'轻松',right:'刚好',hard:'偏累'})[d.effort]||'',`${Object.values(d.exercises).filter(ex=>ex.done).length}个动作打卡`].filter(Boolean).join(' · ')}</p></div><button data-record-date="${date}">查看</button></div>`).join('')+(pages>1?`<div class="history-actions"><button class="button button-outline" data-action="history-prev" ${historyPage===0?'disabled':''}>上一页</button><span class="small muted">${historyPage+1}/${pages}</span><button class="button button-outline" data-action="history-next" ${historyPage>=pages-1?'disabled':''}>下一页</button></div>`:'');
}
function renderPlan() {return heading('完整计划','原文14个章节 · 15张表格 · 训练与饮食完整保留',false)+`<div class="source-intro"><div><h3>羽毛球专项增肌与膝关节强化计划</h3><p>68 kg · 每周3次羽毛球 / 2次健身 · 8周<br>这里保留原计划所有动作、餐食、进阶要求和注意事项。</p></div><a class="button button-outline" href="./plan.md" download="badminton-training-plan.md">${icon('download')}下载原文</a></div><div class="search-box">${icon('search')}<input id="plan-search" type="search" placeholder="搜索动作、餐食或关键词，例如：腿弯举" aria-label="搜索完整计划"></div><div class="plan-layout"><aside class="plan-toc"><p>CONTENTS / 目录</p>${PLAN.sections.map(s=>`<button data-section="${s.id}">${e(s.title)}</button>`).join('')}</aside><div><section class="plan-profile rich-copy">${PLAN.profileHtml}</section><div class="plan-tools"><button data-action="expand-all">展开全部</button><button data-action="collapse-all">收起全部</button></div><p id="search-count" class="small muted" hidden></p>${PLAN.sections.map((s,i)=>`<details class="plan-section" id="${s.id}" ${i===0?'open':''}><summary>${e(s.title)}</summary><div class="rich-copy">${s.html}</div></details>`).join('')}<div id="no-results" class="empty-state" hidden>没有找到匹配内容，试试其他关键词。</div></div></div>`;}
let lastRenderKey='';
function render() {const key=tab+selectedDate;const openStates=key===lastRenderKey?Array.from(document.querySelectorAll('main details[id]')).map(el=>[el.id,el.open]):[];renderNav();$('#main').innerHTML=tab==='today'?renderToday():tab==='meals'?renderMeals():tab==='progress'?renderProgress():renderPlan();for(const [id,open] of openStates){const el=document.getElementById(id);if(el)el.open=open;}lastRenderKey=key;hydrateIcons();}
function selectDate(date) {try{parseDate(date);}catch{toast('请选择有效日期');return;}selectedDate=date;mealOverride=null;render();}
function completeDay() {const next=!dayData().completed;updateDay(d=>{d.completed=next;d.sessionStatus=next?'complete':'';for(const ex of exercisesFor())ensureExercise(d,ex).done=next;});render();toast(next?'当天已完成，记录已保存':'已撤销当天完成标记');}
function download(content,type,filename) {const blob=new Blob([content],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function backupSettings() {$('#start-date').value=state.startDate;let last;try{last=localStorage.getItem(STORAGE_KEY+':last-export');}catch{}$('#last-backup').textContent=last?`最近导出：${new Date(last).toLocaleString('zh-CN')}`:'建议每周导出一次，并保存到「文件」App或 iCloud 云盘。';$('#settings-dialog').showModal();hydrateIcons();}
function exportJSON() {try{download(JSON.stringify(makeBackup(state,PLAN.markdown),null,2),'application/json;charset=utf-8',`shuttle-backup_${isoDate()}_${Date.now()}.json`);try{localStorage.setItem(STORAGE_KEY+':last-export',new Date().toISOString());}catch{}$('#last-backup').textContent='已发起下载，请把备份文件保存到「文件」App或 iCloud 云盘。';toast('备份已生成，请保存下载的 JSON 文件');}catch(error){toast('无法生成备份：'+error.message);}}
document.addEventListener('click',event=>{
 const nav=event.target.closest('a[href^="#"]');if(nav&&tabs.some(t=>t[0]===nav.hash.slice(1))){event.preventDefault();changeTab(nav.hash.slice(1));return;}
 const section=event.target.closest('[data-section]');if(section){const id=section.dataset.section;if(tab!=='plan')changeTab('plan');const el=document.getElementById(id);if(el){el.open=true;el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}return;}
 const date=event.target.closest('[data-date]');if(date){selectDate(date.dataset.date);return;}
 const record=event.target.closest('[data-record-date]');if(record){selectedDate=record.dataset.recordDate;mealOverride=null;changeTab('today');return;}
 const week=event.target.closest('[data-week]');if(week){selectedDate=addDays(state.startDate,Number(week.dataset.week)*7);mealOverride=null;changeTab('today');return;}
 const mk=event.target.closest('[data-meal-kind]');if(mk){mealOverride=mk.dataset.mealKind;render();return;}
 const knee=event.target.closest('[data-knee]');if(knee){const value=dayData().knee===knee.dataset.knee?'':knee.dataset.knee;updateDay(d=>d.knee=value);document.querySelectorAll('[data-knee]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.knee===value)));$('#knee-note').hidden=value!=='yes';return;}
 const button=event.target.closest('[data-action]');if(!button)return;
 const action=button.dataset.action;
 if(action==='backup')backupSettings();
 if(action==='feedback')openFeedback();
 if(action==='save-feedback')saveFeedback();
 if(action==='edit-exercise'){const ex=allExercises.find(x=>x.id===button.dataset.ex);if(ex)openExercise(ex);}
 if(action==='close-dialog')button.closest('dialog').close();
 if(action==='prev-day')selectDate(addDays(selectedDate,-1));
 if(action==='next-day')selectDate(addDays(selectedDate,1));
 if(action==='today')selectDate(isoDate());
 if(action==='meals'){mealOverride=null;changeTab('meals');}
 if(action==='current-meals'){mealOverride=null;render();}
 if(action==='complete-day')completeDay();
 if(action==='add-set'||action==='remove-set'){
  const ex=allExercises.find(x=>x.id===button.dataset.ex);if(!ex)return;
  if(action==='remove-set'){
   const sets=readExercise(ex).sets;if(sets.length<=1)return;
   const last=sets.at(-1);if((last.weight||last.reps)&&!confirm('最后一组已有记录，确定移除这一组吗？'))return;
  }
  updateDay(d=>{const sets=ensureExercise(d,ex).sets;if(action==='add-set'&&sets.length<8)sets.push({weight:'',reps:''});else if(action==='remove-set'&&sets.length>1)sets.pop();});
  if(editingExercise&&$('#exercise-dialog').open)$('#exercise-content').innerHTML=exerciseEditor(editingExercise);else{const y=window.scrollY;render();window.scrollTo(0,y);}
 }
 if(action==='export-json')exportJSON();
 if(action==='export-csv'){download(recordsCSV(state,names),'text/csv;charset=utf-8',`shuttle-training-log_${isoDate()}.csv`);toast('CSV已生成；恢复记录请使用 JSON 备份');}
 if(action==='import')$('#backup-file').click();
 if(action==='confirm-import'){
  if(!pendingImport)return;const mode=$('input[name="import-mode"]:checked').value;
  const next=mergeStates(state,pendingImport,mode);
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}catch{toast('当前无法保存，尚未导入。请先导出记录并检查浏览器存储。');return;}
  state=next;storageOK=true;pendingImport=null;$('#storage-warning').hidden=true;$('#import-dialog').close();render();toast('备份已恢复，记录已保存在此设备');
 }
 if(action==='save-start'){
  try{const date=$('#start-date').value;parseDate(date);if(mondayOf(date)!==date){toast('请选择第一周的周一');return;}persist({...state,startDate:date});render();toast('起始日已更新，原有日期记录已保留');}catch{toast('请选择有效的周一日期');}
 }
 if(action==='expand-all'||action==='collapse-all')document.querySelectorAll('.plan-section:not([hidden])').forEach(el=>el.open=action==='expand-all');
 if(action==='history-prev'){historyPage--;render();}
 if(action==='history-next'){historyPage++;render();}
});
document.addEventListener('input',event=>{
 const input=event.target;
 if(input.id==='plan-search'){
  const q=input.value.trim().toLowerCase();let count=0;
  for(const s of PLAN.sections){const match=!q||(s.title+' '+s.plain).toLowerCase().includes(q);const el=document.getElementById(s.id);el.hidden=!match;if(q&&match)el.open=true;if(match)count++;}
  $('#no-results').hidden=count!==0;$('#search-count').hidden=!q;$('#search-count').textContent=`找到 ${count} 个相关章节`;return;
 }
 if(input.dataset.daily||input.dataset.field){
  if(input.type==='number'&&((input.value!==''&&!input.validity.valid)||input.validity.badInput)){input.setAttribute('aria-invalid','true');return;}
  if(input.type==='number'&&input.value!==''&&!/^\d+(?:\.\d{0,3})?$/.test(input.value)){input.setAttribute('aria-invalid','true');return;}
  input.removeAttribute('aria-invalid');
  if(input.dataset.daily)updateDay(d=>d[input.dataset.daily]=input.value);
  else {const ex=allExercises.find(x=>x.id===input.dataset.ex);if(ex)updateDay(d=>{const r=ensureExercise(d,ex);if(r.sets[Number(input.dataset.set)])r.sets[Number(input.dataset.set)][input.dataset.field]=input.value;});}
 }
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.name==='feedback-knee'){$('#feedback-knee-note').hidden=el.value!=='yes';return;}
 if(el.id==='view-date'){selectDate(el.value);return;}
 if(el.type==='number'&&el.getAttribute('aria-invalid')==='true'){toast('这个数值尚未保存，请填写范围内的数字（最多3位小数）');return;}
 if(el.hasAttribute('data-day-check')){completeDay();return;}
 if(el.dataset.exCheck){const ex=allExercises.find(x=>x.id===el.dataset.exCheck);updateDay(d=>{ensureExercise(d,ex).done=el.checked;if(dayKind(selectedDate)!=='badminton'){d.completed=exercisesFor().every(x=>d.exercises[x.id]?.done);d.sessionStatus=d.completed?'complete':d.sessionStatus==='complete'?'partial':d.sessionStatus;}});const y=window.scrollY;render();window.scrollTo(0,y);return;}
 if(el.dataset.mealCheck){updateDay(d=>d.meals[el.dataset.mealCheck]=el.checked);el.closest('.meal-item').classList.toggle('done',el.checked);}
});
$('#backup-file').addEventListener('change',async event=>{
 const file=event.target.files[0];event.target.value='';if(!file)return;
 try{if(file.size>5*1024*1024)throw new Error('请选择5 MB以内的备份文件');pendingImport=readBackup(await file.text());const dates=Object.keys(pendingImport.days).sort();$('#import-summary').textContent=`这份备份包含 ${dates.length} 天记录${dates.length?'（'+dates[0]+' 至 '+dates.at(-1)+'）':''}。计划起始日：${pendingImport.startDate}。`;$('input[name="import-mode"][value="merge"]').checked=true;$('#settings-dialog').close();$('#import-dialog').showModal();}
 catch(error){pendingImport=null;toast(error.message);}
});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',event=>{if(event.target===d){const r=d.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)d.close();}}));
window.addEventListener('hashchange',()=>{const value=location.hash.slice(1);if(tabs.some(t=>t[0]===value)){tab=value;render();}});
window.addEventListener('storage',event=>{if(event.key!==STORAGE_KEY||!event.newValue)return;try{state=validateState(JSON.parse(event.newValue));render();toast('已更新另一窗口保存的记录');}catch{}});
$('#exercise-dialog').addEventListener('close',()=>{editingExercise=null;const y=scrollY;render();window.scrollTo(0,y);});
render();
if('serviceWorker' in navigator&&['https:','http:'].includes(location.protocol))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
