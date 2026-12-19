import {p,PHONE,ring,mark,slash,sign,head,arc,size} from './parts.mjs';
const o={f:[7,17.500,4]}, ph=x=>[PHONE,'',x,o], up=k=>ph(mark(k,-.500,-12.100));
const END='M12 8C17.600 8 21.400 10.200 21.400 13C21.400 14.800 20.600 15.800 19 15.600L16.900 15.300C15.500 15.100 15 14.400 15 13C15 12 14.200 11.700 12 11.700C9.800 11.700 9 12 9 13C9 14.400 8.500 15.100 7.100 15.300L5 15.600C3.400 15.800 2.600 14.800 2.600 13C2.600 10.200 6.400 8 12 8Z';
const X=[6.400,12,17.600],Y=[3.900,9.300,14.700];
export const ICONS={
 'call-add':up('add'),'call-remove':up('remove'),'call-incoming':up('receive'),'call-outgoing':up('send'),
 'call-missed':ph(p('M13.200 4.200 16.400 7.800 20.400 3.900M17.800 3.300c1.200.3 2.200.3 3.300 0-.3 1.200-.3 2.200 0 3.400')),
 'call-ring':ph(p('M14.600 7.400c1 .3 1.700 1 2 2M14.800 3.400c3.200.5 5.300 2.600 5.800 5.800')),
 'call-slash':slash([PHONE,'','',{f:[5.500,6,4]}],'M20.200 3.800 4 20.600'),
 'call-end':[size(END,1,12,8.600),'',p('M12 14L12 19.400'+head(12,20.400,90,.5)),{f:[18,7,4]}],
 'call-voicemail':sign(arc(6.600,11,4,90,450)+arc(17.400,11,4,90,450),'M6.600 15h10.800',{st:2.900}),
 dialpad:[Y.flatMap(y=>X.map(x=>ring(x,y,1.200))).join(''),'',`<circle data-solid="1" cx="12" cy="20.100" r="1.200"/>`,{f:[17,9,4]}],
};
export const TITLE='Call';
export const GROUPS=[['Calls',Object.keys(ICONS)]];
