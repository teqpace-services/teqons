import {p,dot,fillp,box,badge,slash,shape,solid,ring,CYC,turn,size,chevron,gap,cutShape} from './parts.mjs';
const DB='M12 2.600C16.800 2.600 20 4.100 20 6.400L20 17.600C20 19.900 16.800 21.400 12 21.400C7.200 21.400 4 19.900 4 17.600L4 6.400C4 4.100 7.200 2.600 12 2.600Z',TOP='M4.900 7.400C6.200 8.900 8.800 9.600 12 9.600C15.200 9.600 17.800 8.900 19.100 7.400',MID='M4.900 13C6.200 14.500 8.800 15.200 12 15.200C15.200 15.200 17.800 14.500 19.100 13';
const db=[DB,p(TOP+MID),''],d1=m=>[DB,p(TOP)+m,''],SV=box(2.600,2.800,21.400,10.400,3)+box(2.600,13.600,21.400,21.200,3),sv=[SV,[6.600,17.400].map(y=>dot(6.800,y)).join('')+p('M12.600 6.600h4.800M11 17.400h1'),'',{f:[20,4.500,4]}];
const TB=box(2.800,3.200,21.200,20.800,3.800),tb=[TB,p('M3.700 9.200H20.300M9.400 9.200V19.900'),'',{f:[18.500,5.500,4]}],two=(a,n)=>a.map(k=>[n+'-'+k[0],k[1]]);
const SET=[['add','add'],['remove','remove'],['tick','tick'],['x','x'],['search','search'],['lock','lock'],['edit','edit'],['time','time'],['settings','gear'],['star','star'],['shield','shield'],['cloud','cloud'],['user','person'],['alert','warn'],['flash','bolt']];
const make=(n,b,skip=[])=>Object.fromEntries(two(SET.filter(k=>!skip.includes(k[0])),n).map(([k,m])=>[k,badge(b,m)]));
export const ICONS={
 ...make('database',db),'database-off':slash(db),'database-sync':d1(p(size(CYC+turn(CYC,180,12,12),.400,12,15),'stroke-width="1.500" ')),'database-code':d1(p(chevron(7.600,15,180,.420)+chevron(16.400,15,0,.420))),'database-key':d1(p(ring(9.200,15,1.900)+'M11.200 15H16V16.800','stroke-width="1.500" ')),
 ...make('server',sv,['star','edit']),'server-off':slash(sv),
 'server-rack':[box(4.200,2.400,19.800,21.600,3.200),[6.800,12,17.200].map(y=>dot(8,y)+p(`M12 ${y}h4.200`)).join('')+p('M5.100 9.400h13.800M5.100 14.600h13.800','stroke-width="1.300" '),''],
 'database-server':[box(2.600,2.800,21.400,9.600,2.900),dot(6.800,6.200)+p('M12.600 6.200h4.800'),shape('M12 13C14.800 13 16.600 13.800 16.600 15L16.600 19.600C16.600 20.800 14.800 21.600 12 21.600C9.200 21.600 7.400 20.800 7.400 19.600L7.400 15C7.400 13.800 9.200 13 12 13Z'),{f:[19.500,4.500,3.700]}],
 ...make('table',tb,['shield','cloud','flash','tick','x']),'table-row':[TB,p('M3.700 8.600H20.300M3.700 15.400H20.300')+p('M7 12h10','stroke-width="2.400" '),''],'table-column':[TB,p('M8.600 4.100V19.900M15.400 4.100V19.900')+p('M12 7.400V16.600','stroke-width="2.400" '),''],'table-merge':[TB,p('M3.700 9H20.300M12 4.100V9')+p('M7 14.600H9.600M17 14.600H14.400M8.800 13.200L10.200 14.600L8.800 16M15.200 13.200L13.800 14.600L15.200 16','stroke-width="1.500" '),''],'table-header':[TB,p('M3.700 15.200H20.300M12 10V19.900')+p('M7 6.800h10','stroke-width="3" '),''],'table-cell':[TB,p('M3.700 9H20.300M3.700 15H20.300M9 4.100V19.900M15 4.100V19.900','stroke-width="1.300" ')+fillp(box(10.600,10.600,13.400,13.400,.500),1),''],
};
export const COLOURS=Object.fromEntries(Object.keys(ICONS).map(k=>[k,k.startsWith('table')?'kb':k.startsWith('server')?'dg':'by']));
COLOURS['database-server']='dy';
const of=n=>Object.keys(ICONS).filter(k=>k.startsWith(n+'-'));
export const TITLE='Databases';
export const GROUPS=[['Databases',of('database')],['Servers',of('server')],['Tables',of('table')]];
