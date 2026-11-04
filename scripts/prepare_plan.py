import pathlib,re,json,html,shutil
project=pathlib.Path(__file__).resolve().parents[1]
root=project/'src'
src=project/'plan.md'
md=src.read_text(encoding='utf-8').strip()
def inline(s):
    s=html.escape(s)
    return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
def render(s):
    lines=s.splitlines(); out=[]; i=0
    while i<len(lines):
        line=lines[i].strip()
        if not line: i+=1; continue
        if line=='---': out.append('<hr>'); i+=1; continue
        if line.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].strip().startswith('|'):
                cells=[x.strip() for x in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-+:?',c) for c in cells): rows.append(cells)
                i+=1
            out.append('<div class="table-scroll" tabindex="0" role="region" aria-label="计划表格"><table><thead><tr>'+''.join('<th scope="col">'+inline(c)+'</th>' for c in rows[0])+'</tr></thead><tbody>')
            for row in rows[1:]: out.append('<tr>'+''.join('<td>'+inline(c)+'</td>' for c in row)+'</tr>')
            out.append('</tbody></table></div>'); continue
        h=re.match(r'^(#{1,6}) (.*)',line)
        if h: out.append(f'<h{min(6,len(h[1])+1)}>'+inline(h[2])+f'</h{min(6,len(h[1])+1)}>'); i+=1; continue
        if line.startswith('- ') or re.match(r'^\d+\. ',line):
            ordered=bool(re.match(r'^\d+\. ',line)); tag='ol' if ordered else 'ul'; out.append('<'+tag+'>')
            while i<len(lines):
                m=re.match(r'^\d+\. (.*)' if ordered else r'^- (.*)',lines[i].strip())
                if not m: break
                out.append('<li>'+inline(m[1])+'</li>'); i+=1
            out.append('</'+tag+'>'); continue
        paragraph=[line]; i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r'^(?:#|\||- |\d+\. |---)',lines[i].strip()): paragraph.append(lines[i].strip()); i+=1
        out.append('<p>'+inline(' '.join(paragraph))+'</p>')
    return '\n'.join(out)
def tables(s):
    result=[]
    for table in re.findall(r'(?m)^\|[^\n]+\n(?:\|[^\n]+\n?)+',s):
        rows=[]
        for line in table.strip().splitlines():
            cells=[c.strip() for c in line.strip('|').split('|')]
            if not all(re.fullmatch(r':?-+:?',c) for c in cells): rows.append(cells)
        result.append(rows)
    return result
parts=re.split(r'(?m)^## ',md)
sections=[]
for i,part in enumerate(parts[1:],1):
    title,body=part.split('\n',1)
    sections.append({'id':f'section-{i}','title':title,'html':render(body),'plain':body,'tables':tables(body)})
assert len(sections)==14
assert sum(len(s['tables']) for s in sections)==15
workouts={
 'strength':[
  {'id':'mon-a','title':'热身与膝关节强化','duration':'约20分钟','warmup':True,'rows':sections[1]['tables'][0][1:]},
  {'id':'mon-b','title':'下肢力量与增肌','duration':'约35–40分钟','warmup':False,'rows':sections[1]['tables'][1][1:]}
 ],
 'function':[{'id':'thu','title':'功能性训练与肌肉耐力','duration':'约50分钟','warmup':False,'rows':sections[2]['tables'][0][1:]}],
 'badminton':[{'id':'court','title':'上场前专项热身','duration':'10–12分钟','warmup':True,'rows':sections[4]['tables'][0][1:]}]
}
for groups in workouts.values():
 for group in groups:
  group['exercises']=[]
  for i,(name,target) in enumerate(group.pop('rows')):
   m=re.search(r'(\d+)(?:–(\d+))?组',target)
   sets=int(m[2] or m[1]) if m else 1
   group['exercises'].append({'id':f'{group["id"]}-{i}','name':name,'target':target,'sets':sets,'loggable':not group['warmup'] and bool(m),'unit':'秒' if '秒' in target else ('步' if '步' in target else '次')})
data={'title':'羽毛球专项增肌与膝关节强化计划','markdown':md+'\n','profileHtml':render(parts[0]),'sections':sections,'workouts':workouts,
'meals':{'evening':sections[6]['tables'][0][1:],'sunday':sections[7]['tables'][0][1:],'monday':sections[8]['tables'][0][1:],'thursday':sections[8]['tables'][1][1:],'rest':sections[9]['tables'][0][1:]},
'nutrition':sections[5]['tables'][0][1:],'weeks':sections[10]['tables'][0][1:]}
root.joinpath('data.mjs').write_text('export const PLAN = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')

print(json.dumps({'sections':len(sections),'tables':15,'exercises':sum(len(g['exercises']) for a in workouts.values() for g in a)},ensure_ascii=False))
