import {p,dot,fillp,soft,turn,ring,size,arc,head,box,CIRCLE,CYC,badge,slash,sign,cal,HANDS,shape,gap} from './parts.mjs';
const T=ring(12,13.400,7.700),BTN='M9.800 2.800h4.400',clock=[CIRCLE,HANDS(12,12),''],cb=cal(p('M7.600 14.600h4'));
const C2=[[CYC,turn(CYC,180,12,12)].join(''),.440,12,15.400];
export const ICONS={
 clock,history:sign(arc(12,12,8.700,-152,150)+head(4.100,8.300,115,.600),'M12 7.200L12 12L15.200 14',{st:2.500}),
 hourglass:['M7.400 5.600L16.600 5.600C17.400 5.600 17.800 6.100 17.600 6.900C17 9.200 14 10.500 14 12C14 13.500 17 14.800 17.600 17.100C17.800 17.900 17.400 18.400 16.600 18.400L7.400 18.400C6.600 18.400 6.200 17.900 6.400 17.100C7 14.800 10 13.500 10 12C10 10.500 7 9.200 6.400 6.900C6.200 6.100 6.600 5.600 7.400 5.600Z',p('M10.300 15.800h3.400M10.900 8.300h2.200'),p('M5.200 2.600h13.600M5.200 21.400h13.600')],
 timer:[T,fillp('M12.500 9.400C14.500 9.600 15.800 10.900 16 12.900L12.500 12.900Z',1.200),p(BTN)],'timer-start':[T,fillp(soft([[10.200,10.100],[15.600,13.400],[10.200,16.700]],1.400),1),p(BTN)],stopwatch:[T,p('M12 13.600V9.600'),p(BTN+'M19.400 4.700 20.800 6.100')],
 'alarm-clock':[ring(12,12.800,7.400),HANDS(12,12.800,.850),p('M2.800 6.600C3.300 4.900 4.500 3.600 6.200 3M21.200 6.600C20.700 4.900 19.500 3.600 17.800 3M5.300 19.700 4.200 20.900M18.700 19.700 19.800 20.900')],
 'clock-fast':[ring(14.200,12,7.200),HANDS(14.200,12,.850),p('M2.600 7.800h2.800M1.800 12h2.200M2.600 16.200h2.800')],
 'time-off':slash(clock),'time-zone':badge([CIRCLE,p('M3.800 12h16.400M12 3.800C9.400 6.200 8.400 8.800 8.400 12C8.400 15.200 9.400 17.800 12 20.200M12 3.800C14.600 6.200 15.600 8.800 15.600 12C15.600 13 15.500 14 15.300 14.900','stroke-width="1.500" '),''],'time'),
 watch:[ring(12,12,6.200),HANDS(12,12,.700),p('M9.400 2.700h5.200M9.400 21.300h5.200','stroke-width="2.200" ')+p('M21 11.200v1.600'),{f:[16.500,8.300,3.800]}],
 calendar:cal(dot(8,14,2)+dot(12,14,2)+dot(16,14,2)+dot(8,17.300,2)+dot(12,17.300,2)),'calendar-2':[box(3.600,5,20.400,20.800,4),p('M8 12h8M8 16h4.800'),p('M7.800 2.700v3.800M12 2.700v3.800M16.200 2.700v3.800'),{lm:1,cut:gap('M7.800 2.700v3.800M12 2.700v3.800M16.200 2.700v3.800',3.300),lcut:gap('M7.800 4.600H16.200',4.200),f:[18.500,16.500,4]}],
 'cal-check':cal(p('M8.800 15.500C9.900 16.100 10.700 16.900 11.300 17.900C12.300 15.900 13.500 14.500 15.300 13.400')),'cal-repeat':cal(p(arc(12,15.600,2.900,35,325)+'M15.100 12L14.900 14.400L12.500 14.200','stroke-width="1.600" ')),'calendar-day':cal(fillp(box(13,13.300,16.800,17.100,1.200),1)),
 'calendar-add':badge(cb,'add'),'calendar-remove':badge(cb,'remove'),'calendar-edit':badge(cb,'edit'),'calendar-search':badge(cb,'search'),'calendar-time':badge(cb,'time'),
};
export const TITLE='Time';
export const GROUPS=[['Clocks',['clock','clock-fast','time-off','time-zone','history','alarm-clock','watch','hourglass','timer','timer-start','stopwatch']],['Calendars',['calendar','calendar-2','calendar-day','cal-check','cal-repeat','calendar-add','calendar-remove','calendar-edit','calendar-search','calendar-time']]];
