import {p,SQUARE,badge,slash,BELL} from './parts.mjs';
const G=p('M9.300 9.400c0-1.700.8-2.700 2.100-2.900'),C=p('M10.200 20.700c1.100.5 2.500.5 3.600 0'),bell=[BELL,G,C];
export const ICONS={
 bell,'bell-off':slash([BELL,'',C]),'bell-ring':[BELL,G,C+p('M2.900 8c.3-1.900 1.200-3.400 2.600-4.600M21.100 8c-.3-1.900-1.200-3.400-2.600-4.600'),{f:[16,8,4]}],
 'bell-plus':badge([BELL,G,''],'add'),'bell-tick':badge([BELL,G,''],'tick'),'bell-dot':badge(bell,'online',{f:[6.500,14,4]},-1,-13),
 'notification-square':badge([SQUARE,'',''],'online',{f:[6,17,4.200]},.600,-13.200),'notification-status':badge([SQUARE,p('M7.600 11.800h6M7.600 15.600h8.800'),''],'online',{f:[6,17,4.200]},.600,-13.200),
 megaphone:['M5.400 8.200h4.200c.9 0 1.600-.2 2.400-.7l4.200-2.800c1.100-.7 2-.2 2 1.100v10.400c0 1.300-.9 1.800-2 1.100L12 14.500c-.8-.5-1.500-.7-2.400-.7H5.400C3.800 13.800 3 13 3 11.400v-.8c0-1.600.8-2.400 2.400-2.400Z','',p('M21.500 8.300c.5 1.700.5 3.700 0 5.400M7.400 14.600v3.900c0 1.300.7 2 1.900 2s1.900-.7 1.900-2v-3'),{f:[14,6.500,4.200]}],
};
export const TITLE='Notifications';
export const GROUPS=[['Notifications',Object.keys(ICONS)]];
