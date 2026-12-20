import {p,dot,fillp,gap,soft,ring,CIRCLE,SQUARE,BOLT,badge,mark,slash,sign,head,arc,box,size,turn,solid,shape,tri,at,hole,OCT,BEHIND,CAM,ROT,ROTH,CYC,REP,mirX,heart} from './parts.mjs';
const R=d=>turn(d,180,12,12);
const mic=[box(8.200,2.600,15.800,13.800,3.800),p('M12 6.200v2.600'),p('M4.800 11.400c.4 4 3 6.200 7.200 6.200s6.800-2.200 7.200-6.200M12 17.900v3.300'),{f:[16,6.500,4.200]}];
const pod=[box(7.200,2.600,16.800,14.200,4.700),p('M10.300 6.800h3.400M10.300 10h3.400'),p('M3.600 11.600c.4 4.400 3.400 6.500 8.400 6.500s8-2.100 8.400-6.500M12 18.400v2.800'),{f:[16.500,6.500,4.500]}];
const SPK='M4.600 8.600h2.200c.8 0 1.400-.2 2-.7l2.900-2.500c1.200-1 2.300-.5 2.300 1v11.200c0 1.500-1.100 2-2.300 1l-2.900-2.500c-.6-.5-1.200-.7-2-.7H4.600c-1.200 0-1.800-.6-1.800-1.800v-3.200c0-1.200.6-1.800 1.800-1.800Z';
const spk=(x,f=[6.500,7.500,4.200])=>[SPK,'',x,{f}],w1=arc(11.300,12,6.600,-30,30),w2=arc(11.300,12,10,-36,36);
const LENS=d=>shape(`M18.600 ${9.9+d}l2-1.500c.7-.5 1.200-.2 1.200.6v6c0 .8-.5 1.100-1.200.6l-2-1.500c-.5-.4-.7-.8-.7-1.400v-1.400c0-.6.2-1 .7-1.400Z`);
export const video=[box(2.600,5.800,15,18.200,3.600),dot(6.700,9.700),LENS(0),{f:[13.500,7.500,4.200]}],vid2=[box(2.600,3.200,15,15.200,3.500),dot(6.700,7.100),LENS(-2.900),{f:[6,14.800,4]}];
const PL=fillp(soft([[9.500,7.900],[16.400,12],[9.500,16.100]],1.600),1),WIDE=box(2.600,4.800,21.400,19.200,3.800);
const cam=[CAM,p(ring(12,13,3.100))+dot(17.700,9.900),''],cam2=[CAM,p(ring(12,13,3.100)),''];
const MT='M3.600 17.200C5.800 15.200 7.400 13.300 8.900 11.200C10.500 13.400 11.900 14.800 13.500 16C14.600 15 15.500 14 16.300 12.900C17.600 14.500 18.900 15.600 20.500 16.600';
const img=[box(2.600,4,21.400,20,3.800),p(MT)+dot(15.800,8.200,2.700),''],im2=[box(2.600,3.400,21.400,18.600,3.800),p(size(MT,1,12,11,12,12))+dot(15.800,7.300,2.700),''];
const ib=(k,o)=>badge(im2,k,o);
const arrowTop=d=>[im2[0],im2[1],p(d),{lm:1,cut:hole(18.600,5,5.500),f:[6,17,4.200]}];
const note=p('M12.200 15.200V7.700c1.600.1 2.900.9 3.700 2.400')+dot(10.600,15.400,3.600),sq=m=>[SQUARE,m,''],ci=m=>[CIRCLE,m,''],wi=m=>[WIDE,m,''];
const noteBR=p('M18 18.800V13.800c1.200.1 2.200.7 2.800 1.800')+dot(16.800,19,3);
const NB=arc(12,12.800,8.500,-40,266),NH=head(13.200,4.300,0,.4),five=dx=>p(`M${14+dx} 9.600h-3l-.4 3c.5-.4 1-.5 1.600-.5 1.300 0 2.200.8 2.200 2.100s-1 2.200-2.300 2.200c-1 0-1.700-.4-2.100-1.200`),one=p('M7.900 10.600 9.400 9.600v6.800'),zero=p('M14.200 9.600c1.300 0 2 1.300 2 3.400s-.7 3.400-2 3.400-2-1.300-2-3.400.7-3.400 2-3.400Z');
const jump=(n,fwd)=>{const m={5:five(0),10:one+zero,15:one+five(2)}[n];return['','',p(fwd?NH:mirX(NH))+at(m,1.300,1.900,.89),{line:fwd?NB:mirX(NB),st:2.200,aw:1.700,thin:1,nogap:1}]};
const bars='M7.600 10.600v2.800M10.500 8.300v7.400M13.500 9.800v4.400M16.400 11v2';
const dots=(l,d)=>({lineOut:l,...d});
const NW='M3.800 9L3.800 7.200C3.800 4.600 4.600 3.800 7.200 3.800L9 3.800',IN='M9.400 3.800L9.400 6.200C9.400 8.600 8.600 9.400 6.200 9.400L3.800 9.400',four=c=>sign(turn(c,90,12,12)+turn(c,270,12,12),c+turn(c,180,12,12),{st:2.600});
const KN=[[5.600,15],[12,8],[18.400,13.500]];
export const ICONS={
 mic,'mic-off':slash(mic),'mic-podcast':pod,'mic-podcast-off':slash(pod),
 'volume-mute':spk(mark('x',.7,-6.300)),'volume-off':slash(spk(p(w1))),'volume-up':spk(mark('add',.7,-6.300)),'volume-down':spk(mark('remove',.700,-6.300)),'volume-low':spk(p(w1)),'volume-high':spk(p(w1+w2)),
 'speaker-cone':[box(5,2.600,19,21.400,3.800),p(ring(12,14.600,3.200))+dot(12,6.700),''],
 video,'video-off':slash(video),'video-add':badge(vid2,'add'),'video-remove':badge(vid2,'remove'),'video-tick':badge(vid2,'tick'),'video-time':badge(vid2,'time'),
 'video-play':sq(PL),'video-square':sq(dot(6.300,7.800,2)+dot(6.300,12,2)+dot(6.300,16.200,2)+dot(17.700,7.800,2)+dot(17.700,12,2)+dot(17.700,16.200,2)+fillp(soft([[10.200,8.900],[15,12],[10.200,15.100]],1.200),1)),'video-octagon':[OCT,PL,''],
 'film-strip':[box(2.600,4.200,21.400,19.800,3.400),p('M3.500 8.500h17M3.500 15.500h17M8 5v3.200M12 5v3.200M16 5v3.200M8 15.800V19M12 15.800V19M16 15.800V19','stroke-width="1.300" '),''],
 clapperboard:['M3 11.400h18v5.800c0 2.500-1.200 3.700-3.700 3.700H6.700c-2.500 0-3.700-1.200-3.700-3.700Z',p('M7 15.700h5.500'),shape(soft([[2.900,6.300],[19.800,2.700],[20.400,5],[3.500,8.500]],.8)),{f:[18.500,12.500,4]}],
 camera:cam,'cam-plus':badge(cam2,'add',{f:[6,17,4.200]},.600,-13),'cam-switch':[CAM,p(size(CYC+R(CYC),.5,12,13),'stroke-width="1.500" '),''],'camera-off':slash(cam2),
 'camera-flash':[CAM,p(ring(12,13,3.100)),at(shape(BOLT),13.200,-.900,.46),{lm:1,cut:hole(18.900,4.900,5.200),f:[6,17,4.200]}],
 photo:img,images:[box(2.600,8.600,17.800,20.600,3.200),p(size(MT,.72,10.200,14.800,12,12.600))+dot(12.800,12,2.200),BEHIND,{f:[17.500,9.500,4]}],
 'image-broken':[img[0],img[1],'',{lm:1,cut:gap('M13.200 2 10.200 7.800 13.800 11.800 10.600 16.200 12.600 22',2.200)}],
 'image-add':ib('add'),'image-remove':ib('remove'),'image-edit':ib('edit'),'image-tick':ib('tick'),'image-heart':ib('heart'),'image-off':slash(img),
 'image-import':arrowTop('M18.600 1.800L18.600 7.400'+head(18.600,8.300,90,.48)),'image-export':arrowTop('M18.600 8.300L18.600 2.700'+head(18.600,1.800,-90,.48)),
 landscape:[soft([[1.800,20.400],[8.800,7.800],[13.400,14.600],[15.700,11.900],[22.200,20.400]],[1.600,2.200,.8,1.400,1.600]),p('M6.700 13.600 8 12.500l1.400 1.200 1.500-1.200'),solid(17.600,6,2.300),{f:[16.500,14.500,3.900]}],
 crop:sign('M6.400 2.600L6.400 12.400C6.400 16.200 7.800 17.600 11.600 17.600L21.400 17.600',R('M6.400 2.600L6.400 12.400C6.400 16.200 7.800 17.600 11.600 17.600L21.400 17.600')+'M10.400 13.600 13.600 10.400',{st:2.500,aw:2.200}),
 'aspect-ratio':wi(p('M6.800 11.400V10c0-1.200.5-1.700 1.700-1.700h1.400M17.200 12.600V14c0 1.200-.5 1.700-1.700 1.700h-1.400')),
 'picture-in-picture':[box(2.600,4,21.400,18.800,3.800),p('M6.600 8.200h4'),shape(box(13.800,13.600,21.300,19.900,1.900)),{lm:1,cut:`<path d="${box(13.800,13.600,21.300,19.900,1.900)}" fill="#000" stroke="#000" stroke-width="4"/>`}],
 play:[tri(5.800,3.200,21,20.800,3.400),p('M9.300 8 12.700 10'),''],'play-circle':ci(PL),
 pause:[box(5,3.600,9.200,20.400,2),'',shape(box(14.800,3.600,19,20.400,2)),{f:[9,6.500,3.800]}],'pause-circle':ci(p('M9.600 8.700v6.600M14.400 8.700v6.600','stroke-width="2.400" ')),
 stop:[box(4.200,4.200,19.800,19.800,4.200),p('M8.300 11V9.900c0-1.100.5-1.600 1.600-1.600H11'),''],'stop-circle':ci(fillp(box(8.800,8.800,15.200,15.200,1.800),1)),
 record:ci(fillp(ring(12,12,3.200),1)),'record-square':sq(fillp(ring(12,12,3.200),1)),
 'fast-forward':[tri(3,5,11.900,19,2.400),'',shape(tri(13.500,5,22.400,19,2.400)),{f:[9,7.500,3.900]}],rewind:[tri(12.100,5,21,19,2.400,1),'',shape(tri(1.600,5,10.500,19,2.400,1)),{f:[19,7.500,3.900]}],
 'skip-forward':[tri(4.200,4,17.400,20,3),'',p('M19.800 5v14','stroke-width="2.200" '),{f:[12,7.500,4.200]}],'skip-back':[tri(6.600,4,19.800,20,3,1),'',p('M4.200 5v14','stroke-width="2.200" '),{f:[17.500,7.500,4.200]}],
 'back-5':jump(5),'back-10':jump(10),'back-15':jump(15),'forward-5':jump(5,1),'forward-10':jump(10,1),'forward-15':jump(15,1),
 'repeat-one':sign(REP+R(REP),'M10.900 10.900 12.500 9.900v4.500',{st:2.500,aw:1.900}),
 shuffle:sign('M3.200 7.200L5.200 7.200C11 7.200 11.400 16.800 17.200 16.800L19.800 16.800'+head(20.600,16.800,0,.54),'M3.200 16.800L5.200 16.800C11 16.800 11.400 7.200 17.200 7.200L19.800 7.200'+head(20.600,7.200,0,.54),{st:2.400}),
 playlist:['','',p('M16.400 17.600V9.200c1.900.1 3.400 1 4.300 2.700')+dot(14.600,17.800,4),{line:'M3.600 6h11.400M3.600 11h7.800M3.600 16h5',st:2.400,aw:2.100,thin:1}],
 'music-note':[ring(8.800,17.200,3.300),'',p('M12.200 16.800V3.800c3 .2 5.400 1.700 6.800 4.600','stroke-width="2.100" '),{back:1,f:[12.200,14.200,3.200]}],
 'music-notes':[ring(6.500,17.700,2.800)+ring(17.300,15.900,2.800),'',p('M9.300 17.200V7.200c0-1 .4-1.500 1.400-1.700l7.900-1.600c1-.2 1.500.2 1.500 1.200v10.300','stroke-width="2.100" '),{back:1,f:[16,13.500,3.200]}],
 'music-square':sq(note),'music-circle':ci(note),'music-add':badge(sq(note),'add'),'music-remove':badge(sq(note),'remove'),'music-search':badge(sq(note),'search'),
 'music-album':[box(2.600,4.400,15.600,19.600,3.400),p(ring(9.100,12,2.600)),p('M18.400 6.700c1.900 1.200 3 3 3 5.300s-1.100 4.100-3 5.300'),{f:[13.500,6.800,4]}],
 'music-library':[box(2.600,8.600,17.800,20.600,3.200),at(note,-.200,5.600,.76),BEHIND,{f:[17.500,9.500,4]}],
 'music-dashboard':[box(3.200,3.200,9.400,9.400,2.300)+box(14.600,3.200,20.800,9.400,2.300)+box(3.200,14.600,9.400,20.800,2.300),'',noteBR,{f:[17.500,9.500,3.800]}],
 'music-filter':['','',noteBR,{line:'M3.600 5.600h16.800M6.200 11h8M8.800 16.400h2.400',st:2.400,aw:2,thin:1}],
 vinyl:ci(p(ring(12,12,2.300))+p(arc(12,12,5.700,195,255)+arc(12,12,5.700,15,75),'stroke-width="1.500" ')),
 cassette:wi(p('M6.800 8.300h10.400')+p(ring(8.300,13.900,2)+ring(15.700,13.900,2)+'M8.300 15.900h7.400')),
 radio:[box(2.600,8.700,21.400,20.600,3.600),p(ring(7.900,14.650,2.300)+'M14 12.800h3.600M14 16.500h3.600'),p('M6.600 5.500 17 2.600'),{f:[18.500,10.500,4]}],
 signal:sign(arc(12,19.200,8.400,-135,-45)+arc(12,19.200,13.600,-133,-47),'M12 18h.01',{st:2.600,aw:4.200,lineOut:dot(12,18,3)}),
 videos:[box(2.800,8.700,21.200,20.800,3.600),fillp(soft([[9.900,11.200],[15.800,14.750],[9.900,18.300]],1.400),1),p('M5.600 5.300h12.800M8.400 2.300h7.200'),{f:[18.500,11,4]}],
 podcast:sign(arc(12,10.800,8.200,125,415)+arc(12,10.800,4.500,135,405),'M12 10.800h.01M12 15.400v5.200',{st:2.200,aw:2.800,lineOut:dot(12,10.800,2.800)+p('M12 14.600v6')}),
 broadcast:sign(arc(12,12,5.500,-42,42)+arc(12,12,5.500,138,222)+arc(12,12,9.600,-44,44)+arc(12,12,9.600,136,224),'M12 12h.01',{st:2.400,aw:4.400,lineOut:dot(12,12,3.200)}),
 live:wi(dot(12,12,3.200)+p(arc(12,12,4.600,-45,45)+arc(12,12,4.600,135,225))),
 equalizer:['','',KN.map(k=>solid(...k,1.700)).join(''),{line:'M5.600 3.600v16.800M12 3.600v16.800M18.400 3.600v16.800',st:2.300,thin:1,nogap:1,aw:1.750,lm:1,cut:KN.map(k=>hole(...k,3.600)).join(''),lcut:KN.map(k=>hole(...k,1.700)).join('')}],
 'audio-wave':sign('M4 9.800v4.400M8 6.600v10.800M16 8v8M20 10.200v3.600','M12 3.600v16.800',{st:2.400}),
 'voice-square':sq(p(bars)),'voice-circle':ci(p(bars)),
 headphones:[box(3,13,7.400,20.600,2)+box(16.600,13,21,20.600,2),'',p('M4.300 10c.5-4.100 3.400-6.700 7.700-6.700s7.200 2.600 7.700 6.700'),{f:[18.800,14.500,3.600]}],
 'closed-captions':wi(p(arc(8.500,12,2.400,-48,-312)+arc(16,12,2.400,-48,-312))),subtitles:wi(p('M6.400 15.300h5.400M15.200 15.300h2.400M6.400 11.600h2.400M12.200 11.600h5.400')),
 hd:wi(p('M6.400 9v6M10.200 9v6M6.400 12h3.800M13.800 9h1.200c1.700 0 2.700 1.100 2.700 3s-1 3-2.700 3h-1.200Z')),
 fullscreen:four(NW),'fullscreen-exit':four(IN),
 'screen-cast':[box(2.600,3.200,21.400,16.400,3.600),p(arc(12,14,6.200,-145,-35)+arc(12,14,3,-150,-30))+dot(12,13.700,2),p('M8 20.700h8'),''].slice(0,3),
 slideshow:[box(3.200,6.200,20.800,16.200,2.600),fillp(soft([[10.100,8.500],[14.800,11.200],[10.100,13.900]],1.100),1),p('M3 2.800h18M10.400 19.300 9.300 21.300M13.600 19.300 14.700 21.300'),{f:[18.500,8.500,3.900]}],
 'playback-speed':['','',shape(soft([[9.700,9.700],[16.200,13.500],[9.700,17.300]],1.500)),{line:arc(12,13.500,8.900,150,318)+arc(12,13.500,8.900,345,390),st:2.600,thin:1}],
 brightness:[ring(12,12,4.700),fillp('M12.200 9.600c1.500.1 2.500 1.100 2.500 2.400s-1 2.300-2.500 2.400Z',.8),p([0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return`M${(12+8.600*c).toFixed(2)} ${(12+8.600*s).toFixed(2)}L${(12+9.600*c).toFixed(2)} ${(12+9.600*s).toFixed(2)}`}).join('')),{f:[15.500,8.800,3.200]}],
 contrast:ci(fillp('M12.800 6.500c3 .3 4.900 2.500 4.900 5.500s-1.900 5.200-4.900 5.500Z',1)),
};
export const TITLE='Media';
export const GROUPS=[
 ['Mic and sound',['mic','mic-off','mic-podcast','mic-podcast-off','volume-low','volume-high','volume-up','volume-down','volume-mute','volume-off','speaker-cone']],
 ['Video',['video','video-off','video-add','video-remove','video-tick','video-time','video-play','video-square','video-octagon','videos']],
 ['Camera and film',['camera','cam-plus','cam-switch','camera-off','camera-flash','film-strip','clapperboard','slideshow','screen-cast']],
 ['Pictures',['photo','images','landscape','image-add','image-remove','image-edit','image-tick','image-heart','image-off','image-broken']],
 ['Picture tools',['image-import','image-export','crop','aspect-ratio','picture-in-picture','fullscreen','fullscreen-exit','brightness','contrast']],
 ['Player',['play','pause','stop','play-circle','pause-circle','stop-circle','record','record-square','rewind','fast-forward']],
 ['More player',['skip-back','skip-forward','back-5','back-10','back-15','forward-5','forward-10','forward-15','repeat-one','shuffle','playback-speed']],
 ['Music',['music-note','music-notes','music-square','music-circle','music-add','music-remove','music-search','music-album','music-library','music-dashboard','music-filter']],
 ['Listening',['playlist','vinyl','cassette','radio','headphones','equalizer','audio-wave','voice-square','voice-circle']],
 ['On air and captions',['podcast','broadcast','live','signal','closed-captions','subtitles','hd']],
];
