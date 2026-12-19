import {p,dot,fillp,gap,ring,arc,box,CIRCLE,SQUARE,HEX,GEAR,mark,sign,solid,shape,hole,cutShape} from './parts.mjs';
const PILL=(x,y)=>box(x-2.500,y-3.200,x+2.500,y+3.200,2),KV=[[7.200,14.800],[16.800,8.600]],KH=[[15.600,7.400],[8.400,16.600]];
const D=dot(7.800,12,2.500)+dot(12,12,2.500)+dot(16.200,12,2.500);
const ds=(a,b)=>[ring(...a,2.200)+ring(...b,2.200),'',solid(12,12,2.200),{line:ring(...a,.850)+ring(...b,.850),lineOut:dot(12,12,3.450),f:[b[0]-1.500,b[1]-2,2]}];
const fl=k=>['','',mark(k),{line:'M3.600 5.800h16.800M6.200 11.400h9.600M8.800 17h2.600',st:2.500,aw:2,thin:1}];
export const ICONS={
 settings:[GEAR,p(arc(12,12,3.500,-60,210))+dot(12,12,2.200),''],'settings-2':[HEX,p(ring(12,12,3.200)),''],
 tune:['','',KH.map(k=>solid(...k,2.300)).join(''),{line:'M3.200 7.400h17.600M3.200 16.600h17.600',st:2.500,thin:1,nogap:1,aw:1.750,lm:1,cut:KH.map(k=>hole(...k,4.300)).join(''),lcut:KH.map(k=>hole(...k,2.300)).join('')}],
 'sliders-vertical':['','',KV.map(k=>shape(PILL(...k))).join(''),{line:'M7.200 3.200v17.600M16.800 3.200v17.600',st:2.500,thin:1,nogap:1,aw:1.750,lm:1,cut:KV.map(k=>cutShape(PILL(...k),4)).join(''),lcut:KV.map(k=>cutShape(PILL(...k),0)).join('')}],
 'toggle-on':[box(2,5.600,22,18.400,6.200),fillp(ring(15.600,12,2.900),1),''],'toggle-off':[box(2,5.600,22,18.400,6.200),p(ring(8.400,12,2.600)),''],
 menu:sign('M4 6h16M4 18h16','M4 12h9.600',{st:2.700}),
 'radio-on':[CIRCLE+'M12 5.800a6.200 6.200 0 1 0 0 12.400a6.200 6.200 0 1 0 0-12.400Z','',solid(12,12,3),{line:CIRCLE,lineOut:fillp(ring(12,12,3.600),1),f:[18,6.500,4]}],'radio-off':[CIRCLE+'M12 5.800a6.200 6.200 0 1 0 0 12.400a6.200 6.200 0 1 0 0-12.400Z','','',{line:CIRCLE}],
 dots:ds([5,12],[19,12]),'dots-v':ds([12,5],[12,19]),'more-square':[SQUARE,D,''],'more-circle':[CIRCLE,D,''],
 customize:sign('M4.800 19.200L13.800 10.200'+arc(16.700,7.300,3.700,10,260),'M4.800 4.800L9 9M14.800 14.800L19.200 19.200',{st:2.600}),
 'category-2':[ring(6.800,6.800,3.700)+ring(6.800,17.200,3.700)+ring(17.200,17.200,3.700),'',solid(17.200,6.800,3.700),{f:[19.800,14,3.400]}],
 apps:[[0,1,2].flatMap(i=>[0,1,2].map(j=>i===1&&j===1?'':box(2.800+6.900*i,2.800+6.900*j,7.400+6.900*i,7.400+6.900*j,1.600))).join(''),'',shape(box(9.700,9.700,14.300,14.300,1.600)),{f:[18.800,8.200,3.600]}],
 filter:['','',solid(12,18.200,2),{line:'M3.400 5.600h17.200M7 11.700h10',st:2.700,thin:1,lineOut:dot(12,18,3.200)}],'filter-square':[SQUARE,p('M7.300 8.600h9.400M9.200 12.200h5.600M11 15.800h2'),''],'filter-add':fl('add'),'filter-remove':fl('remove'),'filter-search':fl('search'),
};
export const TITLE='Settings';
export const GROUPS=[['Controls',['settings','settings-2','tune','sliders-vertical','toggle-on','toggle-off','radio-on','radio-off','customize']],['Menus and filters',['menu','dots','dots-v','more-square','more-circle','category-2','apps']],['Filter',['filter','filter-square','filter-add','filter-remove','filter-search']]];
