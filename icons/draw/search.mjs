import {p,ring,arc,star,heart,sign,shape,CORNERS} from './parts.mjs';
const G=ring(10.500,10.500,7.500),H=p('M18.400 18.400 21 21','stroke-width="2.600" '),s=m=>[G,m,H,{f:[16.200,6.200,4]}];
export const ICONS={
 search:s(p(arc(10.500,10.500,3.800,185,265))),'search-plus':s(p('M10.500 7.300v6.400M7.300 10.500h6.400')),'search-minus':s(p('M7.300 10.500h6.400')),'search-x':s(p('M8.200 8.200 12.800 12.800M12.800 8.200 8.200 12.800')),
 'search-tick':s(p('M7.200 11C8.200 11.600 9 12.400 9.700 13.500C10.700 11.400 12 9.800 13.900 8.600')),'search-favorite':s(shape(heart(10.500,10.700,.400))),'search-star':s(shape(star(10.500,10.700,4.200))),'search-text':s(p('M7.400 9h6.200M7.400 12.300h3.600')),
 'search-scan':sign(CORNERS,ring(11.300,11.300,3.700)+'M14.300 14.300 16.600 16.600',{st:2.600,aw:2.100}),
};
export const TITLE='Search';
export const GROUPS=[['Search',Object.keys(ICONS)]];
