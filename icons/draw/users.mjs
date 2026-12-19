import {p,dot,fillp,gap,soft,ring,CIRCLE,SQUARE,PERSON,HEAD,badge,mark,slash,size,heart,arc,head,box} from './parts.mjs';
const BOD='M12 14.300C16.600 14.300 20.200 15.600 20.200 18C20.200 19.800 18.600 20.700 15.600 20.700L8.400 20.700C5.400 20.700 3.800 19.800 3.800 18C3.800 15.600 7.400 14.300 12 14.300Z';
const bod=(x,y,k,ky=k)=>{let n=0;return size(BOD,k,x,y,12,17.500)};
const solid=(x,y,r)=>`<circle data-solid="1" cx="${x}" cy="${y}" r="${r}"/>`, so=d=>`<path data-solid="1" d="${d}"/>`;
const U=[PERSON,'',HEAD,{f:[6,12.500,4.500]}], ub=k=>badge(U,k);
// person moved left, leaving room on the right
const L=[bod(9.700,17.600,.9),'',solid(9.700,7.300,3.700)], lf={f:[4.500,12.700,4.200]}, left=x=>[L[0],'',L[2]+x,{...lf,badge:L[2]}];
const BUST='<circle data-solid="2" stroke-width="1" cx="12" cy="9.200" r="2.200"/>'+p('M7.700 16.700c.7-1.800 2.200-2.700 4.300-2.700s3.600.9 4.300 2.700');
const at=(dx,dy,k=1)=>`<g transform="translate(${dx} ${dy}) scale(${k})">${BUST}</g>`;
const OCT=soft([[8.300,3],[15.700,3],[21,8.300],[21,15.700],[15.700,21],[8.300,21],[3,15.700],[3,8.300]],1.500);
const two=[bod(6.900,18.200,.47),bod(17.100,18.200,.47)], hd=[ring(6.900,11.800,2.600),ring(17.100,11.800,2.600)];
const front=bod(9,17.700,.8), fh=ring(9,7.700,3.500), behind='M15.700 4.200c1.700.4 2.900 1.700 2.900 3.500s-1.200 3.100-2.900 3.500';
export const ICONS={
 user:[PERSON,'',HEAD,{f:[17,13,4.800]}],account:ub('online'),
 'person-add':left(mark('add',.7,-11)),'person-plus':ub('add'),'person-search':ub('search'),'person-x':ub('x'),'person-off':slash(U),
 'user-tick':ub('tick'),'user-minus':ub('remove'),'user-edit':ub('edit'),'user-lock':ub('lock'),'user-heart':ub('heart'),'user-star':ub('star'),'user-tag':ub('tag'),'user-shield':ub('shield'),'user-settings':ub('gear'),'user-time':ub('time'),'user-location':ub('pin'),
 people:[front+fh,'',p(behind+'M18.300 14.800c2.200.5 3.500 1.600 3.500 3.200 0 1.300-.7 2.100-2.200 2.500'),{f:[14.500,13.500,4.200]}],
 'users-add':badge([front+fh,'',p(behind),{f:[4.500,12.700,4.200]}],'add'),
 partner:[two[0]+hd[0],'',so(two[1])+solid(17.100,11.800,2.600)+so(heart(12,5.300,.25)),{f:[4.800,15.500,3.600]}],
 team:[two[0]+two[1]+hd[0]+hd[1],'',solid(12,5.600,2.800),{f:[20,15,3.600]}],
 'user-group':[bod(12,18.100,.62)+ring(12,9.200,3.200),'',solid(4.400,10.600,1.600)+solid(19.600,10.600,1.600)+p('M2.200 18.400c.1-1.700.9-2.800 2.400-3.300M21.800 18.400c-.1-1.700-.9-2.800-2.400-3.300'),{f:[17.200,14,3.900]}],
 'user-switch':[bod(7,9.900,.36)+ring(7,4.600,1.700)+bod(17,20.300,.36)+ring(17,15,1.700),'',p('M14.600 4.400L15.700 4.400C18 4.400 19.200 5.600 19.200 7.900'+head(19.200,9.200,90,.36)+'M9.400 19.600L8.300 19.600C6 19.600 4.800 18.400 4.800 16.100'+head(4.800,14.800,-90,.36)),{f:[19.600,18,3.200]}],
 'user-voice':left(p(arc(12,7.300,5.600,-34,34)+arc(12,7.300,9,-34,34))),
 'user-check-list':left(p('M16.400 5.200c.8.4 1.300.9 1.700 1.600C18.800 5.300 19.800 4.200 21.200 3.500M16.400 10.600c.8.4 1.300.9 1.700 1.600C18.800 10.700 19.800 9.600 21.200 8.900')),
 'user-octagon':[OCT,BUST,''],'user-circle':[CIRCLE,BUST,''],'user-square':[SQUARE,BUST,''],
 'profile-card':[box(2.600,4.800,21.400,19.200,3.700),`<g transform="translate(-1 1.800) scale(.8)">${BUST}</g>`+p('M15 9.800h3M15 14h3'),''],
 'contact-book':[box(5.600,2.900,20.600,21.100,3.700),at(1.200,-.600),p('M3.200 8h3.600M3.200 12h3.600M3.200 16h3.600'),{lm:1,cut:gap('M1 8h5.800M1 12h5.800M1 16h5.800',3.600)}],
};
export const TITLE='Users';
export const GROUPS=[
 ['One person',['user','account','user-circle','user-square','user-octagon','person-off','profile-card','contact-book','user-voice','user-check-list']],
 ['Add, remove, change',['person-add','person-plus','user-minus','person-x','user-tick','person-search','user-edit','user-settings']],
 ['Person with a mark',['user-lock','user-shield','user-heart','user-star','user-tag','user-time','user-location']],
 ['More than one',['people','partner','team','user-group','users-add','user-switch']],
];
