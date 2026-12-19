import {p,fillp,badge,slash,star,heart,box} from './parts.mjs';
const BK='M8.200 3h7.600c2.400 0 3.600 1.200 3.600 3.600v12.600c0 1.600-1.100 2.200-2.400 1.300l-3.800-2.700c-.8-.6-1.600-.6-2.400 0L7 20.500c-1.300.9-2.400.3-2.400-1.300V6.600C4.600 4.200 5.800 3 8.200 3Z';
const AB='M4.600 10.800h14.800v6.200c0 2.600-1.200 3.800-3.800 3.800H8.400c-2.600 0-3.800-1.200-3.800-3.800Z',LID=`<path data-solid="1" d="${box(2.900,3.400,21.100,6.500,1.300)}"/>`,ab=m=>[AB,m,LID,{f:[18.600,11.500,4]}];
const FD='M7.200 3h7.700c1 0 1.700.3 2.400 1l2.700 2.700c.7.7 1 1.400 1 2.400v7.700c0 2.800-1.400 4.200-4.200 4.200H7.200C4.400 21 3 19.600 3 16.800V7.200C3 4.400 4.400 3 7.200 3Z';
const sv=[FD,p('M8 7h5.200M7.400 20.600v-3.700c0-1.400.7-2.100 2.100-2.100h2'),''];
const bk=m=>[BK,m,''];
export const ICONS={
 bookmark:bk(p('M9 7.600h6')),'bookmark-add':bk(p('M12 7.400v6M9 10.400h6')),'bookmark-remove':bk(p('M9 10.400h6')),'bookmark-tick':bk(p('M8.600 10.700c1.100.6 1.900 1.500 2.600 2.600C12.300 10.800 13.700 9 15.600 7.700')),
 'bookmark-off':slash([BK,'','']),'bookmark-heart':bk(fillp(heart(12,10.400,.36),1)),'bookmark-star':bk(fillp(star(12,10.700,4),1)),
 bookmarks:['M6 7.400h5.800c2 0 3 1 3 3v8.700c0 1.400-1 1.900-2.100 1.100l-2.600-1.900c-.8-.6-1.500-.6-2.300 0l-2.600 1.900C4.100 21 3 20.500 3 19.100v-8.700c0-2 1-3 3-3Z',p('M6.800 11.400h4.200'),p('M8.200 3.400h7.600c2.700 0 4.100 1.400 4.100 4.100v9.700'),{f:[15,9,3.900]}],
 'archive-box':ab(p('M10 14.400h4')),'archive-add':ab(p('M12 13.200v5.200M9.400 15.800h5.200')),'archive-tick':ab(p('M8.900 16c1.100.6 1.800 1.300 2.400 2.400C12.300 16.300 13.500 14.800 15.200 13.700')),
 save:[FD,p('M8 7h5.200M7.400 20.600v-3.700c0-1.400.7-2.100 2.100-2.100h5c1.400 0 2.100.7 2.100 2.100v3.700'),''],'save-add':badge(sv,'add'),'save-remove':badge(sv,'remove'),
};
export const TITLE='Archive';
export const GROUPS=[['Bookmarks',['bookmark','bookmarks','bookmark-add','bookmark-remove','bookmark-tick','bookmark-off','bookmark-heart','bookmark-star']],['Archive and save',['archive-box','archive-add','archive-tick','save','save-add','save-remove']]];
