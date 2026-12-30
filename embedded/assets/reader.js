function powerFigure(id,en){
  const ink='#263e43',green='#00776a',rust='#b4582d',wash='#e6f2ef';
  let g='',name='';
  const language=(zh,english)=>en?english:zh;
  function label(x,y,s,a='middle',c=ink){g+='<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="17.5" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif" fill="'+c+'" stroke="none">'+s+'</text>'}
  function line(d,c=ink,fill='none'){g+='<path d="'+d+'" stroke="'+c+'" fill="'+fill+'"/>'}
  function dot(x,y,c=ink){g+='<circle cx="'+x+'" cy="'+y+'" r="3.8" stroke="none" fill="'+c+'"/>'}
  function pin(x,y){g+='<circle cx="'+x+'" cy="'+y+'" r="4.2" stroke="'+ink+'" fill="white"/>'}
  function earth(x,y){line('M'+(x-14)+' '+y+'h28m-23 6h18m-13 6h8')}
  function resistor(x,y,vert=false,c=ink){
    if(vert)line('M'+(x-9)+' '+(y-21)+'h18v42h-18z',c,wash);
    else line('M'+(x-21)+' '+(y-9)+'h42v18h-42z',c,wash)
  }
  function capacitor(x,y,c=ink){line('M'+(x-15)+' '+(y-5)+'h30m-30 10h30',c)}
  function diode(x,y,angle,c=ink){
    g+='<g transform="translate('+x+' '+y+') rotate('+angle+')">';
    line('M-11 -12L11 0L-11 12Z',c,wash);line('M11 -13V13',c);g+='</g>'
  }
  function nmos(x,y){
    g+='<g transform="translate('+x+' '+y+')">';
    line('M0 -36V-20H-24M0 36V20H-24M-24 -26V-14M-24 -6V6M-24 14V26M-31 -21V21M-45 0H-31M0 20V0H-22');
    line('M-22 0L-13 -5V5Z',ink,ink);dot(0,20);
    label(11,-19,'D','start');label(-46,-10,'G');label(11,33,'S','start');
    g+='</g>'
  }
  function coil(x,y,angle=0){
    g+='<g transform="translate('+x+' '+y+') rotate('+angle+')">';
    line('M-32 0a8 10 0 0 1 16 0a8 10 0 0 1 16 0a8 10 0 0 1 16 0a8 10 0 0 1 16 0');
    g+='</g>'
  }
  function amplifier(x,y){
    g+='<g transform="translate('+x+' '+y+')">';
    line('M0 -51V51L100 0Z',green,wash);
    label(17,-15,'+','middle',green);label(17,27,'−','middle',green);
    g+='</g>'
  }
  function choose(x,y,angle=0){
    g+='<g transform="translate('+x+' '+y+') rotate('+angle+')">';
    line('M-20 0L16 -20');pin(-20,0);pin(20,0);g+='</g>'
  }
  switch(id){
    case '01-divider':{
      name=language('分压器接入负载','Loaded divider');
      line('M58 35H158V52M158 94V122H350V143M158 122V143M158 185V202H350V185M245 202V210');
      pin(58,35);dot(158,122);dot(245,202);earth(245,210);
      resistor(158,73,true);resistor(158,164,true);resistor(350,164,true,rust);
      label(58,23,'3.3 V');label(177,79,'R1   100 kΩ','start');label(177,170,'R2   100 kΩ','start');
      label(368,170,'100 kΩ','start',rust);label(350,110,'Vout = 1.10 V','middle',green);
      label(65,142,language('空载','No load'),'middle',green);label(65,168,'1.65 V','middle',green);
      label(400,140,language('负载','Load'),'middle',rust);break
    }
    case '01-trimmer':{
      name=language('电位器中点与负载','Potentiometer wiper and load');
      line('M130 36V69M130 151V198H352V179M352 95V110H142M241 198V210');
      line('M120 69H140V151H120Z',ink,wash);line('M142 110L154 104V116Z',ink,ink);
      line('M352 110V137');dot(241,198);earth(241,210);dot(352,110);pin(352,95);
      resistor(352,158,true,rust);pin(130,36);
      label(130,23,'3.3 V');label(106,105,'10 kΩ','end');label(106,129,language('线性','Linear'),'end');
      label(228,96,language('滑动端','Wiper'),'middle',green);label(352,81,'Vout','middle',green);
      label(372,164,'10 kΩ','start',rust);
      label(240,176,language('中点位置','Midpoint'));break
    }
    case '01-electrolytic':{
      name=language('电容的寄生参数','Equivalent circuit of a capacitor');
      line('M115 35V60M115 124V135M115 177V187M115 197V210');pin(115,35);coil(115,92,90);resistor(115,156,true,rust);capacitor(115,192,green);earth(115,210);
      label(115,21,'Vout');label(142,98,'ESL','start');label(136,162,'ESR','start',rust);label(140,199,'C','start',green);label(88,189,'+','middle',green);
      line('M225 39V188H452M228 71H285',ink);line('M285 71V100',rust);line('M285 100L400 155',green);
      label(219,26,'V');label(454,211,'t');label(335,78,'ΔI × ESR','middle',rust);label(304,159,'ΔI × Δt / C','middle',green);
      break
    }
    case '01-decoupling':{
      name=language('芯片附近的去耦电流回路','Local bypass current loop');
      line('M40 60H103M167 60H366V88M40 181H366V151M236 60V115M236 125V181');
      coil(135,60);capacitor(236,120,green);pin(40,60);pin(40,181);dot(236,60);dot(236,181);line('M52 181V200');dot(52,181);earth(52,200);
      line('M314 88H418V151H314Z',ink,wash);
      label(39,45,'VDD');label(39,163,'GND');label(135,32,language('走线电感','Trace L'));label(219,110,'100 nF','end',green);
      label(366,126,language('数字芯片','Digital IC'));label(405,78,'VDD','start');label(405,174,'GND','start');
      line('M250 81H300L291 75M300 81L291 87M300 161H250L259 155M250 161L259 167',green);
      label(306,211,language('高频电流回路','High-frequency loop'),'middle',green);break
    }
    case '02-led':{
      name=language('发光二极管的串联限流','LED with a series resistor');
      line('M55 91H147M189 91H292M314 91H398V164');
      resistor(168,91);diode(303,91,0,green);earth(398,164);pin(55,91);
      label(55,70,'3.3 V');label(168,65,'330 Ω');label(304,134,'VF ≈ 2.0 V','middle',green);
      line('M300 65L320 42L318 51M320 42L311 45M320 67L340 44L338 53M340 44L331 47',green);
      line('M82 134H202L193 128M202 134L193 140',rust);label(142,165,'I ≈ 3.94 mA','middle',rust);label(398,204,'GND');break
    }
    case '02-mosfet':{
      name=language('低边 N 沟道开关','Low-side N-channel switch');
      line('M319 32V49M319 91V104M319 176V203M49 140H94M136 140H274M193 140V155M193 197V203H319M251 203V211');
      pin(319,32);pin(49,140);resistor(319,70,true,rust);nmos(319,140);resistor(115,140);resistor(193,176,true);
      dot(193,140);dot(251,203);earth(251,211);
      label(319,20,'+V');label(340,76,language('负载','Load'),'start',rust);
      label(49,119,'GPIO');label(115,120,'Rg');label(177,181,language('下拉','Pull-down'),'end');label(358,146,'NMOS','start',green);
      label(120,56,'VGS = VG − VS','middle',green);break
    }
    case '02-relay':{
      name=language('线圈低边驱动与反向续流二极管','Low-side coil drive with a flyback diode');
      line('M191 31V43H370V65M370 87V115H191V107M191 43V44M191 115V117M191 189V205M53 153H146');
      pin(191,31);pin(53,153);coil(191,75,90);diode(370,76,-90,rust);nmos(191,153);earth(191,205);dot(191,43);dot(191,115);
      label(191,20,'+5 V');label(172,82,language('线圈','Coil'),'end');label(54,135,language('驱动','Drive'));
      label(391,69,'K','start',rust);label(391,102,'A','start',rust);
      label(318,154,language('关断后续流','Flyback path'),'middle',rust);
      line('M311 99V61L305 70M311 61L317 70',rust);break
    }
    case '02-feedback':{
      name=language('非反相运放负反馈','Noninverting amplifier feedback');
      amplifier(194,82);
      line('M50 62H194M194 102H151V170H213M255 170H350V82H294M350 82H432M151 170H112M70 170H39V198');
      resistor(234,170,false,green);resistor(91,170);pin(50,62);pin(432,82);dot(151,170);dot(350,82);earth(39,198);
      label(50,43,'Vin');label(424,63,'Vout');label(90,150,'10 kΩ');label(234,150,'90 kΩ','middle',green);
      label(252,210,language('低频增益 10','Low-frequency gain 10'),'middle',green);break
    }
    case '02-hysteresis':{
      name=language('反相比较器与正反馈','Inverting comparator with positive feedback');
      amplifier(206,126);
      line('M43 106H90M132 106H206M164 106V46H229M271 46H360V126H306M360 126H437M56 146H206');
      resistor(111,106);resistor(250,46,false,rust);dot(164,106);dot(360,126);pin(43,106);pin(56,146);pin(437,126);
      label(43,83,'1.65 V');label(111,83,'10 kΩ');label(250,24,'100 kΩ','middle',rust);
      label(55,174,'Vin');label(412,106,'Vout');label(246,210,language('翻转阈值 1.50 V 和 1.80 V','Trip points at 1.50 V and 1.80 V'),'middle',green);break
    }
    case '02-bridge':{
      name=language('惠斯通电桥与差分信号','Wheatstone bridge and differential output');
      line('M222 32V43H334V55M222 43H110V55M110 97V136M334 97V136M110 178V194H334V178M222 194V207M110 116H193M334 116H251');
      resistor(110,76,true);resistor(334,76,true,rust);resistor(110,157,true);resistor(334,157,true);
      dot(222,43);dot(222,194);dot(110,116);dot(334,116);pin(222,32);pin(193,116);pin(251,116);earth(222,207);
      label(222,21,language('激励 5 V','Excitation 5 V'));label(90,82,'R1','end');label(355,82,'R2 + ΔR','start',rust);
      label(90,163,'R3','end');label(355,163,'R4','start');label(194,101,'+','middle',green);label(252,101,'−','middle',green);label(222,148,language('差分输出','Differential output'),'middle',green);break
    }
    case '02-shunt':{
      name=language('INA169 高边电流检测','INA169 high-side current sensing');
      line('M45 52H162M204 52H413V95M413 137V191H316V165M316 123V111H248M145 52V91M221 52V91M116 191H316M183 149V191M116 191V203');
      pin(45,52);resistor(183,52,false,rust);resistor(413,116,true);resistor(316,144,true,green);
      line('M118 91H248V149H118Z',ink,wash);
      dot(145,52);dot(221,52);dot(183,191);dot(316,191);dot(316,111);earth(116,203);
      label(45,34,'+V');label(183,31,'Rs  10 Ω','middle',rust);label(145,110,'+');label(221,110,'−');label(183,136,'INA169');
      label(282,101,'Vout','middle',green);label(299,153,'10 kΩ','end',green);label(449,122,language('负载','Load'),'middle');label(116,179,language('共地','GND'));
      line('M270 31H354L346 26M354 31L346 36',rust);label(254,37,'I','end',rust);break
    }
    case '03-buck':{
      name=language('同步降压功率级','Synchronous buck power stage');
      line('M39 76H85M125 76H189V114M189 154V187H423V149M189 76H231M295 76H423V107M344 76V124M344 134V187M266 187V206');
      line('M85 76H125',green);pin(85,76);pin(125,76);choose(189,134,90);coil(263,76);capacitor(344,129,green);resistor(423,128,true);
      dot(189,76);dot(344,76);dot(344,187);dot(266,187);pin(39,76);earth(266,206);
      label(39,54,'Vin');label(105,35,language('高边','High side'));label(166,141,language('低边','Low side'),'end');
      label(189,55,'SW','middle',rust);label(263,47,'L','middle',green);label(423,55,'Vout');label(319,135,'C','end',green);label(450,133,'R');label(88,202,'D ≈ Vout/Vin','middle',green);break
    }
    case '03-boost':{
      name=language('二极管整流升压功率级','Boost power stage with diode rectification');
      line('M39 76H83M147 76H248M270 76H423V107M423 149V187H189V154M189 114V76M344 76V124M344 134V187M266 187V206');
      choose(189,134,90);coil(115,76);diode(259,76,0,rust);capacitor(344,129,green);resistor(423,128,true);
      dot(189,76);dot(344,76);dot(344,187);dot(266,187);pin(39,76);earth(266,206);
      label(39,54,'Vin');label(115,47,'L','middle',green);label(189,55,'SW');label(259,47,language('整流管','Diode'),'middle',rust);
      label(423,55,'Vout');label(319,135,'C','end',green);label(450,133,'R');label(167,141,language('开关','Switch'),'end');label(105,202,'Vout ≈ Vin/(1 − D)','middle',green);break
    }
    case '03-backfeed':{
      name=language('上拉电阻与输入保护结的倒供电通路','Back-powering through a pull-up and input clamp');
      line('M70 46V82M70 124V148H250V110M250 88V46H418M250 46H201M161 46H141');
      resistor(70,103,true);diode(250,99,-90,rust);choose(181,46);pin(70,46);pin(141,46);pin(418,46);
      dot(250,46);dot(250,148);line('M250 148H344');pin(344,148);
      label(70,29,'3.3 V');label(87,110,'4.7 kΩ','start');label(418,29,'VDD');label(180,78,language('关断','Off'));
      label(276,105,language('保护结','Input clamp'),'start',rust);label(361,154,'GPIO','start');
      line('M122 177H215L207 172M215 177L207 182M222 130V97L217 105M222 97L227 105',rust);
      label(240,213,language('信号线向已关断的电源轨供电','Signal path back-powers the disabled rail'),'middle',rust);break
    }
    default:return '';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+name+'" viewBox="0 0 480 228" width="100%" style="display:block;height:auto" fill="none" stroke="'+ink+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'+g+'</svg>'
}
;
function senseFigure(id,en){
  const ink='#263e43',m='#00776a',o='#b4582d',p='#e6f2ef',w='#ffffff',faint='#aac3bd';
  const say=(zh,us)=>en?us:zh;
  let s='';
  const line=(a,b,c,d,color=ink,t=2,dash='')=>{s+='<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+t+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'};
  const path=(d,color=ink,t=2,fill='none')=>{s+='<path d="'+d+'" stroke="'+color+'" stroke-width="'+t+'" fill="'+fill+'" stroke-linejoin="round"/>'};
  const box=(x,y,b,h,fill=w,color=ink,r=5)=>{s+='<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+color+'" stroke-width="1.8"/>'};
  const circ=(x,y,r,fill=w,color=ink)=>{s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+color+'" stroke-width="2"/>'};
  const txt=(x,y,text,color=ink,anchor='middle',bold=false)=>{s+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+color+'" font-weight="'+(bold?600:400)+'">'+text+'</text>'};
  const arr=(x1,y1,x2,y2,c=ink,t=2)=>{
    const a=Math.atan2(y2-y1,x2-x1),dx=8*Math.cos(a),dy=8*Math.sin(a);
    line(x1,y1,x2,y2,c,t);path('M'+(x2-dx+dy*.5)+' '+(y2-dy-dx*.5)+'L'+x2+' '+y2+'L'+(x2-dx-dy*.5)+' '+(y2-dy+dx*.5),c,t);
  };
  const head=(x,y,label)=>txt(x,y,label,ink,'middle',true);
  if(id==='04-accel'){
    for(let i=0;i<2;i++){
      const x=120+240*i,g=x-22*i;
      head(x,24,i?say('外壳向右加速','Case accelerates →'):say('水平轴无加速','No horizontal acceleration'));
      box(x-101,45,202,115,w,ink,7);
      line(x-72,74,x-72,132,ink,6);line(x+72,74,x+72,132,ink,6);
      for(const y of [51,154]){
        let a='M'+x+' '+y;
        for(let k=1;k<=8;k++){a+='L'+(x+(g-x)*k/8+((k===8)?0:k%2?6:-6))+' '+(y+(y<100?1:-1)*k*3)}
        path(a,ink,1.8);
      }
      box(g-32,75,64,55,p,m,2);txt(g,109,say('质量块','Mass'),m);
      for(const side of [-1,1]){
        const l=x+side*69,r=g+side*35;
        line(l,103,r,103,i?o:m,2);
        line(l,97,l,109,i?o:m,1.8);line(r,97,r,109,i?o:m,1.8);
      }
      txt(x,191,i?say('左间隙变小，右间隙变大','Left gap ↓   Right gap ↑'):say('左右电容相等','Equal capacitance'),i?o:m);
    }
  }else if(id==='04-magheading'){
    arr(44,152,444,152);arr(44,152,44,16);
    txt(455,158,'X');txt(25,25,'Y');
    arr(44,152,369,152,m,4);arr(369,150,369,87,o,3);
    arr(44,152,369,87,ink,3);
    txt(202,181,say('水平参考 25 µT','Reference 25 µT'),m);
    txt(408,124,'5 µT',o);
    txt(257,69,say('干扰后的磁场方向','Field with interference'),ink);
    path('M181 152 A137 137 0 0 0 178.34 125.13',o,2.8);
    txt(225,143,'11.3°',o);
    txt(240,209,say('侧向干扰角 = atan(5/25)','Heading error = atan(5/25)'),ink);
  }else if(id==='04-quadrature'){
    for(let j=0;j<5;j++){
      const x=47+j*82;line(x,44,x,174,faint,1.2,'4 5');
      txt(x+41,29,['00','01','11','10','00'][j],ink,'middle',true);
    }
    txt(23,75,'A',m);txt(23,144,'B',o);
    path('M47 93H211V48H375V93H457',m,3.5);
    path('M47 162H129V117H293V162H457',o,3.5);
    for(let i=1;i<5;i++){const x=47+i*82;circ(x,i%2?139:70,4,w,i%2?o:m)}
    arr(62,185,446,185,ink);txt(250,210,say('一个信号周期，四次跳变','One signal cycle, four transitions'));
  }else if(id==='05-hbridge'){
    for(let j=0;j<2;j++){
      const x=121+238*j,l=x-66,r=x+66;
      head(x,23,j?say('双低边制动','Low-side brake'):say('对角导通','Forward drive'));
      line(l,46,r,46);line(l,171,r,171);
      txt(x,41,'V+');txt(x,191,'GND');
      for(let side=0;side<2;side++){
        let z=side?r:l;
        line(z,46,z,57);line(z,86,z,131);line(z,160,z,171);
        for(let row=0;row<2;row++){
          let on=j?row===1:side===row,y=row?131:57;
          line(z,y,z+(on?0:16),y+29,on?m:ink,on?4:2);
          circ(z,y,2.6,w,on?m:ink);circ(z,y+29,2.6,w,on?m:ink);
        }
      }
      line(l,109,r,109,ink);circ(x,109,21,w,ink);txt(x,115,'M',ink);
      if(!j){arr(l+6,109,x-27,109,m,3);arr(x+27,109,r-5,109,m,3)}
      else {txt(l-7,114,'0',m,'end');txt(r+8,114,'0',m,'start')}
    }
    txt(240,215,say('绿色实线表示闭合开关','Green vertical segments = closed switches'),m);
  }else if(id==='05-deadtime'){
    for(const x of [166,333]){
      box(x,38,32,129,'#f9e7dc','none',0);
      line(x,31,x,168,o,1.4,'4 4');line(x+32,31,x+32,168,o,1.4,'4 4');
      txt(x+16,23,say('死区','Dead time'),o);
    }
    txt(55,72,say('上管','High'),m);
    txt(55,144,say('下管','Low'),ink);
    path('M96 44H166V89H365V44H456',m,3.5);
    path('M96 158H198V113H333V158H456',ink,3.5);
    arr(96,182,455,182);
    txt(257,208,say('两管均关断后才允许互补管开启','Both switches are off during each gap'));
  }else if(id==='05-rcservo'){
    for(let i=0;i<2;i++){
      const y=73+i*90,x=42+(i+1)*20;
      path('M19 '+y+'H42V'+(y-34)+'H'+x+'V'+y+'H442V'+(y-34)+'H461',i?o:m,3.5);
      line(x+4,y-24,x+23,y-24,faint,1.5);txt(x+29,y-18,i?'2.0 ms':'1.0 ms',i?o:m,'start',true);
    }
    line(42,18,42,191,faint,1.2,'4 4');line(442,18,442,191,faint,1.2,'4 4');
    arr(242,187,42,187);arr(242,187,442,187);
    txt(242,212,say('相同周期 20 ms，指令脉宽不同','Same 20 ms period, different pulse widths'));
  }else if(id==='05-foc'){
    const cx=88,cy=173;
    arr(cx,cy,278,cy,faint);arr(cx,cy,cx,12,faint);txt(286,179,'α');txt(68,25,'β');
    arr(cx,cy,278,78,m,2.5);txt(289,79,'d',m);
    arr(cx,cy,17,31,o,2.5);txt(13,21,'q',o);
    line(218,108,183,38,m,1.8,'4 4');line(53,103,183,38,o,1.8,'4 4');
    arr(cx,cy,218,108,m,4);arr(cx,cy,53,103,o,4);arr(cx,cy,183,38,ink,3.2);
    txt(194,33,'i',ink);
    path('M143 173 A55 55 0 0 0 137.19 148.4',ink,1.7);txt(171,163,'θe');
    txt(310,58,say('d 轴沿磁链','d along flux'),m,'start',true);
    txt(310,93,say('q 轴垂直磁链','q across flux'),o,'start',true);
    txt(310,132,say('i 为电流矢量','i is the current'),ink,'start');
    txt(310,156,say('θe 为电角度','θe is electrical'),ink,'start');
    if(en)txt(310,178,'angle',ink,'start');
    txt(240,211,say('把定子电流投影到转子坐标系','Project stator current onto the rotor axes'));
  }else if(id==='06-spectrum'){
    const x=k=>68+(k-20)*34;
    const h=122,base=167;
    for(let i=0;i<11;i++){
      const k=20+i;
      let v=Math.abs(Math.sin(Math.PI*(k-25.5))/(256*Math.sin(Math.PI*(k-25.5)/256)));
      box(x(k)+1,base-v*h,10,v*h,o,'none',1);
      if(k===25)box(x(k)-11,base-h,10,h,m,'none',1);
      if(i%2===0||k===25)txt(x(k),189,String(k*4));
    }
    line(44,44,44,base);line(44,base,438,base);
    txt(34,51,'1',ink,'end');txt(34,173,'0',ink,'end');
    box(64,11,14,14,m,'none',2);txt(86,24,'100 Hz',ink,'start');
    box(213,11,14,14,o,'none',2);txt(235,24,'102 Hz',ink,'start');
    txt(453,24,'Δf = 4 Hz',ink,'end');
    txt(240,214,say('复正弦，矩形窗，频率（Hz）','Complex tone, rectangular window, Hz'));
  }else if(id==='07-windup'){
    const X=t=>75+45*t;
    line(75,35,75,174);line(75,174,447,174);
    for(let i=0;i<=2;i++){let y=174-66*i;txt(64,y+5,(100*i)+'%',ink,'end');if(i)line(75,y,435,y,faint,1,'4 4')}
    for(let i=0;i<=8;i+=2){txt(X(i),195,i+' s')}
    line(X(4),32,X(4),174,faint,1.6,'4 4');
    path('M75 174L165 108L255 42L435 174',o,3);
    path('M75 174L165 108H255L345 174H435',m,3);
    txt(51,22,say('积分项','I term'),ink);txt(255,22,say('误差反向','Error reverses'),ink);
    txt(140,65,say('无限制','No limit'),o);
    txt(394,97,say('限幅 100%','Limit 100%'),m);
    txt(255,216,say('示例积分斜率为每秒 ±50 个百分点','Example slope ±50 percentage points/s'));
  }else if(id==='07-cascade'){
    const starts=[10,125,240,355],labels=[say('位置环','Position'),say('速度环','Velocity'),say('电流环','Current'),say('电机','Motor')];
    const units=[say('转速','Speed'),say('电流','Current'),say('电压','Voltage')];
    for(let i=0;i<4;i++){
      const x=starts[i];
      box(x,50,89,43,i===3?w:p,i===3?ink:m);
      head(x+44.5,77,labels[i]);
      if(i<3){arr(x+89,71,x+112,71,ink);txt(x+102,28,units[i],ink)}
    }
    line(444,71,462,71);line(462,71,462,193);
    for(let j=0;j<3;j++){
      const x=starts[2-j]+44.5,y=124+34*j;
      line(462,y,x,y,m);arr(x,y,x,96,m);
      circ(462,y,2.5,m,m);
      txt((x+462)/2,y-6,[say('电流反馈','Current feedback'),say('速度反馈','Velocity feedback'),say('位置反馈','Position feedback')][j],m);
    }
  }else if(id==='04-thermal'){
    for(let k=0;k<2;k++){
      const x=72+k*236;
      txt(x,22,'3.3 V');line(x,28,x,179);
      box(x-14,40,28,43,w,ink,1);
      txt(x+23,68,'10 kΩ',ink,'start');
      circ(x,101,3.2,m,m);arr(x,101,x+65,101,m);
      txt(x+71,107,k?'1.10 V':'1.65 V',m,'start',true);
      box(x-14,120,28,43,p,m,1);
      line(x-22,163,x+21,119,o,2.3);
      txt(x+23,148,k?'NTC 5 kΩ':'NTC 10 kΩ',ink,'start');
      line(x-17,179,x+17,179);line(x-11,184,x+11,184);line(x-6,189,x+6,189);
      txt(x+41,213,k?say('升温后','Warmer'):say('初始温度','Initial temperature'));
    }
  }else if(id==='07-kalman'){
    txt(44,24,say('预测','Prediction'),m,'start',true);
    txt(437,24,say('测量','Measurement'),o,'end',true);
    for(let j=0;j<2;j++){
      const y=86+j*91,x=j?240:348;
      line(60,y,420,y,ink,2);circ(60,y,6,m,m);circ(420,y,6,o,o);
      arr(68,y-12,x-6,y-12,m,2);
      circ(x,y,6,w,ink);
      txt(60,y+27,'10 m',m);txt(420,y+27,'12 m',o);
      txt(x,y+27,j?'11 m':'11.6 m',ink,'middle',true);
      txt(239,y-29,j?'P = 4, R = 4, K = 0.5':'P = 4, R = 1, K = 0.8');
    }
  }else if(id==='06-rc'){
    for(let j=0;j<2;j++){
      const x=240*j;
      head(x+120,23,j?say('高通','High-pass'):say('低通','Low-pass'));
      txt(x+25,56,say('输入','In'));txt(x+212,56,say('输出','Out'));
      line(x+27,75,x+70,75);line(x+123,75,x+212,75);
      circ(x+25,75,3,w);circ(x+215,75,3,m,m);circ(x+159,75,2.8,m,m);
      line(x+159,75,x+159,100);line(x+159,145,x+159,163);
      if(!j){
        box(x+70,63,53,24,p,m,0);txt(x+96.5,53,'R',m);
        line(x+159,100,x+159,115);line(x+159,129,x+159,145);
        line(x+137,115,x+181,115,o,3);line(x+137,129,x+181,129,o,3);
        txt(x+115,128,'C',o);
      }else{
        line(x+70,75,x+90,75);line(x+104,75,x+123,75);
        line(x+90,55,x+90,95,o,3);line(x+104,55,x+104,95,o,3);
        txt(x+97,49,'C',o);
        box(x+147,100,24,45,p,m,0);txt(x+125,129,'R',m);
      }
      line(x+142,163,x+176,163);line(x+148,169,x+170,169);line(x+154,175,x+164,175);
      txt(x+120,206,j?say('直流稳态输出为零','DC output vanishes'):say('理想空载时通过直流','Passes DC unloaded'),j?o:m);
    }
    line(240,20,240,208,faint,1.2,'4 5');
  }else if(id==='04-current'){
    txt(30,25,'ACS712  ±5 A',ink,'start',true);
    txt(450,25,say('典型斜率 185 mV/A','Typical slope 185 mV/A'),m,'end');
    const X=i=>258+72*i,Y=i=>111-22*i;
    line(95,42,95,177,ink,1.7);line(95,177,454,177,ink,1.7);
    for(const i of [-2,0,2]){
      line(95,Y(i),X(i),Y(i),faint,1.4,'5 4');
      line(X(i),Y(i),X(i),177,faint,1.4,'5 4');
      txt(84,Y(i)+6,(2.50+i*0.185).toFixed(2)+' V',ink,'end');
      txt(X(i),203,['−2 A','0 A','+2 A'][i/2+1],ink);
    }
    line(X(-2.2),Y(-2.2),X(2.5),Y(2.5),m,3.3);
    for(const i of [-2,0,2])circ(X(i),Y(i),4.3,i?m:o,i?m:o);
    txt(250,83,say('零电流偏置','Zero-current offset'),o);
    arr(251,90,257,103,o,1.7);
  }else{return ''}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 224" role="img" font-family="Arial, PingFang SC, sans-serif" font-size="17"><rect width="480" height="224" fill="#fff"/>'+s+'</svg>';
}
;
function systemFigure(id,en) {
  const ink='#263e43', teal='#00776a', rust='#b4582d', pale='#e6f2ef', light='#a3beb8', white='#ffffff';
  let out='';
  const L=(cn,us)=>en?us:cn;
  function line(d,c=ink,w=2.3,dash='') {
    out+='<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  }
  function txt(x,y,s,c=ink,size=17,anchor='middle',weight=500) {
    out+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-family="Arial,PingFang SC,Microsoft YaHei,sans-serif" font-weight="'+weight+'" fill="'+c+'">'+s+'</text>';
  }
  function box(x,y,w,h,fill=pale,stroke='none',rad=4){
    out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2"/>';
  }
  function dot(x,y,c=ink,r=3.4){out+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';}
  function gnd(x,y){line('M'+x+' '+y+'v6m-11 0h22m-18 5h14m-10 5h6');}
  function res(x,y,v=false){box(x-(v?6:21),y-(v?21:6),v?12:42,v?42:12,white,ink,0);}
  function guide(x,top,bot){line('M'+x+' '+top+'V'+bot,light,1.2,'4 4');}
  function arrow(x1,x2,y,c=teal){
    const d=x1<x2?1:-1;
    line('M'+x1+' '+y+'H'+x2+'m'+(-d*8)+' -5l'+(d*8)+' 5l'+(-d*8)+' 5',c,2.3);
  }
  function wave(bits,x,w,top,bottom,c=teal) {
    let d='M'+x+' '+(bits[0]==='1'?top:bottom);
    for(const bit of bits)d+='V'+(bit==='1'?top:bottom)+'h'+w;
    line(d,c,2.8);
  }
  switch(id) {
    case '08-gpio': {
      for(const x of [80,307]){
        const pp=x===80;
        txt(x+38,22,pp?L('推挽输出','Push-pull'):L('开漏输出','Open-drain'),teal,18,'middle',600);
        txt(x,49,'VDD');line('M'+x+' 55v58h109M'+x+' 113v14m0 25v14');
        if(pp){dot(x,72,teal);dot(x,96,teal);line('M'+x+' 72V96',teal,4);}
        else {res(x,81,true);txt(x+24,87,L('外部上拉','Pull-up'),ink,17,'start');}
        line('M'+x+' 128V152',white,5);dot(x,127);dot(x,152);line('M'+x+' 152l-16 -22',rust,2.7);
        dot(x,113);dot(x+109,113,teal);txt(x+78,137,'OUT',teal);
        gnd(x,166);txt(x+37,209,pp?L('主动输出高电平','Actively driven high'):L('释放后由电阻拉高','Released, pulled high'));
      }
      line('M239 36V180',light,1.3);
      break;
    }
    case '08-adc': {
      txt(78,26,L('等效源阻抗','Source R'));txt(215,26,L('采样开关','Sample switch'));txt(379,26,L('保持电容','Hold capacitor'));
      line('M22 75H190M237 75H412M336 75V117M313 117H359M313 127H359M336 127V150');
      dot(22,75);res(92,75);dot(190,75);dot(237,75);dot(336,75);line('M190 75L229 51',rust,3);
      gnd(336,150);txt(22,104,'Vin',teal,17,'start');txt(92,57,'50 kΩ');txt(373,123,'10 pF',teal,17,'start');
      box(393,52,72,46,pale,teal);txt(429,81,'ADC',teal,18);
      line('M28 176V122M28 176H255',ink,1.5);line('M28 176C42 142 65 130 90 126S158 122 245 122',teal,2.6);
      line('M28 122H249',light,1,'4 4');txt(167,160,L('充电趋稳','Settling'),teal);
      txt(241,208,L('忽略开关电阻，时间常数为 0.5 μs','Negligible switch resistance, RC = 0.5 µs'));
      break;
    }
    case '08-clocks': {
      txt(240,25,L('同一时基下的二分频与四分频','Divide-by-two and divide-by-four timing'),teal,18,'middle',600);
      for(let i=0;i<=8;i++)guide(110+i*42,40,178);
      ['8 MHz','4 MHz','2 MHz'].forEach((s,i)=>{
        const k=2**i;
        const y=48+49*i;
        txt(88,y+19,s,ink,17,'end');
        const a=110-21;line('M'+a+' '+(y+24)+'H110',i===0?ink:teal,2.8);
        wave(('1'.repeat(k)+'0'.repeat(k)).repeat(8/k),110,21,y,y+24,i===0?ink:teal);
        line('M110 '+(y+24)+'V'+y,i===0?ink:teal,2.8);
      });
      line('M110 187v8H446v-8',rust,1.9);txt(278,215,'1 µs',rust);break;
    }
    case '08-dac': {
      txt(237,24,L('50% 占空比，0 至 3.3 V','50% duty cycle, 0 to 3.3 V'),teal,18,'middle',600);
      txt(78,53,'3.3 V',ink,17,'end');txt(78,93,'1.65 V',rust,17,'end');txt(78,131,'0 V',ink,17,'end');
      wave('10'.repeat(7),92,26,48,126);
      line('M92 87H456',rust,2,'6 4');
      let d='M92 91';
      for(let x=92;x<456;x+=52)d+='q13 -5 26 -8q13 5 26 8';
      line(d,ink,2);
      line('M30 159H64',teal,3);txt(73,165,L('脉宽调制','PWM'),ink,17,'start');
      line('M175 159H208',rust,2,'5 3');txt(217,165,L('平均','Mean'),ink,17,'start');
      line('M309 159H342',ink,2.5);txt(350,165,L('低通后','Filtered'),ink,17,'start');
      txt(239,204,L('稳态示意，滤波后的纹波已放大','Steady state with exaggerated ripple'));break;
    }
    case '09-uart': {
      txt(240,25,L('发送 0x55，低位在前','Sending 0x55, least significant bit first'),teal,18,'middle',600);
      box(50,40,38,114,'#f9ede4');box(392,40,38,114,'#f9ede4');
      for(let i=0;i<=10;i++)guide(50+38*i,40,157);
      const bits='0101010101';
      for(let i=0;i<10;i++){
        const x=69+38*i,c=i===0||i===9?rust:ink;
        txt(x,61,i===0?L('起','ST'):i===9?L('停','SP'):'D'+(i-1),c);
        txt(x,148,bits[i],c);
      }
      wave('1'+bits+'1',12,38,80,120);
      line('M50 164v7H430v-7',rust,1.8);txt(240,200,L('115200 波特，8N1 一帧约 86.8 μs','115200 baud, 8N1 frame ≈ 86.8 µs'));break;
    }
    case '09-i2c': {
      txt(240,23,L('七位地址 0x68，写操作与应答','7-bit address 0x68, write and ACK'),teal,18,'middle',600);
      box(380,33,36,131,pale);
      txt(59,70,'SCL',ink,17,'end');txt(59,133,'SDA',ink,17,'end');
      let clk='M70 47H92V78',sd='M70 107H80V140';
      const bits='110100000';
      for(let i=0;i<9;i++){
        const x=110+i*36;
        guide(x,40,151);
        clk+='H'+(x-9)+'V47h18V78';
        sd+='H'+(x-15)+'V'+(bits[i]==='1'?107:140);
        txt(x,101,i===8?'A':bits[i],i>6?rust:ink);
      }
      line(clk+'H425V47H462',ink,2.5);line(sd+'H442V107H462',teal,2.7);
      dot(80,107,rust);dot(442,107,rust);txt(80,182,L('起始','Start'),rust);
      line('M111 153v7H326v-7',teal,1.8);txt(219,184,L('地址 1101000','Address 1101000'),teal);
      txt(362,182,L('写','W'),rust);txt(402,182,'ACK',rust);txt(452,182,L('停','Stop'),rust);
      txt(240,211,L('第九拍由接收方拉低 SDA','Receiver holds SDA low on clock 9'));break;
    }
    case '09-spi': {
      txt(240,25,L('模式 0，空闲低，上升沿采样','Mode 0, idle low, sample on rising edges'),teal,18,'middle',600);
      txt(65,61,'CS',ink,17,'end');txt(65,114,'SCK',ink,17,'end');txt(65,171,'MOSI',ink,17,'end');
      line('M77 39H90V67H442V39H463');
      let clk='M77 121H110';
      const bits='10100110';
      for(let i=0;i<8;i++){
        const x=110+42*i;
        guide(x,79,181);
        clk+='V90h21V121h21';
      }
      line(clk+'H463',ink);
      wave(bits,89,42,146,177);
      for(let i=0;i<8;i++){const x=110+42*i;dot(x,bits[i]==='1'?146:177,rust,4);txt(x,204,'D'+(7-i),ink);}
      break;
    }
    case '09-can': {
      txt(240,24,L('高速 CAN，干线两端各接一个终端','High-speed CAN, one terminator at each end'),teal,18,'middle',600);
      line('M62 57H418',teal,3.2);line('M62 131H418',rust,3.2);
      for(const x of [62,418]){line('M'+x+' 57V131');res(x,94,true);dot(x,57,teal);dot(x,131,rust);}
      txt(52,100,'120 Ω',ink,17,'end');txt(427,100,'120 Ω',ink,17,'start');
      txt(176,50,'CANH',teal);txt(176,121,'CANL',rust);
      for(const x of [125,240,355]){
        line('M'+(x-12)+' 57V124m0 14V164M'+(x+12)+' 131V164');
        line('M'+(x-12)+' 124c10 0 10 14 0 14',white,6);
        line('M'+(x-12)+' 124c10 0 10 14 0 14',ink,2);
        dot(x-12,57,teal);dot(x+12,131,rust);
        box(x-49,164,98,39,pale,teal);txt(x,190,L('节点','Node')+' '+(1+(x-125)/115));
      }
      break;
    }
    case '09-rs485': {
      txt(240,26,L('半双工发送，最后一个字节','Half-duplex transmit, final byte'),teal,18,'middle',600);
      box(365,46,30,127,'#f9ede4');guide(365,44,178);guide(395,44,178);
      txt(55,81,'DE',ink,18,'end');txt(55,146,'TX',ink,18,'end');
      line('M70 97H84V62H416V97H460',teal,2.8);
      line('M70 120H95V155H125V120H155V155H185V120H215V155H245V120H275V155H305V120H335V155H365V120H458',ink,2.8);
      dot(416,62,rust,4);line('M416 107V176',rust,1.5,'3 4');
      txt(226,189,L('8 个数据位','8 data bits'));line('M125 166v4H365v-4',ink,1.5);
      txt(380,53,L('停','Stop'),rust);txt(240,213,L('停止位发完后再释放 DE','Release DE after the stop bit ends'),rust);
      break;
    }
    case '11-returnpath': {
      for(const n of [0,1]){
        const x=12+232*n;
        box(x,43,218,126,pale);
        txt(x+109,28,n?L('参考平面开槽','Slotted plane'):L('连续参考平面','Continuous plane'),teal,18,'middle',600);
        if(n)box(x+98,43,22,86,white,'none',0);
        arrow(x+15,x+200,75);
        if(n){line('M'+(x+200)+' 100H'+(x+145)+'V145H'+(x+73)+'V100H'+(x+16),rust,2.7);arrow(x+71,x+16,100,rust);}
        else arrow(x+200,x+15,100,rust);
        dot(x+15,75,teal);dot(x+200,100,rust);line('M'+(x+15)+' 78V97M'+(x+200)+' 78V97',ink,1.6);
      }
      arrow(27,63,196);txt(72,202,L('信号走线','Signal trace'),teal,17,'start');
      arrow(273,237,196,rust);txt(281,202,L('主要回流路径','Main return path'),rust,17,'start');break;
    }
    case '11-probe': {
      txt(240,24,L('同一测点，不同接地引线','Same test point, different ground leads'),teal,18,'middle',600);
      line('M30 45V161H458',ink,1.7);
      line('M33 144H105C109 144 109 84 122 84H450',teal,3);
      line('M33 144H105C110 144 107 38 130 38C151 38 148 116 169 116S188 62 207 62S228 99 245 99S265 74 283 74S303 90 321 90S340 80 359 80S377 87 395 87S421 84 449 84',rust,2.4);
      line('M21 189H47',rust,2.8);txt(54,195,L('长地线振铃','Long lead, ringing'),rust,17,'start');
      line('M251 189H277',teal,2.8);txt(284,195,L('短接地弹簧','Ground spring'),teal,17,'start');break;
    }
    case '11-harness': {
      txt(240,24,L('供电与回线都产生压降','Voltage drops in feed and return'),teal,18,'middle',600);
      line('M73 92V58H408V157H73V124');
      res(239,58);res(239,157);res(408,107,true);
      line('M53 92H93M62 103H84M53 114H93M62 124H84');txt(42,94,'+',ink,18);txt(42,130,'−',ink,18);
      txt(19,115,'5 V',ink,17,'start');txt(239,46,'0.1 Ω');txt(239,185,'0.1 Ω');
      txt(393,113,L('负载 4.6 V','Load 4.6 V'),teal,17,'end');
      arrow(100,169,83);txt(134,109,'2 A',teal);arrow(169,100,137,rust);
      txt(240,211,L('总压降 0.4 V，线束损耗 0.8 W','Total drop 0.4 V, harness loss 0.8 W'));
      break;
    }
    case '11-instruments': {
      txt(240,25,L('采样间隔 100 ns，脉宽 30 ns','100 ns sample period, 30 ns pulse'),teal,18,'middle',600);
      for(let i=0;i<6;i++){const x=50+i*76;guide(x,44,158);txt(x,182,100*i+'',ink);}
      line('M24 119H233V60H256V119H455',teal,2.8);
      for(let i=0;i<6;i++){const x=50+i*76;dot(x,119,rust,4.5);txt(x,147,'0',rust);}
      txt(246,50,'30 ns',teal);
      txt(240,211,L('时间（ns） · 所有采样点均为低','Time (ns) · All samples read low'));break;
    }
    default: return '';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="100%" role="img">'+out+'</svg>';
}
;
function swFigure(id,en) {
  const T='#00776a',I='#263e43',R='#b4582d',P='#e6f2ef',O='#fae8dc',G='#acc5c1',W='#ffffff';
  let s='';
  const l=(z,e)=>en?e:z;
  function txt(x,y,t,c=I,n=17){s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+n+'" font-weight="500" font-family="Arial,PingFang SC,Microsoft YaHei,sans-serif">'+t+'</text>';}
  function box(x,y,w,h,c=P,stroke='none'){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="1.5"/>';}
  function p(d,c=I,w=2,dash=''){s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-dasharray="'+(dash||'none')+'"/>';}
  function dot(x,y,c=T,r=4){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';}
  function arrow(x,y,w,c=T){p('M'+x+' '+y+'h'+w+'m-7 -5l7 5l-7 5',c);}
  function down(x,y,h,c=T){p('M'+x+' '+y+'v'+h+'m-5 -7l5 7l5 -7',c);}
  function title(z,e){txt(240,23,l(z,e),T,18);}
  function guide(x,a,b,c=G){p('M'+x+' '+a+'V'+b,c,1.4,'4 4');}
  switch(id){
    case '12-oled':{
      title('128 × 64 像素，分为 8 页','128 × 64 pixels in 8 pages');
      for(let j=0;j<8;j++){box(24,41+j*18,288,18,j%2?W:P,G);}
      box(114,77,36,36,T);
      p('M151 77H340M151 113H340',R,1.6,'4 4');
      txt(389,66,l('更新区域','Update'),R);
      txt(390,101,'16 × 16',R,18);txt(389,137,'32 B',T,19);
      txt(168,209,l('整屏 1,024 B','Full screen 1,024 B'));break;
    }
    case '12-tft':{
      title('两块 20 行缓冲区交替使用','Alternating two 20-row buffers');
      box(17,40,114,152,W,I);for(let i=0;i<16;i++)box(18,41+i*9.4,112,8.5,i<2?[T,R][i]:P);
      for(let i=0;i<2;i++){let y=67+i*55;txt(168,y+5,i?'B':'A',i?R:T,19);for(let k=0;k<3;k++){
        let send=(k+i)%2===0;
        box(189+89*k,y-18,86,37,send?P:O);
        txt(232+89*k,y+6,send?'DMA':l('绘制','Draw'),send?T:R);
      }}
      arrow(189,161,263);txt(317,196,'2 × 9,600 B = 19,200 B');break;
    }
    case '12-keypad':{
      title('三键闭合，第四角产生鬼键','Three closures create a ghost key');
      let pts=[[110,64],[322,64],[110,146],[322,146]];
      p('M110 41V174M322 41V174M48 64H418M48 146H418',G,3);
      p('M322 41V64H110V146H418',T,4);
      for(let [x,y] of pts.slice(0,3))dot(x,y,T,8);
      dot(322,146,W,11);p('M315 139l14 14M315 153l14 -14',R,3);
      txt(28,70,'R0');txt(28,152,'R1');txt(110,201,'C0');txt(322,201,'C1');
      txt(218,109,l('绕行导电路径','Indirect path'),T);txt(399,129,l('未按下','Open'),R);txt(391,52,l('驱动低','Low'),T);break;
    }
    case '12-nor':{
      title('256 B 页边界，从偏移 250 写 20 B','20 B from offset 250 across 256 B pages');
      for(let i=0;i<24;i++){let x=24+18*i;box(x,83,(i<2||i>=22)?17:18,41,i<2||i>=22?P:i<8?T:R);}
      guide(168,33,162,I);txt(99,58,l('第 1 页','Page 1'));txt(320,58,l('第 2 页','Page 2'));
      txt(114,110,'6 B',W,19);txt(294,110,'14 B',W,19);
      txt(69,149,'250');txt(188,149,'256');txt(411,149,'269');
      txt(238,199,l('两次页编程，第二次从下一页开头写','Two writes, second starts at the new page'));break;
    }
    case '13-lifetime':{
      title('异步发送与局部数组的存储期','Asynchronous send and local array lifetime');
      box(202,48,182,115,O);guide(202,34,169,R);guide(384,34,169,R);
      txt(57,74,l('局部数组','Array'));txt(57,139,'DMA');
      box(112,54,90,28,T);box(152,119,232,28,I);
      txt(294,79,l('数组已失效','Lifetime ended'),R);txt(268,140,l('读取缓冲区','Reading buffer'),W);
      down(152,85,28);txt(110,109,l('提交','Submit'),T);txt(202,188,l('函数返回','Return'),R);
      txt(384,188,l('传输完成','Done'),R);arrow(82,207,370);break;
    }
    case '13-memory':{
      title('启动时复制初值并清零静态区','Startup copies initial values and zeros BSS');
      txt(60,73,'Flash');txt(60,163,'RAM');
      box(105,47,229,42,P);box(334,47,120,42,T);
      txt(219,73,l('代码和常量 80 KiB','Code + const 80 KiB'));txt(394,73,'.data 4 KiB',W);
      box(105,137,229,42,O);box(334,137,120,42,T);txt(219,163,'.bss 12 KiB',R);txt(394,163,'.data 4 KiB',W);
      down(394,90,43);txt(354,120,l('复制','Copy'),T);txt(184,120,l('清零','Zero'),R);down(219,97,35,R);
      txt(240,207,'Flash 84 KiB     /     RAM 16 KiB');break;
    }
    case '13-parser':{
      title('重复前缀，保留第二个 AA','Repeated prefix, keep the second AA');
      ['AA','AA','55','…','…'].forEach((a,i)=>{box(34+i*61,45,57,38,i===0?O:i<3?T:P);txt(62+i*61,70,a,i===0?R:i<3?W:I,19);});
      p('M95 91v8H213v-8',T);txt(154,121,l('同步字','Sync'),T);
      arrow(349,65,84);box(27,138,105,41,T);box(134,138,243,41,P);box(379,138,77,41,O);
      txt(79,164,l('头 4 B','Hdr 4 B'),W);txt(255,164,l('正文最多 128 B','Payload ≤ 128 B'));txt(417,164,'2 B',R);
      txt(240,208,l('最大帧长 134 B','Maximum frame 134 B'));break;
    }
    case '14-scheduling':{
      title('单核最坏响应时间 770 µs','Single-core worst-case response, 770 µs');
      for(let i=0;i<3;i++){txt(58,64+i*47,[l('高优先级','High'),l('资源阻塞','Blocking'),l('本任务','Task')][i]);}
      for(let t of [0,400,770]){let x=113+t*.43;guide(x,36,174);txt(x,194,t+'');}
      box(113,42,43,31,R);box(285,42,43,31,R);box(156,89,129,31,O);box(328,89,21.5,31,O);box(349.5,136,94.6,31,T);
      txt(134,64,'100',W);txt(306,64,'100',W);txt(220,111,'300',R);txt(382,111,'+50',R);txt(397,158,'220',W);
      txt(241,210,l('时间（µs）','Time (µs)'));break;
    }
    case '14-ring':{
      title('256 槽环形缓冲，跨界读取 12 字节','256-slot ring, 12 bytes across wrap');
      const x=31;
      for(let i=0;i<16;i++){box(x+26*i,82,24,37,i<2||i>13?P:i<8?T:R);}
      guide(238,57,145);txt(238,50,l('回绕','Wrap'),I);txt(107,70,'tail = 250',T);txt(399,70,'head = 6',R);
      down(93,72,9);down(407,72,9,R);txt(95,144,'250');txt(220,144,'255');txt(252,144,'0');txt(380,144,'5');txt(432,144,'7');
      p('M83 156v8H393v-8',T);txt(240,199,'6 B + 6 B = 12 B',T,19);break;
    }
    case '15-bootchain':{
      title('内核展开区域与设备树地址冲突','Kernel expansion overlaps the device tree');
      box(42,75,393,62,P,T);box(238,75,19,62,R);guide(238,64,157,R);
      txt(119,111,l('内核映像','Kernel image'));txt(341,111,'32 MiB',T,19);
      txt(237,58,'DTB  0x81000000',R);
      txt(72,166,'0x80000000');txt(404,166,'0x82000000');
      txt(236,202,l('结束地址不计入范围','End address is exclusive'));break;
    }
    case '15-devicetree':{
      title('设备树地址与线上写地址字节','Device-tree address and wire write byte');
      const bits='10010000';
      for(let i=0;i<8;i++){
        box(52+i*47,103,44,42,i<7?P:O);txt(74+i*47,131,bits[i],i<7?T:R,20);
      }
      p('M52 92V80H378V92',T);txt(215,63,l('七位地址 0x48','7-bit address 0x48'),T);
      txt(403,83,l('写','W'),R);txt(240,186,l('首字节 0x90','First byte 0x90'),I,19);break;
    }
    case '15-fd':{
      title('三次短读，拼成一帧 32 字节','Three short reads, one 32-byte frame');
      let x=32;
      [7,12,13].forEach((n,i)=>{let w=13*n;box(x,84,w-1,46,[T,P,R][i]);txt(x+w/2,113,n+' B',i===1?I:W,19);txt(x,159,[0,7,19][i]+'');guide(x,133,141);arrow(x+4,63,w-10);x+=w;});
      txt(448,159,'32');guide(448,133,141);txt(240,201,l('下一次写入的缓冲区偏移','Next buffer write offset'));break;
    }
    default:return '';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="100%" role="img">'+s+'</svg>';
}
;
function driveFigure(en){
 const label=(x,y,z,e,color='#203f47',size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${en?e:z}</text>`;
 return `<svg viewBox="0 0 500 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${en?'Logic and motor current paths':'逻辑控制线与电机电流路径'}" font-family="system-ui, sans-serif">
 <rect x="10" y="90" width="110" height="68" rx="7" fill="#f2f6f6" stroke="#749297"/>
 <rect x="195" y="79" width="134" height="90" rx="7" fill="#e4f2ef" stroke="#00776a" stroke-width="2"/>
 <rect x="199" y="9" width="126" height="40" rx="6" fill="#fdf1e8" stroke="#b25927"/>
 <g stroke="#ac5625" stroke-width="3" fill="none"><path d="M262 49V79M329 102H432V116M432 172V190H351V146H329M262 169V208"/>
 <path d="m256 63 6 8 6-8M367 96l8 6-8 6M393 184l-8 6 8 6M256 192l6 8 6-8"/>
 <circle cx="432" cy="144" r="28" fill="#fff"/></g>
 <path d="M120 125H195M181 119l8 6-8 6" fill="none" stroke="#00776a" stroke-width="2.8"/>
 <path d="M65 158V208H262M247 208h30m-25 6h20m-15 6h10" fill="none" stroke="#587580" stroke-width="2"/>
 ${label(65,119,'主控','MCU')}${label(65,142,'GPIO','GPIO','#577479',15)}
 ${label(156,111,'指令','PWM','#00776a',15)}${label(262,117,'驱动器','Driver')}${label(262,142,'H 桥','H-bridge','#00776a',16)}
 ${label(262,35,'直流电源','DC supply','#97471d')}${label(291,70,'VM','VM','#97471d',14)}
 ${label(432,151,'M','M','#263e43',21)}${label(411,80,'电机电流','Motor current','#97471d',16)}
 ${label(139,197,'共地','Shared ground','#577479',15)}
 </svg>`
}
;
function ownFigure(id,en){if(id==='05-driver')return driveFigure(en);return typeof swFigure==='function'?swFigure(id,en):''}
const labValues=Object.create(null);
const labSpecs={
'07-feedback':[['比例控制和积分控制','Proportional control with and without integral action'],[['比例增益','Proportional gain','',.1,4,.1,1],['积分增益','Integral gain','s⁻¹',0,30,.5,5]],['单位阶跃，橙线为纯 P，绿线为 PI。对象 y′ = (u − y)/0.2，初值为零，每 10 ms 正向欧拉更新，横轴 0–2 s。理想模型不含限幅或延迟。观察静差和超调。','Unit step. Orange shows P alone, green shows PI. The plant follows y′ = (u − y)/0.2 from rest, using forward Euler at 10 ms intervals over 2 s. No saturation or delay. Compare offset and overshoot.']],
'07-compfilter':[['零偏、振动与互补滤波','Bias, vibration and complementary filtering'],[['时间常数','Time constant','ms',10,2000,10,490],['陀螺零偏','Gyro bias','°/s',0,2,.1,.6]],['板子水平静止，真实倾角 0°。橙线是纯陀螺积分，绿线每 10 ms 用带有 4 Hz、2° 正弦扰动的倾角观测修正。横轴 0–5 s，纵轴为度。','True tilt is zero. Orange integrates the gyro alone. Green adds a tilt correction every 10 ms using a measurement disturbed by a 2° sinusoid at 4 Hz. Time spans 0–5 s. Angles are in degrees.']],
'07-kalman':[['测量应该占多大权重？','How much weight should a measurement get?'],[['预测标准差','Prior standard deviation','m',.1,5,.1,2],['测量标准差','Measurement standard deviation','m',.1,5,.1,1]],['预测 10 m，测量 12 m。绿色是融合后的位置，橙色是原预测，横轴为测量标准差 0–5 m。假设直接观测，先验误差与测量噪声独立。','Prediction 10 m, measurement 12 m. Green shows the updated position and orange the prior. The horizontal axis spans measurement standard deviations of 0–5 m. Direct observation with independent errors.']],
'01-divider':[['负载如何改变分压','How the load changes a divider'],[['负载','Load','kΩ',1,100,1,10]],['5 V 输入，上下电阻各 10 kΩ。橙线是空载电压，绿线是带载电压，横轴为 1–100 kΩ。','5 V source and equal 10 kΩ arms. Orange is open circuit. Green shows loaded voltage from 1 to 100 kΩ.']],
'03-linear':[['压差变成了多少热量','Linear regulator heat loss'],[['输入电压','Input','V',4,15,.5,5],['电流','Load','mA',10,500,10,200]],['假设稳定输出 3.3 V，忽略静态电流，横轴为 0–500 mA。只计算功耗，不代表任何芯片可在该点工作。','Assume a regulated 3.3 V output and negligible ground current. Horizontal range 0–500 mA. Dissipation alone does not establish a safe operating point.']],
'02-mosfet':[['导通电阻与发热','On-resistance and heat'],[['有效电流','RMS current','A',.5,12,.5,4],['导通电阻','RDS(on)','mΩ',5,120,5,25]],['横轴 0–12 A，纵轴为导通损耗。取实际温度和栅压下的阻值，暂不计开关损耗。','Conduction loss from 0 to 12 A. Use the on-resistance at the actual temperature and gate voltage. Switching loss is excluded.']],
'03-energy':[['一秒内的电量预算','One-second charge budget'],[['活动时长','Active time','ms',1,500,1,20],['休眠电流','Sleep current','µA',5,1500,5,80]],['40 mA 活动电流，可用容量 800 mAh。按电池端恒定等效电流估计，横轴为一个 1 s 周期。','40 mA active current and 800 mAh usable. Ideal battery-side estimate over a repeating one-second cycle.']],
'06-rc':[['低通的幅频响应','Low-pass magnitude response'],[['电阻','Resistance','kΩ',1,30,1,10],['电容','Capacitance','nF',1,220,1,100]],['理想一阶 RC，空载。横轴 1 Hz 至 1 MHz，每格一个十倍频程，纵轴为幅度比。','Unloaded first-order RC network. The horizontal axis spans 1 Hz to 1 MHz in decades. The vertical axis shows magnitude ratio.']],
'06-alias':[['同一组点能对应几条波形？','Different waves, identical samples'],[['输入频率','Input','Hz',10,190,1,83]],['采样率固定为 100 Hz，横轴 0–120 ms。橙色原信号与绿色折叠频率波形在采样点上相同。','Sampling at 100 Hz over 0–120 ms. The orange input and green folded sinusoid agree at the sample points.']],
'06-movavg':[['平滑与延迟','Smoothing and delay'],[['窗口长度','Window','',1,31,2,9]],['同一组 1 kHz 含噪阶跃样本。橙色为输入，绿色为因果均值，横轴 0–100 ms。','A noisy step at 1 kHz. Orange is the input and green the trailing mean. The time axis covers 0–100 ms.']],
'06-ema':[['时间常数和采样间隔','Time constant and sample interval'],[['时间常数','Time constant','ms',5,100,5,50],['采样间隔','Interval','ms',1,10,1,5]],['单位阶跃，横轴 0–250 ms。绿线按离散递推更新，橙线表示最终值。','Unit step over 0–250 ms. The green trace follows the discrete update. Orange marks the final value.']],
'06-median':[['中值滤波与窄脉冲','Median filter versus narrow pulses'],[['窗口','Window','',3,15,2,5],['脉冲宽度','Pulse width','',1,9,1,2]],['橙色为原始值，绿色为滑动中值。每点 1 ms，既有短脉冲也有真实台阶。','Orange shows the raw samples and green the trailing median. Samples are 1 ms apart. The input contains a pulse and a sustained step.']],
'09-i2c':[['上拉电阻与上升时间','Pull-up resistance and rise time'],[['上拉电阻','Pull-up','kΩ',.5,10,.1,4.7],['总线电容','Bus capacitance','pF',20,400,10,120]],['线路由低电平释放，绿色是 RC 充电曲线。两点分别标出 0.3 VDD 与 0.7 VDD。还应验证低电平灌电流。','After release from low, the bus charges along the green RC curve. Dots indicate 0.3 and 0.7 VDD. Also check low-state sink current.']],
'08-adc':[['采样电容还差多少？','Acquisition settling error'],[['等效电阻','Path resistance','kΩ',1,100,1,47],['采样时间','Sample time','µs',.1,12,.1,2]],['10 pF 理想采样电容，满量程阶跃，12 位 ADC。横轴 0–12 µs。模拟开关、泄漏和放大器建立需另算。','An ideal 10 pF sampling capacitor, a full-scale step and a 12-bit ADC. Time spans 0–12 µs. Include switch, leakage and amplifier effects separately.']],
'12-storage':[['队列能撑过多长的停顿？','How much backlog can a queue absorb?'],[['写入暂停','Stall','ms',20,750,10,350],['写入速率','Write rate','kB/s',100,800,10,300]],['持续流入 200 kB/s。横轴 0–2 s，纵轴是尚未落盘的 kB 数。无容量上限，假设只有一次停顿。','Continuous input at 200 kB/s. Backlog in kB over two seconds, with one stall and no capacity limit.']],
'14-period':[['相对等待为何越走越慢','How relative waits accumulate drift'],[['每轮工作','Work','ms',0,9,1,2]],['横轴为 0–20 个周期，纵轴是累计时间。橙线按工作结束再等 10 ms，绿线按固定网格释放。','Elapsed time across 20 periods. Orange waits 10 ms after work. Green uses fixed release times.']]
};
function lEsc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function labHTML(id){
 const v=labSpecs[id];if(!v)return '';
 const en=document.documentElement.lang==='en',bi=document.getElementById('langs').querySelector('[data-lang="bi"]').getAttribute('aria-pressed')==='true',k=en?1:0;
 return `<section class="lab" data-lab="${id}"><h3 class="sh">${v[0][k]}${bi?'<span>'+v[0][1]+'</span>':''}</h3><div class="chart"></div><div class="sliders">${v[1].map((o,i)=>`<label>${o[k]} <output></output><input type="range" aria-label="${o[k]}" min="${o[3]}" max="${o[4]}" step="${o[5]}" value="${labValues[id]?.[i]??o[6]}"></label>`).join('')}</div><div class="out" aria-live="polite"></div><p class="muted">${v[2][k]}${bi?'<br>'+v[2][1]:''}</p></section>`
}
function initLabs(){
 document.querySelectorAll('[data-lab]').forEach(box=>{
  const id=box.dataset.lab,spec=labSpecs[id],inputs=Array.from(box.querySelectorAll('input'));
  const en=document.documentElement.lang==='en',bi=document.querySelector('[data-lang="bi"]').getAttribute('aria-pressed')==='true',t=(z,e)=>en?e:bi?z+' · '+e:z;
  function plot(){
   const [a,b]=inputs.map((el,i)=>{el.previousElementSibling.value=el.value+' '+spec[1][i][2];return Number(el.value)});
   labValues[id]=[a,b]; const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(n?i/n:0,i)),fmt=(x,k=2)=>Number(x.toFixed(k)),dots=[],sin=Math.sin,exp=Math.exp,pi=Math.PI;
   let green=[],orange=[],hi=1.1,lo=0,out='',grid=4,end='',mark=(x,y)=>dots.push([x,y]);
   switch(id){
    case '07-feedback':{
     const trace=ki=>{let y=0,q=0;return seq(200,()=>{const old=y,e=1-y,u=a*e+q;q+=ki*e*.01;y+=(u-y)*.05;return old})};
     orange=trace(0);green=trace(b);hi=Math.max(1.05,...green)*1.05;
     out=t('2 秒时','At 2 s')+'　P = '+fmt(orange.at(-1),3)+'　PI = '+fmt(green.at(-1),3)+'　·　'+t('超调','Overshoot')+' '+fmt(Math.max(0,Math.max(...green)-1)*100,1)+'%';end='2 s';break
    }
    case '07-compfilter':{let angle=0,beta=10/(10+a);orange=[0,5*b];green=seq(500,(_,i)=>{if(!i)return 0;let pred=angle+b*.01;angle=pred+beta*(2*sin(2*pi*4*.01*i)-pred);return angle});
     hi=Math.max(2.1,5.1*b);lo=-2.1;out='β = '+fmt(beta,4)+'　·　'+t('5 秒时','At 5 s')+' '+fmt(angle,3)+'°';end='5 s';break}
    case '07-kalman':{let K=x=>a*a/(a*a+x*x),f=x=>10+2*K(x);lo=9.8;hi=12.2;orange=[10,10];green=seq(250,x=>f(5*x));mark(b/5,f(b));out='K = '+fmt(K(b),4)+'　·　x = '+fmt(f(b),3)+' m　·　P = '+fmt((1-K(b))*a*a,4)+' m²';end='5 m';break}
    case '01-divider':{const f=x=>5*x/(10+2*x);hi=3;orange=[2.5,2.5];green=seq(140,x=>f(1+99*x));mark((a-1)/99,f(a));out='Vout = '+fmt(f(a),3)+' V　·　'+t('压降','Drop')+' '+fmt((1-f(a)/2.5)*100,1)+'%';end='100 kΩ';break}
    case '03-linear':{hi=6;green=seq(20,x=>(a-3.3)*x*.5);mark(b/500,(a-3.3)*b/1000);out='P = '+fmt((a-3.3)*b/1000,3)+' W　·　η ≈ '+fmt(330/a,1)+'%';end='500 mA';break}
    case '02-mosfet':{green=seq(100,x=>144*x*x*b/1000);hi=green.at(-1)*1.05;mark(a/12,a*a*b/1000);out='I²R = '+fmt(a*a*b/1000,4)+' W';end='12 A';break}
    case '03-energy':{hi=44;green=seq(1000,(_,i)=>i<a?40:b/1000);const avg=40*a/1000+(1000-a)*b/1e6;out=t('平均电流','Average')+' '+fmt(avg,4)+' mA　·　'+fmt(800/avg,1)+' h';end='1 s';break}
    case '06-rc':{const fc=1e6/(2*pi*a*b);green=seq(180,x=>1/Math.hypot(1,10**(x*6)/fc));mark(Math.log10(fc)/6,Math.SQRT1_2);grid=6;out='f₋₃dB ≈ '+fmt(fc)+' Hz　·　τ = '+a*b+' µs';end='1 MHz';break}
    case '06-alias':{const f=a-Math.round(a/100)*100;lo=-1.15;hi=1.15;grid=6;orange=seq(720,x=>sin(2*pi*x*.12*a));green=seq(360,x=>sin(2*pi*x*.12*f));for(let i=0;i<=12;i++)mark(i/12,sin(2*pi*i*a/100));out=t('折叠频率','Folded frequency')+' '+Math.abs(f)+' Hz';end='120 ms';break}
    case '06-movavg':case '06-median':{let med=id.endsWith('median');lo=-.25;hi=1.36;let fn=i=>med?(i>=20&&i<20+b?1.2:i>=55?.82:.08):(i>=30?1:0)+.12*sin(i*1.47)+.08*sin(i*2.2);
     orange=seq(100,(_,i)=>fn(i));green=seq(100,(_,i)=>{let p=seq(a-1,(_,m)=>fn(i-m));return med?p.sort((x,y)=>x-y)[(a-1)/2]:p.reduce((x,y)=>x+y,0)/a});
     out=med?t('改变中值至少需要','Samples needed to change median')+' '+(a+1)/2+' '+t('个同向样本','samples'):t('群延迟','Group delay')+' '+(a-1)/2+' ms';end='100 ms';break}
    case '06-ema':{let alpha=1-exp(-b/a);green=seq(250,(_,i)=>1-(1-alpha)**Math.floor(i/b));orange=[1,1];out='α = '+fmt(alpha,5)+'　·　τ = '+a+' ms';end='250 ms';break}
    case '09-i2c':{let tau=a*b,lim=Math.max(1200,tau*2);green=seq(240,x=>1-exp(-lim*x/tau));mark(-Math.log(.7)*tau/lim,.3);mark(-Math.log(.3)*tau/lim,.7);out='tᵣ ≈ '+fmt(tau*Math.log(7/3),1)+' ns　·　τ = '+fmt(tau)+' ns';end=fmt(lim)+' ns';break}
    case '08-adc':{let tau=a*.01;green=seq(360,x=>1-exp(-x*12/tau));mark(b/12,1-exp(-b/tau));out=t('残差','Residual')+' '+fmt(4096*exp(-b/tau),3)+' LSB　·　0.5 LSB ≈ '+fmt(tau*Math.log(8192),3)+' µs';end='12 µs';break}
    case '12-storage':{let t0=a/1000;green=seq(400,x=>Math.max(0,400*x-b*Math.max(0,2*x-t0)));hi=Math.max(...green)*1.1;mark(t0/2,200*t0);out=t('停顿结束','At restart')+' '+fmt(200*t0)+' kB　·　'+(b>200?t('排空','Drain time')+' '+fmt(200*t0/(b-200),3)+' s':t('积压无法清空','Backlog cannot drain'));end='2 s';break}
    case '14-period':{green=[0,200];orange=[0,20*(10+a)];hi=400;out=t('20 个周期后落后','Drift after 20 periods')+' '+20*a+' ms';end='20';break}
   }
   const x=v=>55+v*408,y=v=>153-134*(v-lo)/(hi-lo);
   const line=(arr,color)=>arr.length?`<polyline fill="none" stroke="${color}" stroke-width="2.15" stroke-linejoin="round" points="${arr.map((v,i)=>x(i/(arr.length-1)).toFixed(2)+','+y(v).toFixed(2)).join(' ')}"/>`:'';
   let svg='<svg viewBox="0 0 480 189" role="img" aria-label="'+lEsc(out)+'" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif" font-size="15" fill="#324d50">';
   for(let i=0;i<=grid;i++)svg+=`<path d="M${x(i/grid)} 19V153" stroke="#e1e8e5"/>`;
   for(let i=0;i<=2;i++){let z=lo+(hi-lo)*i/2;svg+=`<path d="M55 ${y(z)}H463" stroke="#d2dfdb"/><text x="48" y="${y(z)+5}" text-anchor="end">${fmt(z,hi>20?1:2)}</text>`}
   svg+=line(orange,'#b65a29')+line(green,'#00796b')+dots.map(([u,v])=>`<circle cx="${x(u)}" cy="${y(v)}" r="3.7" stroke="#fff" fill="#163d43"/>`).join('');
   svg+='<text x="55" y="177">'+(id==='06-rc'?'1 Hz':id==='01-divider'?'1 kΩ':'0')+'</text><text x="463" text-anchor="end" y="177">'+end+'</text></svg>';
   box.querySelector('.chart').innerHTML=svg;box.querySelector('.out').textContent=out;
  }
  inputs.forEach(input=>input.addEventListener('input',plot));plot()
 });
}
const examples={
'07-compfilter':['单轴角度用弧度，角速度用 rad/s，dt 和 tau 用秒','One axis, angles in radians, rates in rad/s, time in seconds',`float tilt(float angle, float rate, float accel_tilt,
           float dt, float tau) {
    /* dt > 0, tau > 0, valid gravity reference */
    float predicted = angle + rate * dt;
    float delta = accel_tilt - predicted;
    float err = atan2f(sinf(delta), cosf(delta));
    return predicted + dt / (tau + dt) * err;
}`],
'07-kalman':['一维直接观测更新，p 和 r 均为方差','Scalar direct-measurement update, with variances p and r',`/* Prior variance *p >= 0, measurement variance r > 0. */
void correct(float *x, float *p, float z, float r) {
    float k = *p / (*p + r);
    *x += k * (z - *x);
    float a = 1.0f - k;
    *p = a * a * (*p) + k * k * r;
}`],
'06-movavg':['八点滑动平均，零初始化状态，启动时按有效点数取平均','Eight-sample moving average. Zero-initialize state and average only valid samples at startup.',`typedef struct {
    int16_t buf[8];
    int32_t sum;
    unsigned pos, count;
} Window;

float update(Window *w, int16_t x) {
    w->sum -= w->buf[w->pos];
    w->buf[w->pos] = x;
    w->sum += x;
    w->pos = (w->pos + 1u) % 8u;
    if (w->count < 8u) ++w->count;
    return (float)w->sum / w->count;
}`],
'06-median':['三个有符号样本取中值，不用相加','Median of three signed samples without adding them',`int16_t median3(int16_t a, int16_t b, int16_t c) {
    if (a > b) { int16_t t = a; a = b; b = t; }
    if (b > c) b = c;
    return a > b ? a : b;
}`],
'13-types':['先扩宽，再计算','Widen before multiplying',`uint32_t product(uint16_t a, uint16_t b) {
    return (uint32_t)a * b;
}`],
'13-registers':['仅限纯 W1C 寄存器','For a pure W1C register only',`/* Acknowledge bit 1 only. */
STATUS = UINT32_C(1) << 1;`],
'13-packets':['小端无符号字段','Unsigned little-endian field',`bool get_u16le(const uint8_t *p, size_t n,
               uint16_t *out) {
    if (!p || !out || n < 2) return false;
    *out = (uint16_t)((uint32_t)p[0]
         + ((uint32_t)p[1] << 8));
    return true;
}`],
'13-statemachine':['无符号时间差','Unsigned elapsed time',`bool expired(uint32_t now, uint32_t start,
             uint32_t duration) {
    return (uint32_t)(now - start) >= duration;
}`],
'13-memory':['检查 ELF 段与符号','Inspect ELF sections and symbols',`arm-none-eabi-size -A app.elf
arm-none-eabi-nm --print-size --size-sort app.elf`],
'14-faults':['把示例 PC 替换为现场地址','Replace the sample PC with the captured address',`arm-none-eabi-addr2line -a -f -C -i -e app.elf 0x08001234`],
'06-ema':['一阶低通，初值由调用者提供','One-pole filter with caller-supplied initial state',`float smooth(float y, float x, float dt, float tau) {
    /* dt >= 0, tau > 0, same units */
    float alpha = -expm1f(-dt / tau);
    return y + alpha * (x - y);
}`],
'14-period':['FreeRTOS 周期任务片段，确保 tick 数大于零','FreeRTOS task excerpt. Check for a nonzero tick count.',`const TickType_t step = pdMS_TO_TICKS(10);
configASSERT(step > 0);
TickType_t wake = xTaskGetTickCount();
for (;;) {
    run_one_cycle();
    if (xTaskDelayUntil(&wake, step) == pdFALSE)
        record_missed_release();
}`],
'15-abi':['检查可执行文件的目标与解释器','Check the target and interpreter',`file ./app
readelf -h ./app
readelf -l ./app
readelf -d ./app`],
'15-service':['将 example.service 替换为实际服务名','Replace example.service with the real unit name',`systemctl status example.service
journalctl -b -u example.service
systemctl cat example.service`],
'12-nor':['计算本次写入片段，页大小为 256 B','Size one write chunk for a 256-byte page',`size_t room = 256u - (addr % 256u);
size_t chunk = remaining < room ? remaining : room;`]
};
function codeHTML(k){
 const x=examples[k];if(!x)return '';
 const mode=document.querySelector('[data-lang][aria-pressed=true]').dataset.lang;
 return '<div class="lineitem"><div class="muted">'+lEsc(mode==='en'?x[1]:mode==='bi'?x[0]+' · '+x[1]:x[0])+'</div><pre class="code"><code>'+lEsc(x[2])+'</code></pre></div>'
}
;
(()=>{
"use strict";
const $=id=>document.getElementById(id), get=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const A=B.a,rows=Object.assign(Object.create(null),Object.fromEntries(A.map(a=>[a.id,a]))),chap=B.chs, photos=B.photos;
const key='efg-reader-v1',first='05-driver',n2=x=>String(x).padStart(2,'0');
let S={lang:'bi',size:17,theme:'light',star:{},q:{},course:{},last:first,marks:{}},persist=true;
try{let o=JSON.parse(localStorage.getItem(key));if(o&&['zh','bi','en'].includes(o.lang))Object.assign(S,o);localStorage.setItem(key,JSON.stringify(S))}catch{persist=false}
let current='',focusId='',timer,reading=false,refreshing=false,activeCourse=null,langs=['zh','bi','en'];
const t=(c,e)=>S.lang==='en'?e:c,T=v=>t(v[0],v[1]),pair=v=>S.lang==='bi', both=v=>pair(v)?v.join(' · '):T(v);
const tip=txt=>{$('toast').textContent=txt;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2300)};
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{persist=false}}
const link=(name,url,cls='')=>`<a class="${cls}" href="#${h(url)}">${h(name)}</a>`;
const ext=(name,url)=>`<a target="_blank" rel="noopener noreferrer" href="${h(url)}">${h(name)} ↗</a>`;
const act=(job,name,cls='',attr='')=>`<button class="${cls}" data-act="${job}" ${attr}>${h(name)}</button>`;
const sectionname=v=>`<h3 class="sh">${h(T(v))}${pair(v)?'<span lang="en">'+h(v[1])+'</span>':''}</h3>`;
const title=v=>`<h1>${h(T(v))}</h1>${pair(v)?'<div class="subtitle" lang="en">'+h(v[1])+'</div>':''}`;
function prose(v,cls=''){
 const p=i=>`<p lang="${i?'en':'zh-CN'}" class="prose">${h(v[i])}</p>`;
 return `<div class="${pair(v)?'dual':'pair'} ${cls}">${S.lang==='bi'?p(0)+p(1):p(S.lang==='en'?1:0)}</div>`;
}
const inline=v=>h(T(v))+(pair(v)?`<span class="sub" lang="en">${h(v[1])}</span>`:'');
const chapter=c=>chap[Number(c)-1],items=c=>A.filter(a=>a.ch===c),widen=()=>window.matchMedia('(max-width:925px)').matches;
const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s‐–—\-_/.·]/g,'').replaceAll('6轴','六轴').replaceAll('9轴','九轴');
function corpus(x){return x.flat(8).join(' ').normalize('NFKC').toLowerCase().replace(/[‐–—\-_/.·]/g,'').replaceAll('6轴','六轴').replaceAll('9轴','九轴')}
const catalog=Object.fromEntries(A.map(a=>{
 const pic=a.p.map(k=>[photos[k].name,photos[k].cap]);
 return [a.id,[[a.extra,a.id.slice(3)],[a.f[0],a.terms],[pic],[a.f[1]],[a.f.slice(2)],[chapter(a.ch),a.id]].map(x=>{let words=corpus(x);return {words:words.match(/[a-z0-9]+/g)||[],text:clean(words),tokens:words.split(/\s+/)}})]
}));
function relevance(a,terms){
 let score=0;
 for(const k of terms){
  if(k==='can'&&a.id!=='09-can'&&!/(?:^|[^A-Za-z])CAN(?:$|[^A-Za-z])/.test(a.f.flat().join(' ')))return 0;
  if(!k)continue;
  let top=0;
  catalog[a.id].forEach((g,i)=>{
    let short=/^[a-z0-9]{1,4}$/.test(k),exact=g.tokens.includes(k)||g.words.includes(k);
    if(short&&!exact&&!(k.length>=2&&g.words.some(w=>w.startsWith(k)&&/\d/.test(w.slice(k.length,k.length+1)))))return;
    if(exact||g.text.includes(k))top=Math.max(top,[22,18,9,6,3,1][i]+(exact?10:0));
  });
  if(!top)return 0;score+=top;
 }
 return score
}
function toggleMenu(open){document.body.classList.toggle('menu',open&&widen());$('veil').hidden=!(open&&widen());$('hamb').setAttribute('aria-expanded',String(open&&widen()))}
function setShell(){
 const zh=S.lang!=='en';
 document.documentElement.lang=zh?'zh-CN':'en';document.documentElement.dataset.theme=S.theme;
 document.documentElement.style.setProperty('--size',S.size+'px');
 $('title').innerHTML=t('嵌入式工程手册'+(S.lang==='bi'?'<small>Embedded Systems Field Guide</small>':''),widen()?'Embedded Systems':'Embedded Systems Field Guide');
 $('hamb').setAttribute('aria-label',t('目录与搜索','Contents and search'));$('prefs').setAttribute('aria-label',t('阅读设置','Reading settings'));
 $('dismiss').setAttribute('aria-label',t('关闭','Close'));$('search').placeholder=t('搜器件、型号、原理或故障','Search topics or part numbers');$('search').setAttribute('aria-label',$('search').placeholder);
 all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(S.lang===b.dataset.lang)));
 $('tools').innerHTML=[['index',t('目录','Book')],['paths',t('专题','Paths')],['labs',t('实验','Labs')],['atlas',t('图鉴','Photos')],['review',t('温习','Review')]].map(([page,label])=>link(label,page,page===(current.startsWith('path')?'paths':current.startsWith('lab')?'labs':current==='atlas'||current==='review'?current:'index')?'chosen':'')).join('');
}
function progress(){
 const cnt=A.filter(a=>S.q[a.id]?.level>0).length;
 $('sidebarfoot').innerHTML=`<div class="row spread"><span>${t('已掌握','Mastered')} ${cnt} / ${A.length}</span>${link(t('使用与来源','About & credits'),'about')}</div><a class="training-home" href="../">← ${t('返回羽程','Back to training')}</a>`;
}
function flag(a){let z=S.q[a.id];return z?'<i class="dot '+(z.level?'':'pending')+'"></i>':''}
function navList(scroll=true){
 const el=$('indexlist'),active=rows[focusId],word=$('search').value.trim(),terms=word.split(/\s+/).map(clean);
 const expanded=all('details[open]',el).map(s=>s.dataset.c),old=el.scrollTop;
 if(word){
  const matched=A.map(a=>[a,relevance(a,terms)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  el.innerHTML=`<p class="muted" style="padding:9px">${t('匹配','Results')} · ${matched.length}</p>`+matched.map(a=>`<a class="result" href="#${a.id}">${h(T(a.f[0]))}<small>${a.ch}.${a.n}　${h(S.lang==='bi'?a.f[0][1]:T(chapter(a.ch)))}</small></a>`).join('')+(!matched.length?`<p class="muted" style="padding:10px">${t('试试更短的词，例如 MOS、滤波、DMA。','Try a shorter term such as MOS, filter or DMA.')}</p>`:'');
  el.scrollTop=0;
 }else{
  el.innerHTML=chap.map((v,i)=>{let c=n2(i+1),open=c===active?.ch||(!scroll&&expanded.includes(c));
   return `<details class="chbox" data-c="${c}" ${open?'open':''}><summary><span class="num">${c}</span><span>${h(T(v))}</span></summary>
   ${link(t('整章连读','Read chapter')+' ↗','ch/'+c)}
   ${items(c).map(a=>`<a data-sid="${a.id}" href="#${a.id}" class="${a===active?'here':''}">${flag(a)}${h(T(a.f[0]))}</a>`).join('')}</details>`;
  }).join('');
  if(scroll&&active){let here=get('.here',el);if(here)el.scrollTop=here.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.38}
  else el.scrollTop=scroll?0:old;
 }
 progress();
}
function chapterLinks(list){
 return list.map(a=>`<a class="indexitem" href="#${a.id}"><span class="num">${a.ch}.${a.n}</span>${flag(a)}${h(T(a.f[0]))}${pair()?'<span lang="en">'+h(a.f[0][1])+'</span>':''}</a>`).join('');
}
function home(){
 let last=rows[S.lastFocus]||rows[first],route=S.last.split('/'),path=route[0]==='path'&&B.paths[+route[1]];
 let lastName=path?T(path.name)+(route.length===3?' · '+(route[2]==='end'?t('综合练习','Challenge'):(Number(route[2])+1)+'/'+path.steps.length):''):T(last.f[0]);
 return title(['嵌入式工程手册','Embedded Systems Field Guide'])+`<div class="blurb">${h(t('从电流路径读到固件行为。选择一篇短读，按章连读，或沿一条专题完成设计练习。','Trace a problem from the circuit to the firmware. Read a short entry, a full chapter or a guided design session.'))}</div>
 <div class="row">${link(t('接着读','Resume')+' · '+lastName,S.last,'btn primary')}${act('random',t('随机一篇','Random entry'))}${link(t('长读专题','Study paths'),'paths','btn')}${link(t('交互实验','Experiments'),'labs','btn')}</div>
 <div style="margin-top:25px">${chap.map((x,i)=>{let c=n2(i+1),lst=items(c);
 return `<details class="feature"><summary><div class="row spread"><span class="eyebrow">${c}　${lst.length} ${t('篇','entries')}</span><span class="muted">＋</span></div><h2>${inline(x)}</h2></summary><div style="padding:13px 0">${link(t('连续阅读本章','Read this chapter'),'ch/'+c,'btn')}</div>${chapterLinks(lst)}</details>`}).join('')}</div>`;
}
function lic(c){
 const license=c.match(/CC BY-NC-SA 3.0|CC BY-SA [234]\.0|CC BY 2\.0|CC0 1\.0/);
 let text=h(c.replace('公有领域',t('公有领域','Public domain')));
 if(license){const x=license[0],url=x==='CC0 1.0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/'+x.slice(3,-4).toLowerCase()+'/'+x.slice(-3)+'/';text=text.replace(x,ext(x,url))}
 return text
}
function credit(p){return `<div class="credit">${ext(t('图片来源','Photo source'),p.url)}　${lic(p.credit)}</div>`}
function photo(k,how='short'){
 const p=photos[k],label=T(p.name);
 if(!p.file)return '';
 const img=`<button class="pl" data-zoom="${k}" aria-label="${h(t('放大','Enlarge')+' '+label)}"><img loading="lazy" decoding="async" alt="${h(label)}" src="${p.file}"></button>`;
 const cap=`<strong>${h(both(p.name))}</strong>`+(how==='full'?`<span class="capline">${h(T(p.cap))}</span>${pair()?'<span class="capline" lang="en">'+h(p.cap[1])+'</span>':''}`:'')+(how==='atlas'?link(t('读原理','Read entry')+' →',p.id):'')+credit(p);
 return `<figure class="${how==='full'?'pack photosingle':''}">${img}<figcaption>${cap}</figcaption></figure>`;
}
function fig(id,en=S.lang==='en'){
 return powerFigure(id,en)||senseFigure(id,en)||systemFigure(id,en)||ownFigure(id,en)||'';
}
function figure(id,svg){
 return `<figure class="diagram"><button class="pl" data-draw="${id}" aria-label="${t('放大示意图','Enlarge diagram')}">${svg}</button><figcaption class="figlabel">${t('原理示意','Concept diagram')} · ${t('点图放大或切换图中文字','Open to zoom or switch diagram language')}</figcaption></figure>`;
}
function art(a){
 const svg=fig(a.id),pics=a.p.filter(k=>photos[k]?.file);
 const d=svg?figure(a.id,svg):'';
 if(d&&pics.length){return `<div class="spot">${d.replace('class="diagram"','class="diagram" style="margin:0"')}${photo(pics[0])}</div>`}
 return d+(pics.length?photo(pics[0],'full'):'');
}
function morePhotos(a){
 const ids=a.p.filter(k=>photos[k]?.file).slice(1);
 return ids.length?`<div class="lineitem">${sectionname(['对照实物','Compare hardware'])}${ids.map(k=>photo(k,'full')).join('')}</div>`:''
}
function fold(name,body){return `<details class="fold"><summary>${h(name)}</summary>${body}</details>`}
function sources(c){
 const rows=(B.refs[c]||[]).map(([z,e,url])=>ext(t(z,e),url)).join('');
 return rows?fold(t('本章资料与数据手册','Chapter references and datasheets'),rows):'';
}
const labels=[['内部结构','Inside the system'],['工作原理','How it works'],['工程实例','Worked example'],['设计取舍','Design trade-offs'],['动手验证','How to verify it']];
const sw=[['模型与接口','Model and interfaces'],['运行机制','What happens at runtime'],['工程实例','Worked example'],['边界条件','Edge cases'],['验证方法','How to test it']];
const caseLabels=[['现场与条件','Setup and symptoms'],['故障机制','Failure mechanism'],['用数据定位','Work through the numbers'],['排除其他原因','Alternative explanations'],['验证与复测','Verify the diagnosis']];
function star(a){
 let on=!!S.star[a.id];return act('star/'+a.id,(on?'★ ':'☆ ')+(on?t('已收藏','Saved'):t('收藏','Save')),'',`aria-pressed="${on}"`);
}
function check(a){
 return `<div class="check" id="test-${a.id}">${sectionname(['合上资料，讲给同事听','Explain it to a colleague'])}${prose(a.f[7])}<details><summary>${t('核对答案','Check your answer')}</summary>${prose(a.f[8])}<div class="row">${act('again/'+a.id,t('还要复习','Review again'))}${act('pass/'+a.id,t('能讲清了','I can explain it'),'primary')}<small id="state-${a.id}">${stateText(a.id)}</small></div></details></div>`;
}
function stateText(id){const r=S.q[id];return !r?'':r.level?t('下次复习 ','Review on ')+new Date(r.due).toLocaleDateString(S.lang==='en'?'en-US':'zh-CN'):t('已列入温习','In review')}
function article(a,mode='one'){
 const v=a.f,group=a.ch,route=mode==='path',single=mode==='one';
 const set=group==='17'?caseLabels:group>='13'&&group<='15'?sw:labels;
 const bits=set.map((lab,i)=>`<section class="lineitem ${i===3?'hazard':i===4?'test':''}" data-part="${i}">${sectionname(lab)}${prose(v[i+2])}</section>`);
 const lab=labHTML(a.id),code=codeHTML(a.id);
 return `<article class="article" id="e-${a.id}" data-id="${a.id}">
 <div class="pre">${link(group+'　'+T(chapter(group)),'ch/'+group)}
 <div class="row push">${star(a)}${single?link(t('整章连读','Read chapter'),'ch/'+group+'/'+a.id,'btn'):link(t('单篇','One entry'),a.id,'btn')}</div></div>
 <div class="kicker"><span class="eyebrow">${group}.${a.n}</span><small>${t('约 3 分钟','3 min read')}</small></div>
 ${title(v[0])}${prose(v[1],'lede')}${art(a)}
 ${bits[0]}${bits[1]}${bits[2]}${lab}${code}${bits[3]}${morePhotos(a)}${bits[4]}
 ${pair()?`<div class="terms">${a.terms.map(x=>'<div>'+h(x[0])+' <span lang="en">'+h(x[1])+'</span></div>').join('')}</div>`:''}
 ${check(a)}
 <div class="footline"><span class="tag">${t('关联阅读','Related')}</span>${a.rel.map(k=>link(T(rows[k].f[0]),k)).join('')}</div>
 ${mode==='chapter'?'':sources(group)}
 </article>`;
}
function neighbors(a,b,kind='one'){
 function side(x,i){return x?`<a href="#${kind==='ch'?'ch/'+x.ch:x.id}"><small>${i?'':'← '}${kind==='ch'?(i?t('下一章','Next chapter'):t('上一章','Previous chapter')):(i?t('下一篇','Next entry'):t('上一篇','Previous entry'))}${i?' →':''}</small>${h(T(kind==='ch'?chapter(x.ch):x.f[0]))}</a>`:'<span></span>'}
 return `<nav class="navpair">${side(a,0)}${side(b,1)}</nav>`;
}
function chapterView(c){
 const ls=items(c),start=A.indexOf(ls[0]);
 return `<div class="kicker"><span class="eyebrow">${t('第 '+Number(c)+' 章','Chapter '+Number(c))}</span><small>${ls.length} ${t('篇','entries')}</small></div>${title(chapter(c))}
 <div style="margin:17px 0 32px">${fold(t('本章目录','In this chapter'),ls.map(a=>link(a.ch+'.'+a.n+'　'+T(a.f[0]),'ch/'+c+'/'+a.id)).join(''))}</div>
 ${ls.map(a=>article(a,'chapter')).join('')}${sources(c)}${neighbors(A[start-1],A[start+ls.length],'ch')}`;
}
function photoIndex(){
 const ids=Object.keys(photos).filter(k=>photos[k].file);
 return title(['实物图鉴','Hardware atlas'])+`<div class="blurb">${t('实物照片共 '+ids.length+' 张。点击照片放大看丝印，选择“读原理”回到对应文章。',ids.length+' photographs. Open a photo to inspect markings, or follow its link to the technical discussion.')}</div>`+
 Array.from(new Set(ids.map(k=>rows[photos[k].id].ch))).sort().map(c=>`<h2 class="sh">${c}　${h(T(chapter(c)))}</h2><div class="library">${ids.filter(k=>rows[photos[k].id].ch===c).map(k=>photo(k,'atlas')).join('')}</div>`).join('');
}


const pathTime=p=>p.steps.reduce((sum,s)=>sum+Number(s[0]),0);
function doneLabel(i){let total=B.paths[i].steps.length,done=B.paths[i].steps.filter((s,n)=>S.course[i+'-'+n]).length;return done?(' · '+done+'/'+total):''}
function gallery(){
 const entries=A.filter(a=>labSpecs[a.id]);
 return title(['交互实验','Interactive experiments'])+`<div class="blurb">${t('选一项实验。先预测曲线如何变化，再调整参数，最后回到原文核对假设。','Pick an experiment. Predict how the curve will change, adjust a parameter, then check the model assumptions in the entry.')}</div>`+
 entries.map(a=>`<a href="#lab/${a.id}" class="indexitem"><span class="num">${a.ch}.${a.n}</span>${inline(labSpecs[a.id][0])}</a>`).join('')
}
function experiment(a){return `<div class="pre">${link('← '+t('全部实验','Experiments'),'labs')}</div>`+title(a.f[0])+labHTML(a.id)+prose(a.f[4])+`<div class="row" style="margin-top:15px">${link(t('读原理与自测','Read the entry and quiz')+' →',a.id,'btn primary')}</div>`}
function paths(){
 return title(['长读专题','Guided study paths'])+`<div class="blurb">${t('每个专题把原理、计算和验证串起来。时间含作图、查阅和推演，完成一步即可停下。','Each path combines reading, calculations and verification. Estimates include drawing and working through problems. Pause after any step.')}</div>`+
 B.paths.map((v,i)=>`<section class="feature"><a href="#path/${i}"><div class="eyebrow">${n2(i+1)}　${pathTime(v)} min${doneLabel(i)}</div><h2>${inline(v.name)}</h2></a>${prose(v.goal)}</section>`).join('')
}
function pathView(i,n){
 const p=B.paths[i],st=p.steps[n],steps=p.steps,jump='path/'+i;
 const col=v=>v[1].split(',').map(k=>rows[k.trim()]);
 let top=`<div class="pre">${link('← '+t('全部专题','All paths'),'paths')}<span class="muted">${pathTime(p)} min${doneLabel(i)}</span>${st?link(t('专题提纲','Outline'),jump,'push'):''}</div>`;
 if(st){
  const next=n+1<steps.length?jump+'/'+(n+1):jump+'/end';
  return top+`<div class="kicker"><span class="eyebrow">${n+1} / ${steps.length}　${st[0]} min</span></div><h2>${inline(p.name)}</h2><div class="strip"><div class="sh">${t('这一步的任务','Your task')}</div>${prose(st.slice(2))}</div>`+
  col(st).map(a=>article(a,'path')).join('')+
  `<div class="strip"><div class="sh">${t('完成后再对照任务','Before moving on')}</div>${prose(st.slice(2))}<div class="row">${link(t('返回提纲','Outline'),jump,'btn')}${act('finish/'+i+'/'+n,n+1===steps.length?t('完成并做综合题','Finish and try the challenge'):t('完成，继续下一步','Complete step and continue'),'primary')}</div></div>`;
 }
 let intro=top+title(p.name)+prose(p.goal,'lede');
 if(n!=='end')intro+=p.steps.map((v,j)=>`<div class="pathstep"><span class="num">${n2(j+1)} · ${v[0]} min${S.course[i+'-'+j]?' ✓':''}</span><div>${prose(v.slice(2))}<div class="muted" style="margin:9px 0">${h(col(v).map(a=>T(a.f[0])).join(' · '))}</div>${link((S.course[i+'-'+j]?t('重读','Revisit'):t('开始这一步','Start step'))+' →',jump+'/'+j,'btn')}</div></div>`).join('');
 return intro+`<div class="check">${sectionname(['综合练习','Design challenge'])}${prose(p.check)}<details><summary>${t('核对思路和计算','Check your reasoning')}</summary>${prose(p.key)}</details></div><div class="row">${link(t('所有专题','All paths'),'paths','btn')}${n==='end'?link(t('重看提纲','Revisit outline'),jump,'btn'):''}</div>`;
}
function review(){
 const due=A.filter(a=>S.q[a.id]?.due<=Date.now()).sort((a,b)=>S.q[a.id].due-S.q[b.id].due);
 const list=A.filter(a=>S.star[a.id]),learned=A.filter(a=>S.q[a.id]?.level>0);
 const test=due[0];
 return title(['收藏与温习','Saved entries and review'])+`<div class="blurb">${t('先遮住资料口述，再核对答案。按“能讲清了”后，复习间隔依次为 1、3、7、14、30 天。','Answer from memory, then check your reasoning. Successful recalls schedule another review after 1, 3, 7, 14 or 30 days.')}</div>
 <div class="row">${act('quiz',t('随机抽一道题','Random question'))}${act('random',t('随机读一篇','Random entry'))}</div>
 <div id="quizbox">${test?quizBox(test):''}</div>
 <div class="feature"><h2>${t('到期或待巩固','Due for review')} · ${due.length}</h2>${chapterLinks(due)}</div>
 <div class="feature"><h2>${t('收藏','Bookmarks')} · ${list.length}</h2>${chapterLinks(list)||'<p class="muted">'+t('每篇开头都可以点星号收藏。','Use the star at the top of an entry to save it.')+'</p>'}</div>
 ${fold(t('已掌握','Mastered')+' · '+learned.length,chapterLinks(learned))}`;
}
function quizBox(a){return check(a)+`<div class="row">${link(t('读对应原理','Read the explanation')+' →',a.id)}${act('quiz',t('再来一道','Another question'),'bare push')}</div>`}
function about(){
 let ps=Object.values(photos),publicOnly=ps.some(p=>!p.file);
 return title(['关于本书与图像来源','About this book and image credits'])+
 `<div class="lineitem">${prose(['全书按工程问题编排。短读时读一篇，并用自己的话回答最后一问。双语模式下，每篇末尾有两组专业术语，可以用任一语言搜索。长读时在目录中选择整章，或在专题中按步骤演算，图和练习都可以重复查看。','Entries start with a practical engineering question. For a short session, read one and answer the final question in your own words. Bilingual mode also shows two searchable term pairs per entry. For a deeper session, open a full chapter or work through a study path.'])}</div>`+
 `<div class="lineitem">${prose(['实例中的数值适用于所列假设。板卡照片用于辨识，原理图省略了部分保护及外围电路。实际接线、功率和时序以具体版本的原理图和数据手册为准。实验以低压、限流、可恢复的测试平台为前提。','Numerical examples assume the stated conditions. Photos aid recognition. Concept drawings omit some protection and support circuitry. Check the exact board schematic and datasheet before connecting hardware. Exercises assume a current-limited, low-voltage test setup that can be restored.'])}</div>`+
 `<div class="lineitem">${prose(['阅读位置、书签和复习记录保存在当前浏览器，切换设备或网址时可用 Aa 菜单导出和导入。正文、图示与计算可离线使用，外部技术资料需联网。','Your browser stores reading position, bookmarks and review dates. Use the Aa menu to transfer them between devices or addresses. Reading, diagrams and calculations work offline. External references need a connection.'])}</div>`+
 `<div class="feature"><h2>${t('图片署名与使用范围','Attribution and reuse')}</h2>${prose(publicOnly?['本版未内嵌带 NC 限制的照片。链接指向厂商原始页面，其他照片按各自标注的许可使用。','This edition omits photos with noncommercial restrictions. Product links point to their original pages. Each included photo retains its listed license.']:['本版含采用非商业性许可的 SparkFun 照片，供个人非商业学习使用。各照片按原许可提供，部分为显示需要等比例缩小或转换格式。','This edition includes SparkFun photos licensed for noncommercial use. Each image retains its original license. Some have been resized proportionally or converted for display.'])}
 <p>${ext(t('SparkFun 图片授权说明','SparkFun image license statement'),'https://news.sparkfun.com/735')}</p></div>`+
 ps.map(p=>`<div class="feature"><h3>${h(both(p.name))}${!p.file?' · '+t('仅链接','Link only'):''}</h3>${credit(p)}</div>`).join('')+
 `<h2 style="margin:32px 0 18px">${t('分章参考资料','References by chapter')}</h2>`+chap.map((c,i)=>fold(n2(i+1)+'　'+T(c),B.refs[n2(i+1)].map(([z,e,url])=>ext(t(z,e),url)).join(''))).join('');
}
function goto(route){if(route===current){render();window.scrollTo(0,0)}else{remember();if(!location.hash)history.replaceState(null,'','#'+current);location.hash=route}}
function moveAnchor(id){const a=$('e-'+id);if(a)a.scrollIntoView({block:'start'})}
function render(anchor=null){
 refreshing=true;
 const next=location.hash.slice(1)||S.last||first,same=current===next;
 const open=same?all('#main details').map(x=>x.open):[];
 const liveQuiz=same&&current==='review'?get('#quizbox .check')?.id.slice(5):null;
 current=next;
 let [kind,part,entry]=current.split('/'),c=rows[current],isCh=kind==='ch'&&chapter(part)&&items(part).length>0;
 activeCourse=kind==='path'&&B.paths[Number(part)]?Number(part):null;
 focusId=c?.id||(isCh?(rows[entry]?.ch===part?entry:items(part)[0].id):'');
 reading=!!c||!!isCh||activeCourse!==null;
 setShell();toggleMenu(false);$('search').value='';
 let html='';
 if(c){const n=A.indexOf(c);html=article(c)+neighbors(A[n-1],A[n+1])}
 else if(isCh)html=chapterView(part);
 else if(kind==='atlas')html=photoIndex();
 else if(kind==='labs')html=gallery();
 else if(kind==='lab'&&rows[part]&&labSpecs[part])html=experiment(rows[part]);
 else if(kind==='paths')html=paths();
 else if(activeCourse!==null)html=pathView(activeCourse,entry==='end'?'end':entry===undefined?-1:Number(entry));
 else if(kind==='review')html=review();
 else if(kind==='about')html=about();
 else html=home();
 $('main').innerHTML=`<div class="content ${S.lang!=='bi'&&kind!=='atlas'?'single':''}">${html}</div>`;
 if(!focusId&&activeCourse!==null)focusId=get('.article')?.dataset.id||'';
 if(reading){S.last=current;if(focusId)S.lastFocus=focusId;save()}
 if(liveQuiz&&rows[liveQuiz])$('quizbox').innerHTML=quizBox(rows[liveQuiz]);
 if(same)all('#main details').forEach((el,i)=>el.open=!!open[i]);
 navList();initLabs();
 document.title=(get('#main h1')?.textContent||t('嵌入式工程手册','Embedded Systems Field Guide'))+' · '+t('嵌入式工程手册','Embedded Systems Field Guide');
 requestAnimationFrame(()=>{
  window.scrollTo(0,0);
  if(anchor&&anchor.id){let a=$(anchor.id);if(a){const k=anchor.focus?get(anchor.focus,a):anchor.part!==undefined?get('[data-part="'+anchor.part+'"]',a):a;(k||a).scrollIntoView();window.scrollBy(0,-6)}}
  else if(typeof anchor==='number')window.scrollTo(0,anchor);
  else if(isCh&&entry&&rows[entry]?.ch===part)moveAnchor(entry);
  refreshing=false;
 });
}
function remember(){
 if(!reading||refreshing)return;
 const arts=all('article.article');let here=arts.filter(e=>e.getBoundingClientRect().top<145).at(-1)||arts[0];
 if(here&&here.dataset.id!==focusId){
  let old=get('#indexlist .here');if(old)old.classList.remove('here');
  focusId=here.dataset.id;S.lastFocus=focusId;
  let now=get('[data-sid="'+focusId+'"]');if(now){now.classList.add('here');const parent=now.closest('details');if(parent)parent.open=true}
 }
 S.marks[current]=Math.round(scrollY);save();
}
function retain(){
 if(scrollY<95)return 0;
 const art=all('article.article').filter(e=>e.getBoundingClientRect().top<130).at(-1);if(!art)return scrollY;
 const sect=all('[data-part],.lab,.check',art).filter(e=>e.getBoundingClientRect().top<180).at(-1);
 return {id:art.id,part:sect?.dataset.part,focus:sect?.matches('.lab')?'.lab':sect?.matches('.check')?'.check':''};
}
function openModal(name,content,big=false){
 const d=$('modal');$('modalname').textContent=name;$('inside').innerHTML=content;d.classList.toggle('big',big);if(!d.open)d.showModal();d.scrollTop=0;
}
function settings(){
 openModal(t('阅读设置','Reading preferences'),`<div class="setting">${t('正文字号','Text size')}<div class="row">${[15,17,19,21].map(n=>act('size/'+n,n+' px','',`aria-pressed="${n===S.size}"`)).join('')}</div></div>
 <div class="setting">${t('纸面','Appearance')}<div class="row">${act('theme/light',t('浅色','Light'),'',`aria-pressed="${S.theme==='light'}"`)}${act('theme/night',t('深色','Dark'),'',`aria-pressed="${S.theme==='night'}"`)}</div></div>
 <div class="setting">${t('书签与进度','Bookmarks and progress')}<p class="muted">${persist?t('仅保存在本浏览器。换设备前可导出，导入后合并复习记录和收藏。','Stored in this browser. Export before switching devices. Import merges bookmarks and review records.'):t('当前浏览器未允许保存，离开前请导出进度。','Storage is unavailable. Export progress before closing this tab.')}</p>
 <div class="row">${act('export',t('导出记录','Export'))}${act('import',t('导入记录','Import'))}<input type="file" id="loadfile" accept=".json" hidden></div></div>
 <div class="row" style="margin-top:16px">${link(t('阅读说明与来源','About and credits'),'about')}${act('print',t('打印当前内容','Print current view'),'bare push')}</div>`);
 $('loadfile').onchange=async ev=>{
  const f=ev.target.files[0];if(!f)return;try{
   if(f.size>2000000)throw Error();
   const d=JSON.parse(await f.text());if(d.book!==key||typeof d.star!=='object'||typeof d.q!=='object')throw Error();
   for(const a of A){const id=a.id;if(d.star[id]===true)S.star[id]=true;
    const item=d.q[id];if(item&&Number.isFinite(item.due)&&Number.isInteger(item.level)&&item.level>=0&&item.level<=5)S.q[id]={level:item.level,due:item.due}}
   for(const [key,val] of Object.entries(d.course||{}))if(/^\d{1,2}-\d$/.test(key)&&val===true)S.course[key]=true;
   if(typeof d.lastFocus==='string'&&rows[d.lastFocus]){S.lastFocus=d.lastFocus;S.last=d.lastFocus}
   if(typeof d.last==='string'&&/^(ch\/[0-9]{2}(\/[a-z0-9-]+)?|path\/[0-9]{1,2}(\/(\d|end))?)$/.test(d.last))S.last=d.last;
   if(d.marks&&Number.isFinite(d.marks[S.last]))S.marks[S.last]=d.marks[S.last];
   save();$('modal').close();goto('review');tip(t('已合并学习记录','Progress imported'))
  }catch{tip(t('文件格式不正确','Invalid progress file'));$('modal').close()}
 };
}
function drawerClick(e){
 const lang=e.target.closest('[data-lang]')?.dataset.lang;
 if(lang){let a=retain();S.lang=lang;save();render(a);return}
 const a=e.target.closest('a[href^="#"]');
 if(a){e.preventDefault();if($('modal').open)$('modal').close();toggleMenu(false);goto(a.hash.slice(1));return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.zoom){
  const p=photos[b.dataset.zoom];
  openModal(both(p.name),magnifier(`<img src="${p.file}" alt="${h(T(p.name))}">`)+`${prose(p.cap)}${credit(p)}<div class="row" style="margin-top:12px">${link(t('读原理','Read the entry'),p.id,'btn')}</div>`,true);return
 }
 if(b.dataset.draw){drawLarge(b.dataset.draw,S.lang==='en');return}
 const job=b.dataset.act;if(!job)return;
 const [op,k,j]=job.split('/');
 if(op==='size'||op==='theme'){const where=retain();S[op]=op==='size'?Number(k):k;save();render(where);settings()}
 if(op==='flip')drawLarge(k,j==='1');
 if(op==='magnify'){
  let box=get('.magnify'),big=box.classList.toggle('closer');
  b.textContent=big?t('适应屏幕 －','Fit to screen −'):t('放大细节 ＋','Zoom in +');b.setAttribute('aria-pressed',String(big));
  box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=(box.scrollHeight-box.clientHeight)/2;
 }
 if(op==='random'){const unread=A.filter(a=>a.id!==focusId&&!S.q[a.id]?.level);let r=unread.length?unread:A;goto(r[Math.floor(Math.random()*r.length)].id)}
 if(op==='star'){
   if(S.star[k])delete S.star[k];else S.star[k]=true;
   b.setAttribute('aria-pressed',String(!!S.star[k]));b.textContent=S.star[k]?'★ '+t('已收藏','Saved'):'☆ '+t('收藏','Save');save();tip(S.star[k]?t('已加入收藏','Saved'):t('已移出收藏','Removed'))
 }
 if(op==='quiz'){let seen=get('#quizbox .check')?.id;const pool=A.filter(z=>seen!=='test-'+z.id);$('quizbox').innerHTML=quizBox(pool[Math.floor(Math.random()*pool.length)]);$('quizbox').scrollIntoView({block:'start'})}
 if(op==='pass'||op==='again'){
  let cur=S.q[k]||{level:0},now=Date.now();
  let level=op==='again'?0:Math.min(5,cur.level+(cur.due>now?0:1));
  S.q[k]={level,due:now+[0,1,3,7,14,30][level]*86400000};save();
  if(current==='review'){current='';render();tip(stateText(k))}
  else{let el=$('state-'+k);if(el)el.textContent=stateText(k);navList(false)}
 }
 if(op==='finish'){S.course[k+'-'+j]=true;save();goto('path/'+k+'/'+(+j+1>=B.paths[k].steps.length?'end':+j+1))}
 if(op==='print'){$('modal').close();window.print()}
 if(op==='export'){const dest=URL.createObjectURL(new Blob([JSON.stringify({...S,book:key})],{type:'application/json'}));let an=document.createElement('a');an.href=dest;an.download='embedded-reading.json';an.click();setTimeout(()=>URL.revokeObjectURL(dest),1000)}
 if(op==='import')$('loadfile').click();
}
function magnifier(body){
 return `<div class="magnify">${body}</div><button data-act="magnify" aria-pressed="false" class="resize">${t('放大细节','Zoom in')} ＋</button>`
}
function drawLarge(k,en){
 openModal(T(rows[k].f[0]),magnifier(`<div class="diagram">${fig(k,en)}</div>`)+`<div class="row">${act('flip/'+k+'/'+(en?'0':'1'),en?'中文图示':'English labels')}</div>`,true);
}
$('hamb').onclick=()=>toggleMenu(!document.body.classList.contains('menu'));
$('veil').onclick=()=>toggleMenu(false);
$('prefs').onclick=settings;$('dismiss').onclick=()=>$('modal').close();
$('search').addEventListener('input',()=>navList(false));
document.addEventListener('click',drawerClick);
document.addEventListener('keydown',e=>{
 if($('modal').open)return;
 if(e.key==='Escape'){if($('search').value){$('search').value='';navList()}else toggleMenu(false)}
 if(e.target===$('search')&&e.key==='Enter'&&!e.isComposing){const el=get('.result');if(el)el.click();return}
 if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();toggleMenu(true);$('search').focus()}
});
let scrollTask;
window.addEventListener('scroll',()=>{clearTimeout(scrollTask);scrollTask=setTimeout(remember,170)},{passive:true});
addEventListener('hashchange',()=>{clearTimeout(scrollTask);render(S.marks[location.hash.slice(1)]??null)});
window.addEventListener('pagehide',remember);
window.matchMedia('(max-width:925px)').addEventListener('change',()=>{toggleMenu(false);setShell()});
if('scrollRestoration' in history)history.scrollRestoration='manual';
const initial=location.hash.slice(1)||S.last;
render(S.marks[initial]??null);
})();
if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
