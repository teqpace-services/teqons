import {p,dot,fillp,gap,soft,ring,rev,arc,box,shape,solid,head,badge,sign,cutShape} from './parts.mjs';
const th='stroke-width="1.500" ',f=v=>+v.toFixed(3);
// the same axes and bars as Business, so the two sections sit together
const AX='M3.600 3.600L3.600 16.400C3.600 19.200 4.800 20.400 7.600 20.400L20.400 20.400';
const b=(x,y0,y1=20.800,w=4.800)=>box(x,y0,x+w,y1,1.700);
const ax=(o,x={})=>['','',o,{line:AX,st:2.600,thin:1,...x}];
// a ring piece with round ends
const band=(cx,cy,R,r,a0,a1)=>{const m=(R+r)/2,h=(R-r)/2,c=a=>[f(cx+m*Math.cos(a*Math.PI/180)),f(cy+m*Math.sin(a*Math.PI/180))],[x1,y1]=c(a1),[x0,y0]=c(a0);
 return arc(cx,cy,R,a0,a1)+arc(x1,y1,h,a1,a1+180).replace('M','L')+arc(cx,cy,r,a1,a0).replace('M','L')+arc(x0,y0,h,a0+180,a0+360).replace('M','L')+'Z'};
// gauge: three pieces of dial, one lit, and a needle
const SEG=[[184,236],[244,296],[304,356]];
const gauge=(lit,deg)=>{const a=deg*Math.PI/180,x=f(12+4.200*Math.cos(a)),y=f(16.400+4.200*Math.sin(a));
 return[SEG.filter((_,i)=>i!==lit).map(([a0,a1])=>band(12,16.400,9.600,6.800,a0,a1)).join(''),'',shape(band(12,16.400,9.600,6.800,...SEG[lit]))+p(`M12 16.400L${x} ${y}`)+solid(12,16.400,1.600),{f:[12,10,3]}]};
// isometric column
const col=(c,top,bot,w=5)=>soft([[c-w/2,top],[c,top-w/4],[c+w/2,top],[c+w/2,bot],[c,bot+w/4],[c-w/2,bot]],[.6,.6,.6,.6,.6,.6]);
const colIn=(c,top,bot,w=5)=>`M${f(c-w/2+.4)} ${f(top+.2)}L${c} ${f(top+w/4)}L${f(c+w/2-.4)} ${f(top+.2)}M${c} ${f(top+w/4)}V${f(bot+w/4-.4)}`;
const sec=(r,a0,a1)=>'M12 12'+arc(12,12,r,a0,a1).replace('M','L')+'Z';
const BASE=[b(2.800,12.400)+b(9.600,8)+b(16.400,3.200),'',''];
const card=(arrow)=>[box(2.400,4.600,21.600,19.400,3.400),p('M5.800 9.200h6.400M5.800 14.800h4'),arrow,{f:[17,8,3.200]}];
export const ICONS={
 // bars
 'chart-bar-down':[b(2.800,9)+b(9.600,12.400)+b(16.400,15.600),'',p('M3.400 3.400C8.600 3.600 12.600 5.600 16 9'+head(17,10.200,48,.520)),{f:[6,10,3.200]}],
 'chart-stacked':[box(2.800,14.400,7.600,20.800,1.500)+box(9.600,11.600,14.400,20.800,1.500)+box(16.400,15.800,21.200,20.800,1.500),'',shape(box(2.800,8.200,7.600,11.600,1.300))+shape(box(9.600,3.200,14.400,8.800,1.300))+shape(box(16.400,10.200,21.200,13,1.300)),{f:[12,6,3.200]}],
 'chart-grouped':[box(2.600,7.400,6.800,20.800,1.500)+box(12.600,10.400,16.800,20.800,1.500),'',p('M9.800 20V12.400M19.800 20V5.600','stroke-width="2.800" '),{f:[12,8,3]}],
 'chart-histogram':[soft([[2.600,20.800],[2.600,15.400],[5.800,15.400],[5.800,10.600],[9,10.600],[9,4.400],[15,4.400],[15,9],[18.200,9],[18.200,14.600],[21.400,14.600],[21.400,20.800]],[1,1,.4,.4,.4,1,1,.4,.4,.4,1,1]),p('M5.800 16.400V20M9 11.600V20M12 5.400V20M15 10V20M18.200 15.600V20',th),'',{f:[16,8,3]}],
 'chart-waterfall':[b(3.400,12.400,20.800,3)+b(17.800,7,20.800,3),'',shape(b(8.200,6.600,11.400,3))+shape(b(13,3,7.400,3)),{f:[9,16,3]}],
 'chart-gantt':[box(2.600,4,12.600,7.600,1.800)+box(11.400,16.400,21.400,20,1.800),'',shape(box(7.400,10.200,16.600,13.800,1.800)),{f:[17,6,3]}],
 'chart-bar-split':[box(2.600,4,12.200,7.600,1.800)+box(2.600,10.200,7.800,13.800,1.800)+box(2.600,16.400,15.400,20,1.800),'',shape(box(15,4,21.400,7.600,1.800))+shape(box(10.600,10.200,21.400,13.800,1.800))+shape(box(18.200,16.400,21.400,20,1.500)),{f:[17,12,3]}],
 'chart-goal':[b(2.800,12.400)+b(9.600,9.200)+b(16.400,11),'',p('M2.800 5.600h2.400M7.400 5.600h2.400M12 5.600h2.400M16.600 5.600h2.400M21.200 5.600h.01'),{f:[12,12,3.200]}],
 'chart-mixed':[b(2.800,13.400)+b(9.600,11)+b(16.400,8.600),'',p('M5.200 8.400L12 5.600L18.800 3.400')+solid(5.200,8.400,1.700)+solid(12,5.600,1.700)+solid(18.800,3.400,1.700),{f:[12,15,3.200]}],
 'chart-3d':[col(5.200,13,19.400)+col(12,9,19.400)+col(18.800,4.600,19.400),p(colIn(5.200,13,19.400)+colIn(12,9,19.400)+colIn(18.800,4.600,19.400),th),'',{f:[12,14,3.200]}],
 // lines and dots on axes
 'chart-scatter':ax(p('M8.400 15.600h.01M11 11.800h.01M14.800 13.400h.01M16.400 8.400h.01M19.600 5.800h.01','stroke-width="3.200" '),{f:[14,10,3.200]}),
 'chart-bubble':ax(shape(ring(9.400,14.600,2.200))+shape(ring(15.600,9,3.400))+shape(ring(18.600,15.800,1.500)),{f:[14,10,3.200]}),
 'chart-regression':ax(p('M7.200 17.400L20.400 5.400')+p('M9 13h.01M13.400 16.400h.01M14 8.400h.01M18.400 11h.01M11.200 9.400h.01','stroke-width="2.600" '),{f:[14,10,3.200]}),
 'chart-lines':ax(p('M7.600 15.400L11 11.400L14 13.600L20 6.600')+p('M7.600 9.600L11 7.200L14.400 9.200L20 12',th),{f:[14,10,3.200]}),
 'chart-step':ax(p('M7.600 16.400H10.800V12.200H14.400V8.200H17.400V4.800H20.400'),{f:[14,10,3.200]}),
 'chart-forecast':ax(p('M7.600 15.800L10.400 12.200L13.200 13.800')+dot(15.600,11.400,2.400)+dot(17.800,9.200,2.400)+dot(20,7,2.400),{f:[14,10,3.200]}),
 'chart-area-stacked':['M3 20.800V15.200L7.600 11.800L12 14L16.600 9.600L21 12V20.800Z','',p('M3 10.200L7.600 6.600L12 8.800L16.600 4L21 6.400'),{f:[12,15,3.200]}],
 'chart-range':['M2.600 10.600C6 7.400 9 11.600 12 9.400S18 5.400 21.400 7.400V13.600C18 12 15 15.400 12 17.400S6 17.600 2.600 19Z',p('M3.800 14.600C7 12.400 9.400 15.200 12 13.400S17.400 9.800 20.400 10.400',th),'',{f:[12,6,3]}],
 'chart-sparkline':[box(2.400,5,21.600,19,3.400),p('M5.400 14.600L8.400 11.400L11 13.400L14.400 9.400L16.400 11'),solid(18.400,9,1.800),{f:[8,8,3]}],
 'chart-axis':sign('M4 3.400V20H20.600',head(4,2.800,-90,.420)+head(21.200,20,0,.420),{st:2.400,aw:2,f:[13,12,3]}),
 'chart-quadrant':sign('M12 2.800V21.200M2.800 12H21.200','M7.200 7.400h.01M17 6.400h.01M16.400 16.800h.01M6.600 16h.01',{st:2.200,aw:3.400,f:[17,7,3]}),
 'chart-slope':sign('M4.400 3V21M19.600 3V21','M4.400 15.400L19.600 6.800M4.400 8.600L19.600 17',{st:2.400,aw:2,f:[12,12,3]}),
 'chart-dumbbell':['','',solid(5,5.600,2)+solid(14.600,5.600,2)+solid(9,12,2)+solid(19,12,2)+solid(4.400,18.400,2)+solid(11.400,18.400,2),{line:'M5 5.600H14.600M9 12H19M4.400 18.400H11.400',st:2.200,f:[12,12,3]}],
 'chart-lollipop':['','',solid(5.400,11.200,2.200)+solid(10,6.400,2.200)+solid(14.600,13,2.200)+solid(19.200,4.400,2.200),{line:'M2.400 20.800H21.600M5.400 20V13.600M10 20V8.800M14.600 20V15.400M19.200 20V6.800',st:2,f:[12,12,3]}],
 'bell-curve':sign('M2.200 19.200C6 19.200 7.400 4.800 12 4.800S18 19.200 21.800 19.200','M12 8.600V19.400M2.200 21.600H21.800',{st:2.600,aw:1.800,f:[16,10,3]}),
 'trend-flat':sign('M2.800 14C5 11 7.400 11 9.600 13.400C11.800 15.800 14.200 13.200 18.400 12.200',head(20.600,11.800,-10,.580),{st:2.800,f:[12,12,3]}),
 // circles and dials
 'progress-ring':[ring(12,12,9.400)+rev(12,12,5.600),'',p(arc(12,12,7.500,-90,150),'stroke-width="2.200" '),{f:[16,6,3]}],
 'chart-rings':sign(arc(12,12,9.200,-90,195)+arc(12,12,3.200,-90,150),arc(12,12,6.200,-90,95),{st:2.400,aw:2.400,f:[16,6,3]}),
 'chart-sunburst':[ring(12,12,5.400)+rev(12,12,2.400),p('M12 6.900V9.300M7.300 13.700L9.400 12.800M16.700 13.700L14.600 12.800',th),shape(band(12,12,10,7.600,-88,32))+shape(band(12,12,10,7.600,40,148))+shape(band(12,12,10,7.600,156,264)),{f:[16,6,3]}],
 'chart-radar':[hex(12,12,9.600),p('M12 12V3.600M12 12L19.200 16.200M12 12L4.800 16.200',th),shape(soft([[12,5.400],[17,14.800],[8,16.400],[7.200,9.200]],1.200)),{f:[16,6,3]}],
 'gauge-low':gauge(0,210),'gauge-mid':gauge(1,270),'gauge-high':gauge(2,330),
 'chart-bullet':[box(2.400,7.600,21.600,16.400,2.600),'',p('M5.400 12H13.800','stroke-width="2.800" ')+p('M17.400 9.600V14.400','stroke-width="2.200" '),{f:[16,7,3]}],
 'chart-progress':[box(2.600,3.600,21.400,8,2.200)+box(2.600,9.800,21.400,14.200,2.200)+box(2.600,16,21.400,20.400,2.200),'',p('M5 5.800H15.400M5 12H10.400M5 18.200H18.600','stroke-width="1.900" '),{f:[16,6,3]}],
 // grids and tables
 'chart-heatmap':[[3,9.600,16.200].flatMap(x=>[3,9.600,16.200].map(y=>box(x,y,x+4.800,y+4.800,1.400))).join(''),'',fillp(box(3,3,7.800,7.800,1.400))+fillp(box(9.600,9.600,14.400,14.400,1.400))+fillp(box(16.200,9.600,21,14.400,1.400))+fillp(box(9.600,16.200,14.400,21,1.400)),{f:[18,6,3]}],
 'chart-cohort':[box(3,3,7.800,7.800,1.400)+box(9.600,3,14.400,7.800,1.400)+box(16.200,3,21,7.800,1.400)+box(3,9.600,7.800,14.400,1.400)+box(9.600,9.600,14.400,14.400,1.400)+box(3,16.200,7.800,21,1.400),'',fillp(box(3,3,7.800,7.800,1.400))+fillp(box(9.600,3,14.400,7.800,1.400))+fillp(box(3,9.600,7.800,14.400,1.400)),{f:[16,16,3]}],
 'chart-treemap':[box(2.600,3.400,21.400,20.600,2.800),p('M12.400 4.200V19.800M3.400 13.200H12.400M12.400 10H20.600M16.600 10V19.800'),'',{f:[8,8,3.400]}],
 'pivot-table':[box(2.600,2.600,21.400,21.400,3),p('M3.400 8.400H20.600M8.400 3.400V20.600'),p('M17.400 12.200C17.400 15 15.400 17 12.400 17'+head(17.400,11.200,-90,.340)+head(11.400,17,180,.340)),{f:[16,8,3]}],
 'chart-sankey':[box(2.600,3.400,5.400,11.400,1.200)+box(2.600,13.400,5.400,20.600,1.200)+box(18.600,3.400,21.400,9.400,1.200)+box(18.600,11.400,21.400,20.600,1.200),'',p('M7.600 6.400H16.400M7.600 9.400C12.400 9.400 12 15 16.400 15M7.600 17C12 17 12 17.600 16.400 17.600','stroke-width="2.200" '),{f:[12,12,3]}],
 'chart-pyramid':[soft([[12,2.600],[14.800,8],[9.200,8]],[.8,.8,.8])+soft([[4.300,17.400],[19.700,17.400],[21.600,21],[2.400,21]],[.8,.8,.8,.8]),'',shape(soft([[8.100,10],[15.900,10],[18.700,15.400],[5.300,15.400]],[.8,.8,.8,.8])),{f:[16,8,3]}],
 'chart-legend':['','',shape(box(3,3.800,7.200,8,1.200))+shape(box(3,9.900,7.200,14.100,1.200))+shape(box(3,16,7.200,20.200,1.200)),{line:'M10.600 5.900H20.800M10.600 12H20.800M10.600 18.100H17',st:2.200,f:[16,12,3]}],
 timeline:['','',solid(5.600,12,2.200)+solid(12,12,2.200)+solid(18.400,12,2.200)+p('M5.600 8.400V4.600M12 15.600V19.400M18.400 8.400V4.600'),{line:'M2.400 12H21.600',st:2.200,lm:1,cut:`<circle cx="5.600" cy="12" r="3.600" fill="#000"/><circle cx="12" cy="12" r="3.600" fill="#000"/><circle cx="18.400" cy="12" r="3.600" fill="#000"/>`,f:[12,6,3]}],
 dashboard:[box(2.400,3.600,21.600,20.400,3.200),p(arc(8.200,12,3.400,180,360)+'M8.200 12L9.900 10.300')+p('M14.400 12V9.200M17.600 12V7',th)+p('M5.600 16.400H18.400'),'',{f:[16,8,3]}],
 'stat-up':card(p('M16.600 15.800V8.200'+head(16.600,7.400,-90,.400))),'stat-down':card(p('M16.600 7.400V15'+head(16.600,15.800,90,.400))),
 // the bar chart with a corner badge
 'chart-add':badge(BASE,'add'),'chart-remove':badge(BASE,'remove'),'chart-search':badge(BASE,'search'),'chart-time':badge(BASE,'time'),'chart-lock':badge(BASE,'lock'),'chart-star':badge(BASE,'star'),'chart-tick':badge(BASE,'tick'),
 'chart-diverging':[box(2.800,4.600,6,9.600,1.200)+box(13.200,2.600,16.400,9.600,1.200),'',shape(box(8,14.400,11.200,19.600,1.200))+shape(box(18.400,14.400,21.600,21.400,1.200))+p('M2.400 12H21.600'),{f:[12,6,3]}],
 venn:sign(ring(9,9.400,5.600)+ring(15,9.400,5.600)+ring(12,14.600,5.600),'M12 11.200h.01',{st:2,aw:3.200,f:[16,8,3]}),
 'chart-polar':[sec(6.400,-90,0)+sec(7.800,90,180)+sec(5.400,180,270),'',shape(sec(9.600,0,90)),{lm:1,cut:gap('M12 2V22M2 12H22',2),f:[16,6,3]}],
 'ai-chart':[b(2.800,13)+b(9.600,9),'',shape('M18.600 2.200C19 2.200 19.200 2.400 19.300 2.900C19.700 4.800 20.400 5.500 22.300 5.900C22.800 6 23 6.200 23 6.600S22.800 7.200 22.300 7.300C20.400 7.700 19.700 8.400 19.300 10.300C19.200 10.800 19 11 18.600 11S18 10.800 17.900 10.300C17.500 8.400 16.800 7.700 14.900 7.300C14.400 7.200 14.200 7 14.200 6.600S14.400 6 14.900 5.900C16.800 5.500 17.500 4.800 17.900 2.900C18 2.400 18.200 2.200 18.600 2.200Z')+shape(b(16.400,14.200)),{f:[12,14,3.200]}],
 'chart-error-bars':[b(2.800,11)+b(9.600,7.600)+b(16.400,12.600),'',p('M5.200 9V5.400M4 5.400H6.400M12 5.600V2.400M10.800 2.400H13.200M18.800 10.600V7.200M17.600 7.200H20',th),{f:[12,14,3.200]}],
 'chart-settings':badge(BASE,'gear'),'chart-user':badge(BASE,'person'),
};
function hex(cx,cy,r){return soft([0,1,2,3,4,5].map(i=>[cx+r*Math.sin(i*Math.PI/3),cy-r*Math.cos(i*Math.PI/3)]),1.600)}
export const COLOURS=Object.fromEntries(('chart-bar-down:br chart-stacked:bo chart-grouped:vy chart-histogram:ty chart-waterfall:go chart-gantt:kv chart-bar-split:by chart-goal:gr chart-mixed:bo chart-3d:vy '+
 'chart-scatter:bo chart-bubble:vp chart-regression:dy chart-lines:ty chart-step:go chart-forecast:vy chart-area-stacked:tv chart-range:ko chart-sparkline:hg chart-axis:do chart-quadrant:vy chart-slope:bo chart-dumbbell:to chart-lollipop:pv bell-curve:vy trend-flat:by '+
 'progress-ring:sg chart-rings:gr chart-sunburst:yo chart-radar:kv gauge-low:sr gauge-mid:sy gauge-high:sg chart-bullet:so chart-progress:sb '+
 'chart-heatmap:yr chart-cohort:kb chart-treemap:gy pivot-table:hb chart-sankey:to chart-pyramid:by chart-legend:do timeline:by dashboard:dy stat-up:hg stat-down:hr '+
 'chart-add:bo chart-remove:bo chart-search:bo chart-time:bo chart-lock:bo chart-star:bo chart-tick:bo chart-settings:bo chart-user:bo chart-diverging:to venn:vy chart-polar:po ai-chart:vy chart-error-bars:bo').split(' ').map(x=>x.split(':')));
export const TITLE='Charts and data';
export const GROUPS=[
 ['Bars',['chart-bar-down','chart-stacked','chart-grouped','chart-histogram','chart-waterfall','chart-gantt','chart-bar-split','chart-goal','chart-mixed','chart-3d','chart-diverging','chart-error-bars','ai-chart']],
 ['Lines and dots',['chart-scatter','chart-bubble','chart-regression','chart-lines','chart-step','chart-forecast','chart-area-stacked','chart-range','chart-sparkline','chart-axis','chart-quadrant','chart-slope','chart-dumbbell','chart-lollipop','bell-curve','trend-flat']],
 ['Rings and dials',['progress-ring','chart-rings','chart-sunburst','chart-radar','gauge-low','gauge-mid','gauge-high','chart-bullet','chart-progress','chart-polar','venn']],
 ['Tables and boards',['chart-heatmap','chart-cohort','chart-treemap','pivot-table','chart-sankey','chart-pyramid','chart-legend','timeline','dashboard','stat-up','stat-down']],
 ['Chart badges',['chart-add','chart-remove','chart-search','chart-time','chart-lock','chart-star','chart-tick','chart-settings','chart-user']],
];
