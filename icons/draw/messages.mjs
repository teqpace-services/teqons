import {p,dot,gap,soft,SQUARE,badge,slash,mark,sign,head,chevron,box,solid,MSG,BELL} from './parts.mjs';
const FL=d=>p(`M3.600 ${8.2+d}L10.200 ${12.700+d}C11.400 ${13.500+d} 12.600 ${13.500+d} 13.800 ${12.700+d}L20.400 ${8.200+d}`);
const mail=[box(2.600,4.800,21.400,19.200,4),FL(0),''],m2=[box(2.600,3.600,21.400,17.800,4),FL(-1),''];
const ms=m=>[MSG,m,''],mb=ms(p('M7.600 8.700h6.400M7.600 12.300h3.600'));
const IB=box(3,9.800,21,20.700,3.900),IN=p('M3.900 15h3.700c.7 0 1.100.2 1.400.9.5 1.200 1.500 1.800 3 1.800s2.500-.6 3-1.800c.3-.7.7-.9 1.400-.9h3.700');
const ibx=(d)=>[IB,IN,p(d),{lm:1,cut:gap(d,4),f:[18.500,11.500,4]}];
const FR='M6 8.400h7.600c2.200 0 3.200 1 3.200 3.200v3.600c0 2.200-1 3.200-3.200 3.200H9.800l-3.100 2.600c-.8.7-1.500.4-1.500-.7v-2.100C3.600 17.900 2.800 17 2.800 15.200v-3.600c0-2.200 1-3.200 3.200-3.200Z',BK=p('M8 4.600c.6-.7 1.500-1 2.700-1h6.600c2.700 0 4 1.300 4 4v5c0 1.500-.4 2.600-1.200 3.200'),ff={f:[16.500,9,3.900]};
const D3=(x,y,s=3.600,w=2)=>dot(x-s,y,w)+dot(x,y,w)+dot(x+s,y,w);
export const ICONS={
 mail,'mail-open':['M3 11.400c0-1.400.5-2.300 1.700-3.100l5-3.600c1.600-1.200 3-1.200 4.600 0l5 3.600c1.200.8 1.700 1.700 1.700 3.100v5.200c0 2.600-1.300 3.900-3.900 3.900H6.900C4.300 20.500 3 19.200 3 16.600Z',p('M3.900 11.300L10.300 15.100C11.400 15.700 12.600 15.700 13.700 15.100L20.100 11.300'),''],
 'mail-add':badge(m2,'add'),'mail-remove':badge(m2,'remove'),'mail-tick':badge(m2,'tick'),'mail-star':badge(m2,'star'),'mail-search':badge(m2,'search'),'mail-edit':badge(m2,'edit'),'mail-unread':badge([mail[0],FL(1),''],'online',{f:[6,17,4]},.900,-12.900),
 chat:['M10 3.600h4c4.700 0 7 2.200 7 6.400v.6c0 2.600-.5 4.300-1.700 5.400.2 1.500.8 2.700 1.700 3.700.5.600.200 1.200-.6 1.100-2.500-.2-4.600-1-6.200-2.600H10c-4.700 0-7-2.300-7-7.200v-1C3 5.800 5.300 3.600 10 3.600Z',p('M7.600 9h5.200M7.600 12.800h2.600M13.900 12.800h2.500'),''],
 'chat-circle':['M12.400 3.200c5 0 8.600 3.500 8.600 8.400S17.400 20 12.400 20c-1.200 0-2.300-.2-3.400-.6l-3.800 1.300c-1.100.4-1.700-.2-1.300-1.300l1-3.100c-.7-1.300-1.100-2.900-1.100-4.700 0-4.900 3.600-8.400 8.600-8.400Z',p('M8.400 10.600c.4-1.500 1.400-2.500 2.900-2.900'),''],
 'send-message':[soft([[1.800,10],[22,2],[14,22.200],[10.500,13.500]],[2,2.200,2,1]),p('M11 13 15.200 8.800'),''],
 message:ms(p('M8 10.600h4.600')),'message-dots':ms(D3(12,10.600,4,2.200)),'message-text':ms(p('M7.600 8.700h8.800M7.600 12.400h5')),
 'message-add':badge(mb,'add'),'message-remove':badge(mb,'remove'),'message-tick':badge(mb,'tick'),'message-edit':badge(mb,'edit'),'message-time':badge(mb,'time'),'message-x':badge(mb,'x'),'message-notification':badge([MSG,p('M7.600 10.600h5'),''],'online',{f:[6,14,4]},.600,-13.500),
 messages:[FR,p('M6.600 13.400h5.600'),BK,ff],'messages-dots':[FR,D3(9.800,13.400,3.100,2),BK,ff],
 'forward-message':ms(p('M7.600 10.600L15.200 10.600'+head(16.200,10.600,0,.52))),'voice-message':ms(p('M7.800 9.600v2M10.600 7.800v5.600M13.400 9v3.200M16.200 9.800v1.600')),
 inbox:[box(3,3.400,21,20.600,4.200),p('M3.900 13.200h3.500c.8 0 1.200.3 1.500 1 .5 1.400 1.500 2.100 3.100 2.100s2.600-.7 3.100-2.100c.3-.7.7-1 1.500-1h3.500'),''],
 'inbox-in':ibx('M12 2.600L12 11'+head(12,12,90,.58)),'inbox-out':ibx('M12 12.200L12 3.600'+head(12,2.600,-90,.58)),
 'inbox-tick':[IB,IN,mark('tick',-6.400,-13.200),{f:[18.500,11.500,4]}],'inbox-empty':[IB,IN,p('M12 2.700v3.200M6.900 3.700l1.300 2.600M17.100 3.700l-1.300 2.600'),{f:[18.500,11.500,4]}],
 reply:sign('M4.600 9.400L12 9.400C17.200 9.400 20 12.200 20 18.800',head(3.600,9.400,180,.76),{st:2.900,nogap:1}),
 'reply-all':sign('M9.800 9.400L13.400 9.400C18.200 9.400 20.800 12.200 20.800 18.600'+head(9,9.400,180,.7),chevron(3.200,9.400,180,.66),{st:2.600}),
};
export const TITLE='Messages';
export const GROUPS=[
 ['Mail',['mail','mail-open','mail-unread','mail-add','mail-remove','mail-tick','mail-star','mail-search','mail-edit']],
 ['Inbox and replies',['inbox','inbox-in','inbox-out','inbox-tick','inbox-empty','reply','reply-all','send-message']],
 ['Chat',['chat','chat-circle','message','message-dots','message-text','messages','messages-dots','forward-message','voice-message']],
 ['Message with a mark',['message-add','message-remove','message-tick','message-x','message-edit','message-time','message-notification']],
];
