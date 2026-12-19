import {p,dot,turn,ring,head,box,SQUARE,CORNERS,sign,shape,solid,cutShape} from './parts.mjs';
const s=(d,w)=>[SQUARE,p(d,w?`stroke-width="${w}" `:''),''],C=(i,j,r=2.400)=>box(2.800+10.800*i,2.800+10.800*j,10.400+10.800*i,10.400+10.800*j,r),G3=C(0,0)+C(1,0)+C(0,1),F={f:[20,11.500,3.500]};
const N9=(i,j)=>box(2.600+7.100*i,2.600+7.100*j,7.200+7.100*i,7.200+7.100*j,1.500),all=[0,1,2].flatMap(i=>[0,1,2].map(j=>[i,j]));
const r=(d,a)=>turn(d,a,12,12),CEN=box(3.600,4.600,20.400,9.600,1.900)+box(6.600,14.400,17.400,19.400,1.900),CA='M12 1.200L12 1.800M12 11.800L12 12.200M12 22.200L12 22.800';
const AL=box(6.800,4.400,21.400,10,2)+box(6.800,14,15.600,19.600,2),AA='M2.800 3L2.800 21',ali=(a,f)=>[r(AL,a),'',p(r(AA,a)),{f}];
const DB=box(8.600,5.800,15.400,18.200,2.400),DA='M3.400 3L3.400 21M20.600 3L20.600 21';
const COR='M3.600 9.800L3.600 7.200C3.600 4.600 4.600 3.600 7.200 3.600L9.800 3.600',HF=box(2.800,3,9.800,21,3);
const OUTB='M12.600 7L15.200 7C16.600 7 17 7.400 17 8.800L17 11.400',INB='M13.200 6.400L13.200 9C13.200 10.400 13.600 10.800 15 10.800L17.600 10.800';
export const ICONS={
 grid:s('M9.200 4v16M14.800 4v16M4 9.200h16M4 14.800h16','1.500'),categories:[C(0,0)+C(0,1)+C(1,1),'',solid(17.400,6.600,3.900),{f:[20,14,3.400]}],dash:[box(2.800,2.800,10.400,12.800,2.400)+box(13.600,11.200,21.200,21.200,2.400)+box(2.800,16,10.400,21.200,2),'',shape(box(13.600,2.800,21.200,8,2)),{f:[9.500,4,3.500]}],
 'grid-2x2':[C(0,0)+C(1,1),'',shape(C(1,0)+C(0,1)),{f:[10,4,3.300]}],'grid-3x3':[all.filter(q=>q[0]+q[1]!==2).map(q=>N9(...q)).join(''),'',shape(all.filter(q=>q[0]+q[1]===2).map(q=>N9(...q)).join('')),{f:[14.500,5,3]}],
 'grid-add':[G3,'',p('M17.400 13.800v7.200M13.800 17.400h7.200'),{f:[20,4,3.500]}],'grid-remove':[G3,'',p('M13.800 17.400h7.200'),{f:[20,4,3.500]}],'grid-list':[C(0,0)+C(0,1),'',p('M14.200 4.800h7M14.200 8.600h4.200M14.200 15.600h7M14.200 19.400h4.200'),{f:[9.800,4,3.500]}],
 table:[box(2.400,3.400,21.600,20.600,4),p('M3.300 9.200h17.400M3.300 14.800h17.400M9.400 10v9.700'),''],'table-r':['M12 3.600C18 3.600 22 5.200 22 7.600C22 10 18 11.600 12 11.600C6 11.600 2 10 2 7.600C2 5.200 6 3.600 12 3.600Z','',p('M12 14.600V19.400M6.800 21.200C8 19.900 9.800 19.400 12 19.400C14.200 19.400 16 19.900 17.200 21.200'),{f:[19,5.500,3.600]}],
 drag:[[5,19].map(y=>ring(8.400,y,1.700)+ring(15.600,y,1.700)).join(''),'',solid(8.400,12,1.700)+solid(15.600,12,1.700),{f:[16.800,4,2.200]}],
 'layout-1':[box(2.800,2.800,10.400,21.200,2.600)+C(1,1),'',shape(C(1,0)),{f:[9.800,4.500,3.500]}],'layout-sidebar-left':s('M9.600 4v16M6.200 8.200h.500M6.200 11.600h.500'),'layout-sidebar-right':s('M14.400 4v16M17.300 8.200h.500M17.300 11.600h.500'),'layout-header':s('M4 9.200h16M7.200 6.400h3'),'layout-footer':s('M4 14.800h16M7.200 17.600h3'),
 'layout-columns-2':s('M12 4v16'),'layout-columns-3':s('M9.200 4v16M14.800 4v16'),'layout-rows-2':s('M4 12h16'),'layout-rows-3':s('M4 9.200h16M4 14.800h16'),'layout-quarters':s('M12 4v16M4 12h16'),
 'layout-split-vertical':[HF,'',shape(r(HF,180)),{f:[9.500,5,3.500]}],'layout-split-horizontal':[r(HF,90),'',shape(r(HF,-90)),{f:[19.500,4.500,3.500]}],
 'layout-masonry':[box(2.400,2.800,6.800,12.800,1.700)+box(2.400,16.400,6.800,21.200,1.600)+box(9.800,11.200,14.200,21.200,1.700)+box(17.200,2.800,21.600,9.800,1.700)+box(17.200,13.400,21.600,21.200,1.700),'',shape(box(9.800,2.800,14.200,7.600,1.600)),{f:[21.500,11.500,3]}],
 'layout-cards':[box(2.400,3.400,10.200,20.600,2.700)+box(13.800,3.400,21.600,20.600,2.700),p('M3.300 10.800h6M14.700 10.800h6M5.300 14.600h2M16.700 14.600h2'),'',{f:[20,5,3.900]}],kanban:s('M8 7.800v8.400M12 7.800v4M16 7.800v6.200','2.200'),
 'align-h-center':[CEN,'',p(CA),{f:[18.500,5,3.300]}],'align-v-center':[r(CEN,-90),'',p(r(CA,90)),{f:[8,4.500,3.300]}],
 'align-objects-left':ali(0,[20,5,3.400]),'align-objects-right':ali(180,[18.500,14.500,3.400]),'align-objects-top':ali(90,[19,7.500,3.400]),'align-objects-bottom':ali(-90,[9.500,4,3.400]),
 'distribute-h':[DB,'',p(DA),{f:[14.800,7,3.400]}],'distribute-v':[r(DB,90),'',p(r(DA,90)),{f:[17,9,3.400]}],
 maximize:s(OUTB+r(OUTB,180)),minimize:s(INB+r(INB,180)),
 resize:sign(COR+r(COR,180),'M8 16L16 8'+head(17,7,-45,.480)+head(7,17,135,.480),{st:2.600,aw:2.200}),
 scale:[box(2.800,2.800,21.200,21.200,4.800),p('M12 12L15.600 8.400'+head(16.600,7.400,-45,.480)),shape(box(2.800,14,10,21.200,2.300)),{lm:1,cut:cutShape(box(2.800,14,10,21.200,2.300),4.600),f:[19,5,4]}],
 group:[box(6.800,6.800,11.600,11.600,1.500)+ring(15.200,15.200,2.500),'',p(CORNERS),{f:[12.500,7,2.600]}],ungroup:[C(0,0)+ring(17.400,17.400,3.900),'',p([90,270].map(a=>r(COR,a)).join('')),{f:[9.800,4,3.300]}],
 selection:sign(CORNERS,[0,90,180,270].map(a=>r('M11.700 3.800L12.300 3.800',a)).join(''),{st:2.600}),
};
export const TITLE='Layout';
export const GROUPS=[['Grids and tables',['grid','categories','dash','grid-2x2','grid-3x3','grid-add','grid-remove','grid-list','table','table-r']],['Page layouts',['layout-1','layout-sidebar-left','layout-sidebar-right','layout-header','layout-footer','layout-columns-2','layout-columns-3','layout-rows-2','layout-rows-3','layout-quarters','layout-split-vertical','layout-split-horizontal','layout-masonry','layout-cards','kanban']],['Align and size',['align-h-center','align-v-center','align-objects-left','align-objects-right','align-objects-top','align-objects-bottom','distribute-h','distribute-v','maximize','minimize','resize','scale','group','ungroup','selection','drag']]];
