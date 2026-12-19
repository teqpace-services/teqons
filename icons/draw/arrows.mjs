import {p,gap,soft,CIRCLE,SQUARE,sign,head,chevron,arc,box,size,turn,mirX,mirY} from './parts.mjs';
const DIR={right:0,down:90,left:180,up:-90,se:45,sw:135,nw:-135,ne:-45};
const each=(ks,fn)=>Object.fromEntries(ks.map(k=>[k,fn(DIR[k])]));
const name=(o,f)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[f(k),v]));
const ng={nogap:1},rot=(d,a)=>turn(d,a,12,12);
// plain arrow, chevron and caret, all pointing right
const SH='M4.2 12L19.200 12',HD=head(19.800,12),CH=chevron(15,12,0,1.080),CHlow=chevron(15,12,0,1.080,1);
const arrow=a=>sign(rot(SH,a),rot(HD,a),ng);
const chev=a=>sign(rot(CH,a),rot(CHlow,a),ng);
const sArrow=a=>p(rot('M7.600 12L15.800 12'+head(16.400,12,0,.62),a)), sChev=a=>p(rot(chevron(13.900,12,0,.66),a));
const inC=m=>[CIRCLE,m,''],inS=m=>[SQUARE,m,''];
const caret=a=>[softTurn(a),p(rot('M10.200 10.200L10.200 13.800',a)),'',{f:[16.500,7.500,4.200]}];
function softTurn(a){const r=a*Math.PI/180;return soft([[7.200,3.800],[19.800,12],[7.200,20.200]].map(([x,y])=>[12+(x-12)*Math.cos(r)-(y-12)*Math.sin(r),12+(x-12)*Math.sin(r)+(y-12)*Math.cos(r)]),3.200)}
const HALF='M3.800 9.200L19.800 9.200C17.600 8.300 16 6.700 15.200 4.200';           // half arrow
const FULL='M3.800 7.400L19.400 7.400'+head(20,7.400,0,.6);
const pair=(d,a=0,o={})=>sign(rot(d,a),rot(d,a+180),{st:2.6,...o});
const REP='M4 11.400C4 8 5.600 6.600 9 6.600L19.400 6.600'+head(20,6.600,0,.56);
const CYC=arc(12,12,7.600,188,318)+head(18.600,8.200,66,.56);
const ROT=arc(12,12.800,7.400,-38,268),ROTH=head(13.100,5.400,2,.62);
const rotR=[ROT,ROTH],UN='M5 8.600L14.200 8.600C17.800 8.600 20 10.700 20 13.700C20 16.700 17.800 18.800 14.200 18.800L9.600 18.800',UNH=head(4,8.600,180,.74);
const TRAY='M6 11.700h12c2 0 3 1 3 3v2.800c0 2.200-1.200 3.400-3.400 3.400H6.400C4.200 20.900 3 19.700 3 17.500v-2.800c0-2 1-3 3-3Z',TRAYL='M8 11.700H6c-2 0-3 1-3 3v2.800c0 2.200 1.200 3.400 3.400 3.400h11.200c2.200 0 3.400-1.200 3.400-3.400v-2.800c0-2-1-3-3-3h-2';
const through=(b,shaft,hd,f)=>[b,'',p(shaft+hd),{lm:1,cut:gap(shaft+hd,4.300),f}];
const DL='M12 3.600L12 14.600'+head(12,15.400,90,.82),UL='M12 15.600L12 4.400'+head(12,3.600,-90,.82),BASE='M5 20.400h14';
const diag=(x,y,a,k=.62)=>{const r=a*Math.PI/180;return`M${(x-6.200*Math.cos(r)).toFixed(2)} ${(y-6.200*Math.sin(r)).toFixed(2)}L${(x-.4*Math.cos(r)).toFixed(2)} ${(y-.4*Math.sin(r)).toFixed(2)}`+head(x,y,a,k)};
const V4=[[20,4,-45],[20,20,45],[4,20,135],[4,4,-135]],IN=[[14.300,9.700,135],[14.300,14.300,-135],[9.700,14.300,-45],[9.700,9.700,45]];
const four=(q)=>sign(diag(...q[0])+diag(...q[2]),diag(...q[1])+diag(...q[3]),{st:2.300});
const UPA='M6.600 19.800L6.600 4.800'+head(6.600,4,-90,.56),DNA='M6.600 4.200L6.600 19.200'+head(6.600,20,90,.56);
const sRot=p(size(ROT,.58,12,12,12,12.200)+size(ROTH,.58,12,12,12,12.200)), sUn=size(UN+UNH,.56,12,12,12,12.600);
export const ICONS={
 ...name(each(['up','down','left','right','ne','nw','se','sw'],arrow),k=>'arrow-'+k),
 ...name(each(['up','down','left','right'],chev),k=>'chevron-'+k),
 up:chev(-90),back:chev(180),forward:chev(0),
 ...name(each(['up','down','left','right'],a=>sign(rot(chevron(10.700,12,0,.95),a),rot(chevron(17,12,0,.95),a),{st:2.900})),k=>'chevrons-'+k),
 ...name(each(['up','down','left','right'],a=>inS(sChev(a))),k=>`chevron-${k}-square`),
 ...name(each(['up','down','left','right'],a=>inC(sChev(a))),k=>`chevron-${k}-circle`),
 ...name(each(['up','down','left','right','ne','sw'],a=>inC(sArrow(a))),k=>`arrow-${k}-circle`),
 ...name(each(['up','down','left','right','ne','se'],a=>inS(sArrow(a))),k=>`arrow-${k}-square`),
 ...name(each(['up','down','left','right'],caret),k=>'caret-'+k),
 swap:pair(HALF),'swap-vertical':pair(HALF,-90),'swap-square':inS(p(size(HALF+rot(HALF,180),.6),'stroke-width="1.600" ')),
 transfer:pair(FULL),sort:pair(FULL,-90),repeat:pair(REP,0,{st:2.500}),refresh:pair(CYC,0,{st:2.700}),
 'refresh-circle':inC(p(size(CYC+rot(CYC,180),.6),'stroke-width="1.600" ')),
 'rotate-right':sign(ROT,ROTH,{st:2.900,nogap:1}),'rotate-left':sign(mirX(ROT),mirX(ROTH),{st:2.900,nogap:1}),
 'rotate-right-circle':inC(sRot),'rotate-left-circle':inC(p(mirX(size(ROT,.58,12,12,12,12.200)+size(ROTH,.58,12,12,12,12.200)))),
 undo:sign(UN,UNH,{st:2.900,nogap:1}),redo:sign(mirX(UN),mirX(UNH),{st:2.900,nogap:1}),
 'undo-square':inS(p(sUn)),'redo-square':inS(p(mirX(sUn))),
 'return-down':sign('M19 4.400L19 10.600C19 14 17.400 15.400 14 15.400L5 15.400',head(4.200,15.400,180,.74),{st:2.900,nogap:1}),
 'corner-up-right':sign('M5 19.600L5 13.400C5 10 6.600 8.600 10 8.600L19 8.600',head(19.800,8.600,0,.74),{st:2.900,nogap:1}),
 'corner-down-right':sign('M5 4.400L5 10.600C5 14 6.600 15.400 10 15.400L19 15.400',head(19.800,15.400,0,.74),{st:2.900,nogap:1}),
 open:through(box(3,7.400,16.600,21,4),'M11 13L20.400 3.600',head(20.900,3.100,-45,.72),[6,9,4.200]),
 'arrow-into-box':through(box(9.400,3.200,20.800,20.800,4),'M2.800 12L14.600 12',head(15.200,12,0,.64),[18,7,4.500]),
 'arrow-out-box':through(box(3.200,3.200,14.600,20.800,4),'M9.200 12L20.600 12',head(21.200,12,0,.64),[6,7,4.500]),
 login:[box(14.400,3.200,20.800,20.800,2.800),'',p('M2.800 12L10.200 12'+head(10.900,12,0,.74)),{f:[18.500,7.500,4]}],
 logout:[box(3.200,3.200,9.600,20.800,2.800),'',p('M13.200 12L20.600 12'+head(21.300,12,0,.74)),{f:[5.500,7.500,4]}],
 download:sign(DL,BASE,{st:2.900}),upload:sign(UL,BASE,{st:2.900}),
 'download-in':[TRAY,'',p('M12 3L12 14.400'+head(12,15.200,90,.72)),{cut:gap('M12 6L12 14.400'+head(12,15.200,90,.72),4.200),line:TRAYL,f:[5,11,4.500]}],
 'download-square':inS(p('M12 6.800L12 12.800'+head(12,13.400,90,.56)+'M8.400 16.900h7.200')),'upload-square':inS(p('M12 13.400L12 7.400'+head(12,6.800,-90,.56)+'M8.400 16.900h7.200')),
 'expand-arrows':four(V4),'collapse-arrows':four(IN),
 move:sign('M12 3.400L12 20.600'+head(12,2.800,-90,.42)+head(12,21.200,90,.42),'M3.400 12L20.600 12'+head(2.800,12,180,.42)+head(21.200,12,0,.42),{st:2.300}),
 'arrow-loop':sign('M2.800 17C8 17.600 15.600 14.400 15.600 8.600C15.600 5.600 14 3.800 11.800 3.800C9.600 3.800 8 5.600 8 8.600C8 14 13.500 17.500 20 17',head(21,16.900,-5,.6),{st:2.500,nogap:1}),
 'sort-asc':sign('M13.800 7h1.600M13.800 12h4M13.800 17h6.600',UPA,{st:2.500}),'sort-desc':sign('M13.800 7h6.600M13.800 12h4M13.800 17h1.600',DNA,{st:2.500}),
};
export const TITLE='Arrows';
const q=['up','down','left','right'];
export const GROUPS=[
 ['Arrows',[...q,'ne','nw','se','sw'].map(k=>'arrow-'+k)],
 ['Chevrons',[...q.map(k=>'chevron-'+k),...q.map(k=>'chevrons-'+k),'up','back','forward']],
 ['In a circle',[...[...q,'ne','sw'].map(k=>`arrow-${k}-circle`),...q.map(k=>`chevron-${k}-circle`)]],
 ['In a square',[...[...q,'ne','se'].map(k=>`arrow-${k}-square`),...q.map(k=>`chevron-${k}-square`)]],
 ['Turn and repeat',['undo','redo','rotate-left','rotate-right','refresh','repeat','arrow-loop','return-down','corner-up-right','corner-down-right']],
 ['Turn and repeat, in a shape',['undo-square','redo-square','rotate-left-circle','rotate-right-circle','refresh-circle','swap-square','download-square','upload-square']],
 ['Swap, sort and carets',['swap','swap-vertical','transfer','sort','sort-asc','sort-desc',...q.map(k=>'caret-'+k)]],
 ['In, out and size',['download','upload','download-in','open','arrow-into-box','arrow-out-box','login','logout','expand-arrows','collapse-arrows','move']],
];
