import {p,fillp,soft,ring,arc,size,box,mirY,CIRCLE,STAR,HEART,MSG,SEAL,M,at,star,heart,badge,slash,shape,cutShape} from './parts.mjs';
const H=[HEART,p('M6.600 10.400C6.500 8.800 7.200 7.800 8.600 7.500'),''],h=k=>badge(H,k);
const THUMB='M8.800 11.400L11.600 4.600C12 3.600 12.800 3 13.800 3.200C15.500 3.500 16.200 4.800 15.800 6.600L15.300 9L18.400 9C20.600 9 21.700 10.300 21.300 12.400L20.100 18C19.700 20 18.500 21 16.400 21L11.600 21C9.600 21 8.800 20.200 8.800 18.400Z',CUFF=box(2.400,10.200,5.600,21,1.500);
const half=s=>{const P=[0,1,2,3,4,5].map(i=>{const r=i%2?5:9.800,a=Math.PI*i/5;return[12+s*(1.300+r*Math.sin(a)*.920),12.700-r*Math.cos(a)]});return soft(P,[1,1.200,2.600,1.200,2.600,1.200])};
const RIB=soft([[5.800,1.800],[18.200,1.800],[15,6],[9,6]],1);
export const ICONS={
 like:[THUMB,'',shape(CUFF),{f:[18.500,10.500,3.700]}],dislike:[mirY(THUMB),'',shape(mirY(CUFF)),{f:[18.500,5.500,3.700]}],
 'heart-add':h('add'),'heart-remove':h('remove'),'heart-tick':h('tick'),'heart-search':h('search'),'heart-off':slash([HEART,'','']),'heart-circle':[CIRCLE,fillp(heart(12,12.200,.440)),''],
 'star-half':[half(-1),'',p(half(1)),{f:[8.500,7.500,3.700]}],'star-circle':[CIRCLE,fillp(star(12,12.400,4.700)),''],stars:[star(9.400,13.800,8),'',shape(star(19,5.400,3.600))+shape(star(20,18.800,2.600)),{f:[13,10,3.300]}],
 rating:[star(12,9.200,7.600),'',p('M3.600 21h10.800M18.800 21h1.600'),{f:[16,5.500,3.500]}],ranking:[soft([[2.200,13.600],[8.600,13.600],[8.600,8.800],[15.400,8.800],[15.400,16],[21.800,16],[21.800,21.400],[2.200,21.400]],[1.800,.800,2,2,.800,1.800,2.200,2.200]),p('M10.900 13.200 12.400 12.200V17.800'),shape(star(12,3.500,3)),{f:[15.500,10,3.500]}],
 'badge-star':[size(SEAL,.760,12,9.600),fillp(star(12,9.900,3.700)),p('M8.400 20 7.400 22.600M15.600 20 16.600 22.600M12 20.600v1'),{f:[17.500,4.800,3.900]}],'medal-star':[ring(12,15,6.200),fillp(star(12,15.300,3.200)),shape(RIB),{f:[17,11,3.700]}],
 support:[ring(12,9.200,4.200)+'M12 17.200C16 17.200 19.200 18.300 19.200 20.200C19.200 21.200 18.500 21.600 17.200 21.600L6.800 21.600C5.500 21.600 4.800 21.200 4.800 20.200C4.800 18.300 8 17.200 12 17.200Z','',p(arc(12,9.200,7.400,188,352)+'M4.600 8.600v2M19.400 8.600v2')+p('M19.200 12.600C18.600 14.200 17.400 14.900 15.800 14.900'),{f:[15,6,3.200]}],
 'support-24':[ring(12,12,6.600),p('M8.200 10.900C8.400 9.900 9 9.400 9.800 9.400C10.700 9.400 11.300 10 11.300 10.800C11.300 12.100 9.800 12.700 8.300 14.800H11.400M15.200 14.800V9.400L12.900 13.200H16.200','stroke-width="1.400" '),p(arc(12,12,9.800,204,336))+p('M2.400 11.600v2.600M21.600 11.600v2.600','stroke-width="2.400" ')+p('M21 17C20.200 19.600 18 21 14.800 21.200'),{f:[16.500,7,3.400]}],
 'message-question':[MSG,at(M.help,2.400,1,.800),''],feedback:[MSG,fillp(star(12,10.900,4.200)),''],
};
export const TITLE='Feedback';
export const GROUPS=[['Likes and hearts',['like','dislike','heart-add','heart-remove','heart-tick','heart-search','heart-circle','heart-off']],['Stars and ranks',['star-half','star-circle','stars','rating','ranking','badge-star','medal-star']],['Help',['support','support-24','message-question','feedback']]];
