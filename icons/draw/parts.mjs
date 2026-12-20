// Shapes used by many icons. Change one here and every icon follows.
export const p=(d,x='')=>`<path ${x}d="${d}"/>`;
export const dot=(x,y,w=2.2)=>`<path stroke-width="${w}" d="M${x} ${y}h.01"/>`;
export const fillp=(d,w=.8)=>`<path data-solid="2" stroke-width="${w}" d="${d}"/>`;
export const gap=(d,w)=>`<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f=v=>+v.toFixed(3);
// polygon with rounded corners
export const soft=(pts,r)=>{let d='';const n=pts.length;pts.forEach((q,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],R=Array.isArray(r)?r[i%r.length]:r,t=(m)=>{const L=Math.hypot(m[0]-q[0],m[1]-q[1]),k=Math.min(R/L,.5);return[q[0]+(m[0]-q[0])*k,q[1]+(m[1]-q[1])*k]};const s=t(a),e=t(b);d+=`${i?'L':'M'}${f(s[0])} ${f(s[1])}Q${f(q[0])} ${f(q[1])} ${f(e[0])} ${f(e[1])}`});return d+'Z'};
// turn an absolute M/L/C path round a point
export const turn=(d,deg,cx,cy)=>{const a=deg*Math.PI/180;let k=0,x;return d.replace(/-?(?:\d+\.?\d*|\.\d+)/g,v=>{if(k++%2===0){x=+v;return'\u0001'}const X=x-cx,Y=+v-cy;return`${f(cx+X*Math.cos(a)-Y*Math.sin(a))} ${f(cy+X*Math.sin(a)+Y*Math.cos(a))}`}).replace(/\u0001\s*/g,'')};
export const ring=(x,y,r)=>`M${x} ${f(y-r)}a${r} ${r} 0 1 1 0 ${2*r}a${r} ${r} 0 1 1 0-${2*r}Z`;
export const CIRCLE=ring(12,12,9);
export const SQUARE='M8.300 3.200c2.400-.3 5-.3 7.400 0 3.300.4 4.700 1.800 5.100 5.100.3 2.400.3 5 0 7.400-.4 3.300-1.800 4.700-5.100 5.100-2.400.3-5 .3-7.400 0-3.300-.4-4.700-1.800-5.100-5.100-.3-2.400-.3-5 0-7.400.4-3.300 1.800-4.700 5.100-5.100Z';
export const HOME='M12 3.500c1.600 0 3 1.500 5.200 3.400 2.400 2 3.300 3.400 3.300 6.700 0 5.600-2.300 7.200-8.500 7.200S3.500 19.200 3.500 13.600c0-3.300.9-4.700 3.300-6.700C9 5 10.400 3.500 12 3.500Z';
export const BOLT='M13.300 3.200 5.600 12.200c-.8 1-.4 1.900.9 1.900h4.300l-1 5.600c-.3 1.400.7 1.800 1.600.8l7.200-8.600c.8-1 .4-1.900-.9-1.900h-4l1-5.900c.2-1.400-.6-1.900-1.400-.9Z';
export const STAR=soft([...Array(10)].map((_,i)=>{const r=i%2?5:9.8,a=Math.PI*i/5;return[12+r*Math.sin(a),12.700-r*Math.cos(a)]}),[2.600,1.200]);
export const CAN='M5.600 8.900h12.800l-.7 8.500c-.2 2.300-1.300 3.300-3.600 3.300H9.900c-2.300 0-3.400-1-3.600-3.300Z';
export const LID=p('M4 5.800c5.300-.7 10.700-.7 16 0M10 2.700h4');
export const CELL='M5.800 6.500h9.500c2.300 0 3.300 1.100 3.300 3.400v4.200c0 2.300-1 3.400-3.300 3.400H5.800c-2.300 0-3.300-1.100-3.300-3.400V9.900c0-2.300 1-3.400 3.300-3.400Z';
export const FILE='M8.700 3h4.700c1 0 1.700.3 2.400 1l2.700 2.700c.7.7 1 1.400 1 2.400v7.500c0 2.900-1.300 4.400-4.200 4.400H8.700c-2.900 0-4.200-1.500-4.200-4.400V7.400C4.500 4.500 5.800 3 8.700 3Z';
export const FOLDER='M6.200 9.300h11.600c2.300 0 3.400 1.100 3.200 3.300l-.4 4.600c-.2 2.400-1.400 3.500-3.800 3.500H7.200c-2.400 0-3.600-1.100-3.800-3.500L3 12.600c-.2-2.200.9-3.300 3.200-3.300Z';
export const FOLDER_BACK=p('M4.800 6.200V5.600c0-1.500.8-2.300 2.300-2.300h1.700c.9 0 1.500.3 2.100 1l.4.500c.4.500.8.7 1.500.7h4.100c1 0 1.700.3 2.100.9');
export const PHONE='M3.600 7.400c0-2.500 1.600-4 3.400-4 1.900 0 3.400 2 3.400 3.900 0 2-1.900 2.200-1.900 3.600 0 1.700 2.900 4.600 4.600 4.600 1.400 0 1.600-1.900 3.600-1.900 1.900 0 3.900 1.500 3.900 3.400 0 1.800-1.500 3.400-4 3.400-6.400 0-13-6.600-13-13Z';
export const PERSON='M12 14.300c4.600 0 8.200 1.300 8.200 3.700 0 1.800-1.600 2.700-4.600 2.700H8.400c-3 0-4.600-.9-4.600-2.700 0-2.400 3.600-3.700 8.200-3.700Z';
export const HEAD='<circle cx="12" cy="7.200" r="4" data-solid="1"/>';
// small marks used inside circles and squares
export const M={check:p('M7.900 12.500c1.200.7 2.200 1.700 3 3C12.300 12.500 14 10.400 16.300 8.900'),plus:p('M12 8v8M8 12h8'),minus:p('M8 12h8'),x:p('M9.200 9.200 14.800 14.800M14.800 9.200 9.200 14.800'),info:p('M12 11.600v4.600')+dot(12,7.900),bang:p('M12 7.500v5')+dot(12,16.300),
 help:p('M9.300 9.600c.1-1.700 1.200-2.700 2.800-2.700s2.700 1 2.700 2.400c0 1.900-2.800 2-2.800 4')+dot(12,16.900)};
// corner badge: a gap in the body, the mark in the accent colour. Positions are for a centre of 18.3,18.3
const BM={add:p('M18.300 15.300v6M15.300 18.300h6'),remove:p('M15.300 18.300h6'),x:p('M16.200 16.200 20.400 20.400M20.400 16.200 16.200 20.400'),tick:p('M15.200 18.600c1 .5 1.700 1.200 2.300 2.200C18.500 18.700 19.700 17.200 21.400 16.200'),
 time:p(ring(18,18,3.500))+p('M18 16.400v1.700h1.200','stroke-width="1.300" '),search:p(ring(17.600,17.600,2.500))+p('M19.700 19.700 21.400 21.400'),edit:p('M15.200 21.200l.4-2.200 3.800-3.800c.5-.5 1-.5 1.500 0l.3.3c.5.500.5 1 0 1.500l-3.800 3.800Z','stroke-width="1.500" '),
 send:p('M15.800 20.800 20.300 16.300M16.200 15.800c1.600.5 3 .5 4.600 0-.5 1.600-.5 3 0 4.600'),receive:p('M20.800 15.800 16.300 20.300M20.400 20.800c-1.600-.5-3-.5-4.600 0 .5-1.600.5-3 0-4.600')};
const so=(d,x='')=>`<path data-solid="1" ${x}d="${d}"/>`;
export const HEART='M12 20.5C7 17.700 3 14 3 9.400C3 6.400 5.200 4 8 4C9.800 4 11.100 4.900 12 6.400C12.900 4.900 14.200 4 16 4C18.800 4 21 6.400 21 9.400C21 14 17 17.700 12 20.5Z';
export const star=(x,y,r,q=.53)=>soft([...Array(10)].map((_,i)=>{const R=i%2?r*q:r,a=Math.PI*i/5;return[x+R*Math.sin(a),y-R*Math.cos(a)]}),[r*.27,r*.12]);
export const heart=(x,y,k)=>size(HEART,k,x,y,12,12.200);
Object.assign(BM,{
 lock:so('M16.200 17.700h4c.8 0 1.200.4 1.200 1.200v1.500c0 .8-.4 1.200-1.200 1.200h-4c-.8 0-1.200-.4-1.200-1.200v-1.500c0-.8.400-1.200 1.200-1.200Z')+p('M16.500 17.400v-1.200a1.700 1.700 0 0 1 3.400 0v1.200','stroke-width="1.500" '),
 star:()=>so(star(18.200,18.500,3.900)),heart:()=>so(heart(18.200,18.400,.34)),
 cloud:so('M15.600 21C14.300 21 13.500 20.200 13.500 19.100C13.500 18 14.300 17.200 15.400 17.100C15.700 15.700 16.700 14.900 18 14.900C19.600 14.900 20.700 15.900 20.800 17.400C21.500 17.700 21.900 18.300 21.900 19.100C21.900 20.200 21.100 21 19.900 21Z'),
 shield:so('M18.200 14.600C19.200 15.300 20.200 15.600 21.400 15.700C21.600 18.500 20.500 20.600 18.200 21.600C15.900 20.600 14.800 18.500 15 15.700C16.200 15.600 17.200 15.300 18.200 14.600Z'),
 tag:so('M15 15.900C15 15.200 15.300 14.900 16 14.900L18.400 14.900C18.800 14.900 19.100 15 19.400 15.300L21.600 17.600C22 18 22 18.500 21.600 18.900L19 21.400C18.600 21.800 18.100 21.800 17.700 21.400L15.400 19.100C15.100 18.800 15 18.500 15 18.100Z'),
 pin:so('M18.200 21.900C16.300 20.200 15.100 18.600 15.100 17C15.100 15.200 16.500 13.900 18.200 13.900C19.900 13.900 21.300 15.200 21.300 17C21.300 18.600 20.100 20.200 18.200 21.900Z'),
 gear:()=>p(ring(18,18,1.900),'stroke-width="1.600" ')+p([0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3,c=Math.cos(a),n=Math.sin(a);return`M${f(18+3.200*c)} ${f(18+3.200*n)}L${f(18+3.700*c)} ${f(18+3.700*n)}`}).join(''),'stroke-width="1.600" '),
 person:'<circle data-solid="1" cx="18.200" cy="15.700" r="1.500"/>'+p('M14.900 21.500c.4-1.700 1.600-2.500 3.300-2.500s2.900.8 3.300 2.500'),
 online:'<circle data-solid="1" cx="18.600" cy="18.600" r="2.200"/>'});
// tag and pin get a hole when filled, a plain outline in Line
const HOLED={tag:ring(17.400,17.300,1.650),pin:ring(18.200,17,1.700)};
export const mark=(k,dx=0,dy=0,line=0)=>{let m=typeof BM[k]==='function'?BM[k]():BM[k];if(HOLED[k]&&!line)m=m.replace('data-solid="1" ','data-solid="1" fill-rule="evenodd" ').replace(/Z"\/>$/,`Z${HOLED[k]}"/>`);return dx||dy?`<g transform="translate(${dx} ${dy})">${m}</g>`:m};
const BR={time:5.500,search:5.200,edit:5.200,lock:5.500,star:5.600,heart:5.400,cloud:6,shield:5.500,tag:5.600,pin:5.500,gear:5.800,person:5.700,online:4.200};
export const badge=(b,k,o={},dx=0,dy=0)=>{const hole=`<circle cx="${18.3+dx}" cy="${18.3+dy}" r="${BR[k]||4.9}" fill="#000"/>`,m=mark(k,dx,dy),ml=mark(k,dx,dy,1);
 return[b[0],b[1],(b[2]||'')+m,{...b[3],...o,badge:b[2]||'',lm:1,cut:(b[3]?.cut||'')+hole,lcut:(b[3]?.lcut||'')+hole,lineOut:(b[3]?.lineOut??b[2]??'')+ml}]};
// a slash through any icon
export const SLASH='M4 3.800 20.200 20.600';
export const slash=(b,d=SLASH)=>[b[0],b[1],(b[2]||'')+p(d,'stroke-width="2" '),{...b[3],badge:b[2]||'',lm:1,cut:gap(d,4.300)}];
export const sign=(line,acc,o={})=>['','',p(acc),{line,st:3.4,thin:1,...o}];

// ---- path maths: every helper works on absolute M L C paths ----
const pts=(d,fn)=>{let k=0,x;return d.replace(/-?(?:\d+\.?\d*|\.\d+)/g,v=>{if(k++%2===0){x=+v;return'\u0001'}const[X,Y]=fn(x,+v);return`${f(X)} ${f(Y)}`}).replace(/\u0001\s*/g,'')};
export const mirX=d=>pts(d,(x,y)=>[24-x,y]), mirY=d=>pts(d,(x,y)=>[x,24-y]);
export const size=(d,k,cx=12,cy=12,ox=12,oy=12)=>pts(d,(x,y)=>[cx+(x-ox)*k,cy+(y-oy)*k]);
// the Teqons arrowhead: two curves meeting at the tip. deg 0 points right
export const head=(x,y,deg=0,k=1)=>{const a=deg*Math.PI/180,q=(u,v)=>`${f(x+k*(u*Math.cos(a)-v*Math.sin(a)))} ${f(y+k*(u*Math.sin(a)+v*Math.cos(a)))}`;return`M${q(-6.5,-6.4)}C${q(-5.3,-3.2)} ${q(-3.3,-1.1)} ${q(0,0)}C${q(-3.3,1.1)} ${q(-5.3,3.2)} ${q(-6.5,6.4)}`};
// chevron: same idea, much gentler, so it stays a clean angle. half:1 gives the lower arm only
export const chevron=(x,y,deg=0,k=1,half=0)=>{const a=deg*Math.PI/180,q=(u,v)=>`${f(x+k*(u*Math.cos(a)-v*Math.sin(a)))} ${f(y+k*(u*Math.sin(a)+v*Math.cos(a)))}`;return half?`M${q(0,0)}C${q(-2.4,1.8)} ${q(-4.3,4)} ${q(-5.6,6.7)}`:`M${q(-5.6,-6.7)}C${q(-4.3,-4)} ${q(-2.4,-1.8)} ${q(0,0)}C${q(-2.4,1.8)} ${q(-4.3,4)} ${q(-5.6,6.7)}`};
// arc as curves, degrees clockwise from the right
export const arc=(cx,cy,r,a0,a1)=>{const n=Math.ceil(Math.abs(a1-a0)/60),s=(a1-a0)/n*Math.PI/180,k=4/3*Math.tan(s/4);let a=a0*Math.PI/180,d=`M${f(cx+r*Math.cos(a))} ${f(cy+r*Math.sin(a))}`;for(let i=0;i<n;i++){const b=a+s;d+=`C${f(cx+r*(Math.cos(a)-k*Math.sin(a)))} ${f(cy+r*(Math.sin(a)+k*Math.cos(a)))} ${f(cx+r*(Math.cos(b)+k*Math.sin(b)))} ${f(cy+r*(Math.sin(b)-k*Math.cos(b)))} ${f(cx+r*Math.cos(b))} ${f(cy+r*Math.sin(b))}`;a=b}return d};
// soft box: corners a little fuller than a circle
export const box=(x0,y0,x1,y1,r=3.6)=>{const c=r*.28;return`M${f(x0+r)} ${f(y0)}L${f(x1-r)} ${f(y0)}C${f(x1-c)} ${f(y0)} ${f(x1)} ${f(y0+c)} ${f(x1)} ${f(y0+r)}L${f(x1)} ${f(y1-r)}C${f(x1)} ${f(y1-c)} ${f(x1-c)} ${f(y1)} ${f(x1-r)} ${f(y1)}L${f(x0+r)} ${f(y1)}C${f(x0+c)} ${f(y1)} ${f(x0)} ${f(y1-c)} ${f(x0)} ${f(y1-r)}L${f(x0)} ${f(y0+r)}C${f(x0)} ${f(y0+c)} ${f(x0+c)} ${f(y0)} ${f(x0+r)} ${f(y0)}Z`};
export const hex=(cx,cy,r,q=r*.24)=>soft([0,1,2,3,4,5].map(i=>[cx+r*Math.sin(i*Math.PI/3),cy-r*Math.cos(i*Math.PI/3)]),q);
export const HEX=hex(12,12,9.800,2.300);
// ---- media and message shapes ----
export const solid=(x,y,r)=>`<circle data-solid="1" cx="${x}" cy="${y}" r="${r}"/>`;
export const shape=(d,x='')=>`<path data-solid="1" ${x}d="${d}"/>`;
export const tri=(x0,y0,x1,y1,r,flip)=>soft(flip?[[x1,y0],[x0,(y0+y1)/2],[x1,y1]]:[[x0,y0],[x1,(y0+y1)/2],[x0,y1]],r);
export const at=(m,dx,dy,k=1)=>`<g transform="translate(${dx} ${dy}) scale(${k})">${m}</g>`;
export const hole=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`;
export const OCT=soft([[8.300,3],[15.700,3],[21,8.300],[21,15.700],[15.700,21],[8.300,21],[3,15.700],[3,8.300]],1.500);
export const BEHIND=p('M7 5.200h11.200c2.100 0 3.200 1.100 3.200 3.200v6.800');
export const CAM='M12 4c3 0 4.100.7 5 2.800 2.900.6 4 2.400 4 6.400 0 5.300-2 6.800-9 6.800s-9-1.500-9-6.800c0-4 1.100-5.800 4-6.400C7.900 4.700 9 4 12 4Z';
export const ROT=arc(12,12.800,7.400,-38,268),ROTH=head(13.100,5.400,2,.62);
export const CYC=arc(12,12,7.600,188,318)+head(18.600,8.200,66,.56);
export const REP='M4 11.400C4 8 5.600 6.600 9 6.600L19.400 6.600'+head(20,6.600,0,.56);
export const MSG='M7 3.800h10c2.700 0 4 1.300 4 4v5.600c0 2.700-1.300 4-4 4h-5.600l-3.800 3.100c-1 .8-1.800.4-1.800-.8v-2.500C3.900 16.700 3 15.500 3 13.400V7.800c0-2.700 1.300-4 4-4Z';
export const BELL='M12 3.200c3.600 0 6 2.700 6 6.500 0 2 .1 3 1.100 4.400 1.100 1.500.5 2.900-1.500 2.900H6.400c-2 0-2.600-1.400-1.500-2.900C5.900 12.700 6 11.700 6 9.700 6 5.900 8.400 3.200 12 3.200Z';
// ---- security, settings, time, devices ----
export const SHIELD='M12 2.900C13.900 4.400 16.200 5.200 18.900 5.400C19.900 5.500 20.400 6 20.400 7L20.400 11.600C20.400 16.200 17.400 19.400 13.200 21C12.400 21.300 11.600 21.300 10.800 21C6.600 19.400 3.600 16.200 3.600 11.600L3.600 7C3.600 6 4.100 5.500 5.100 5.400C7.800 5.200 10.100 4.400 12 2.900Z';
export const LOCK=box(4.200,10.200,19.800,20.900,4),SHACKLE='M7.700 7.400C7.700 4.700 9.300 2.900 12 2.900C14.700 2.900 16.300 4.700 16.300 7.400';
const NWC='M3.800 9L3.800 7.200C3.800 4.600 4.600 3.800 7.200 3.800L9 3.800';
export const CORNERS=[0,90,180,270].map(a=>turn(NWC,a,12,12)).join('');
export const cutShape=(d,w=4)=>`<path d="${d}" fill="#000" stroke="#000" stroke-width="${w}"/>`;
export const CALBOX=box(3,5,21,20.800,4),PEGS='M8 2.700v3.800M16 2.700v3.800';
export const cal=(inner,o={})=>[CALBOX,p('M3.900 10.200h16.200')+inner,p(PEGS),{lm:1,cut:gap(PEGS,4),f:[18.500,7,4],...o}];
export const HANDS=(x,y,k=1)=>p(`M${x} ${f(y-4.600*k)}L${x} ${y}L${f(x+3.100*k)} ${f(y+1.900*k)}`);
export const GEAR=soft([...Array(6)].flatMap((_,i)=>[[-19,7.600],[-12,10.100],[12,10.100],[19,7.600]].map(([a,r])=>{const t=(i*60+a)*Math.PI/180;return[12+r*Math.sin(t),12-r*Math.cos(t)]})),[2,1.900,1.900,2]);
export const SEAL=soft([...Array(20)].map((_,i)=>{const r=i%2?8.300:10.200,a=Math.PI*i/10;return[12+r*Math.sin(a),12-r*Math.cos(a)]}),[2.200,1.500]);
// ---- shopping, delivery, business, buildings, location ----
Object.assign(BM,{back:p('M21.200 21.200L21.200 20.200C21.200 18.300 20.200 17.300 18.300 17.300L15.800 17.300M17.600 15C16.900 16 16.200 16.700 15.200 17.300C16.200 17.900 16.900 18.600 17.600 19.600')});
export const rev=(x,y,r)=>`M${x} ${f(y-r)}a${r} ${r} 0 1 0 0 ${2*r}a${r} ${r} 0 1 0 0-${2*r}Z`;
export const pct=(x,y,k=1)=>p(`M${f(x+2.900*k)} ${f(y-3*k)}L${f(x-2.900*k)} ${f(y+3*k)}`)+dot(x-2.500*k,y-2.100*k,2.500*k)+dot(x+2.500*k,y+2.100*k,2.500*k);
export const PIN='M12 21.400C10.900 21.400 10 20.500 9 19.300C6.400 16.200 4.200 13.400 4.200 10.200C4.200 5.900 7.600 2.800 12 2.800C16.400 2.800 19.800 5.900 19.800 10.200C19.800 13.400 17.600 16.200 15 19.300C14 20.500 13.100 21.400 12 21.400Z';
export const PARCEL=soft([[12,2.200],[20.800,7],[20.800,17],[12,21.800],[3.200,17],[3.200,7]],2);
export const DOOR=(x,y,w,h)=>`M${f(x-w/2)} ${y}L${f(x-w/2)} ${f(y-h+w/2)}C${f(x-w/2)} ${f(y-h+w*.2)} ${f(x-w*.3)} ${f(y-h)} ${x} ${f(y-h)}C${f(x+w*.3)} ${f(y-h)} ${f(x+w/2)} ${f(y-h+w*.2)} ${f(x+w/2)} ${f(y-h+w/2)}L${f(x+w/2)} ${y}`;
// ---- design, layout, content, programming, astrology, feedback ----
export const sp4=(x,y,r)=>{const q=(u,v)=>`${f(x+r*u)} ${f(y+r*v)}`;return`M${q(0,-1)}C${q(.14,-.42)} ${q(.42,-.14)} ${q(1,0)}C${q(.42,.14)} ${q(.14,.42)} ${q(0,1)}C${q(-.14,.42)} ${q(-.42,.14)} ${q(-1,0)}C${q(-.42,-.14)} ${q(-.14,-.42)} ${q(0,-1)}Z`};
export const DROPLET='M12 2.600C13 2.600 13.800 3.700 14.800 5C17.300 8.200 19.400 11.200 19.400 14.200C19.400 18.400 16.300 21.400 12 21.400C7.700 21.400 4.600 18.400 4.600 14.200C4.600 11.200 6.700 8.200 9.200 5C10.200 3.700 11 2.600 12 2.600Z';
export const PEN=soft([[8.800,5.600],[15.200,5.600],[15.200,17],[12,22.800],[8.800,17]],[1,1,1.200,1.400,1.200]);
// ---- labels, leaves, jars ----
Object.assign(BM,{warn:p('M18.300 14.800v3.500')+dot(18.300,21.200,2.400),bolt:so('M19.400 14.200L15.200 18.700C14.900 19 15.100 19.400 15.500 19.400L17.600 19.400L17 22C16.900 22.600 17.400 22.800 17.800 22.300L21.700 17.900C22 17.500 21.800 17.200 21.400 17.200L19.400 17.200L20.200 14.700C20.400 14 19.900 13.700 19.400 14.200Z')});
// our own letters, drawn in a 1 x 1 box
const ABC={A:'M0 1L.5 0L1 1M.2 .66L.8 .66',B:'M0 .5L.5 .5C1 .5 1 0 .5 0L0 0L0 1L.5 1C1.130 1 1.130 .5 .5 .5',C:'M1 .14C.5 -.17 0 .04 0 .5C0 .96 .5 1.170 1 .86',D:'M0 0L0 1L.3 1C1.230 1 1.230 0 .3 0Z',E:'M1 0L0 0L0 1L1 1M0 .5L.8 .5',F:'M1 0L0 0L0 1M0 .5L.8 .5',G:'M1 .14C.5 -.17 0 .04 0 .5C0 1 .5 1.120 1 .86L1 .56L.62 .56',H:'M0 0L0 1M1 0L1 1M0 .5L1 .5',I:'M.5 0L.5 1',J:'M.9 0L.9 .66C.9 1.110 .1 1.110 .05 .72',K:'M0 0L0 1M1 0L0 .56M.36 .4L1 1',L:'M0 0L0 1L.9 1',M:'M0 1L0 0L.5 .56L1 0L1 1',N:'M0 1L0 0L1 1L1 0',O:'M.5 0C-.17 0 -.17 1 .5 1C1.170 1 1.170 0 .5 0Z',P:'M0 1L0 0L.5 0C1.140 0 1.140 .58 .5 .58L0 .58',Q:'M.5 0C-.17 0 -.17 1 .5 1C1.170 1 1.170 0 .5 0ZM.64 .7L1.050 1.100',R:'M0 1L0 0L.5 0C1.140 0 1.140 .56 .5 .56L0 .56M.5 .56L1 1',S:'M.95 .12C.55 -.12 .03 0 .03 .27C.03 .6 .97 .4 .97 .73C.97 1 .45 1.120 .02 .88',T:'M0 0L1 0M.5 0L.5 1',U:'M0 0L0 .6C0 1.130 1 1.130 1 .6L1 0',V:'M0 0L.5 1L1 0',W:'M0 0L.24 1L.5 .4L.76 1L1 0',X:'M0 0L1 1M1 0L0 1',Y:'M0 0L.5 .5L1 0M.5 .5L.5 1',Z:'M0 0L1 0L0 1L1 1',0:'M.5 0C-.17 0 -.17 1 .5 1C1.170 1 1.170 0 .5 0Z',1:'M.15 .2L.55 0L.55 1',2:'M.04 .24C.1 -.08 .95 -.08 .95 .28C.95 .55 .3 .7 .02 1L1 1',3:'M.05 .1C.4 -.1 .93 0 .93 .25C.93 .5 .6 .5 .4 .5C.7 .5 1 .5 1 .76C1 1.050 .4 1.100 .02 .88',4:'M.74 1L.74 0L0 .7L1 .7',5:'M.92 0L.14 0L.08 .45C.5 .28 1 .4 1 .7C1 1.060 .4 1.100 .02 .88'};
export const word=(t,cx,cy,h=4.4,w=2.700,g=1.600)=>{let x=cx-(t.length*w+(t.length-1)*g)/2,d='';for(const c of t){let k=0;d+=ABC[c].replace(/-?\d*\.?\d+/g,v=>(k++%2?' '+f(cy-h/2+v*h):''+f(x+v*w)));x+=w+g}return d};
const leafD=(x,y,deg,k)=>{const a=deg*Math.PI/180,q=(u,v)=>`${f(x+k*(u*Math.cos(a)-v*Math.sin(a)))} ${f(y+k*(u*Math.sin(a)+v*Math.cos(a)))}`;return`M${q(0,0)}C${q(.4,-2)} ${q(2.4,-2.9)} ${q(5,-2)}C${q(4.4,.5)} ${q(2.2,1.3)} ${q(0,0)}Z`};
export const leaf=(x,y,deg=0,k=1)=>shape(leafD(x,y,deg,k));
export const JAR=box(4.600,7.600,19.400,21.400,4.400),LIDBOX=shape(box(6.200,2.800,17.800,5,1));
export const BOWL='M3.400 11.200L20.600 11.200C21.400 11.200 21.800 11.700 21.700 12.500C21.200 17.600 17.600 21 12 21C6.400 21 2.800 17.600 2.300 12.500C2.200 11.700 2.600 11.200 3.400 11.200Z';
export const steam=(xs,y=2.600,h=5)=>p(xs.map(x=>`M${x} ${f(y+h)}C${f(x-1.700)} ${f(y+h*.62)} ${f(x+1.700)} ${f(y+h*.38)} ${x} ${y}`).join(''));
export const over=(d,w=3.800)=>({lm:1,cut:cutShape(d,w)});
