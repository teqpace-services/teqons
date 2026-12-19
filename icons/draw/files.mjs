import {p,dot,fillp,gap,soft,FILE,FOLDER,FOLDER_BACK,badge,head,box,size,heart} from './parts.mjs';
const fo=[FOLDER,'',FOLDER_BACK,{f:[19.200,11,3.900]}], fi=m=>[FILE,m,''], fb=[FILE,p('M8.300 9.800h3.400M8.300 13.200h2.800'),''];
const fb1=[FILE,p('M8.300 9.800h3.400'),''];
const inF=m=>[FOLDER,p(m),FOLDER_BACK,fo[3]];
export const ICONS={
 folder:fo,
 'folder-open':['M6.900 11.200h12.700c1.600 0 2.300 1 1.800 2.500l-1.600 4.900c-.5 1.500-1.400 2.100-3 2.100H4.700c-1.600 0-2.300-1-1.800-2.500l1.500-4.900c.5-1.500 1.100-2.100 2.500-2.100Z','',p('M3 9.800V6c0-1.700.9-2.600 2.600-2.600h2.600c.9 0 1.500.3 2.100 1l.5.6c.4.500.8.7 1.500.7h4.300c1.500 0 2.400.7 2.600 2.100'),{f:[19,11.500,3.900]}],
 'folder-add':badge(fo,'add'),'folder-remove':badge(fo,'remove'),'folder-check':badge(fo,'tick'),'folder-cloud':badge(fo,'cloud'),'folder-lock':badge(fo,'lock'),'folder-star':badge(fo,'star'),'folder-favorite':badge(fo,'heart'),'folder-search':badge(fo,'search'),'folder-shared':badge(fo,'person'),
 'folder-download':inF('M12 12L12 16.800'+head(12,17.600,90,.42)),'folder-upload':inF('M12 17.800L12 13'+head(12,12.200,-90,.42)),'folder-move':inF('M8.600 15L14.600 15'+head(15.400,15,0,.42)),
 folders:['M5.400 7.700h2.600c.8 0 1.300.2 1.800.8l.7.8c.4.5.8.6 1.400.6h2.700c1.900 0 2.800.9 2.800 2.800v5.200c0 1.900-.9 2.800-2.800 2.800H5.400c-1.900 0-2.800-.9-2.800-2.800v-7.400c0-1.900.9-2.800 2.800-2.800Z','',p('M7.200 4.200h2.600c.9 0 1.400.3 2 .9l.5.6c.4.5.8.6 1.400.6h4.500c2 0 3 1 3 3v5.800'),{f:[17,11,3.900]}],
 file:fi(p('M8.300 12.600h7.400M8.300 16.300h4')),
 doc:fi(p('M8.300 8.900h2.600M8.300 12.600h7.400M8.300 16.300h7.400')),
 'file-text':fi(p('M8.500 10.600v-.9h7v.9M12 9.800v6.800M10.700 16.600h2.600')),
 pdf:[FILE,p('M8.300 7.700h3.400'),`<path data-solid="1" fill-rule="evenodd" d="${box(2.700,12.200,15.600,17.300,1.600)}M5.100 13.250h8.100v3H5.100Z"/>`,{lm:1,cut:`<path d="${box(2.700,12.200,15.600,17.300,1.600)}" fill="#000" stroke="#000" stroke-width="4"/>`,lineOut:p(box(2.700,12.200,15.600,17.300,1.600))+p('M6.200 14.750h5.900','stroke-width="1.300" ')}],
 zip:fi(dot(11.100,6.100,1.900)+dot(12.900,8.200,1.900)+dot(11.100,10.300,1.900)+p(box(10.500,13.200,13.500,17.200,1.200),'stroke-width="1.500" ')),
 'file-add':badge(fb,'add'),'file-remove':badge(fb,'remove'),'file-check':badge(fb,'tick'),'file-search':badge(fb,'search'),'file-lock':badge(fb,'lock'),'file-edit':badge(fb,'edit'),
 'file-download':fi(p('M12 9.400L12 15.600'+head(12,16.400,90,.48))),'file-upload':fi(p('M12 16.800L12 10.600'+head(12,9.800,-90,.48))),
 'file-image':fi(p('M7.800 16.400C8.700 15.300 9.500 14.300 10.300 13C11.100 14.100 11.800 14.900 12.700 15.700C13.200 15.100 13.700 14.500 14.100 13.900C14.700 14.900 15.400 15.700 16.200 16.400')+dot(14.200,10.200)),
 'file-video':fi(fillp(soft([[9.500,9.200],[16.200,13.200],[9.500,17.200]],1.500),1)),
 'file-audio':fi(p('M10.600 16.200V10.300l4.400-1.100v5.700')+dot(9.600,16.300,2.700)+dot(14,15,2.700)),
 'file-code':fi(p('M10.100 10.700C9.500 11.800 8.800 12.700 7.800 13.500C8.800 14.300 9.500 15.200 10.100 16.300M13.900 10.700C14.500 11.800 15.200 12.700 16.200 13.500C15.200 14.300 14.500 15.200 13.900 16.300')),
 'file-spreadsheet':fi(p(box(8,10,16,17,1.500)+'M8 13.500h8M12 10v7','stroke-width="1.400" ')),
 'file-chart':fi(p('M8.700 16.700v-2.600M12 16.700v-6.300M15.300 16.700v-4.300')),
 'file-presentation':fi(p(box(7.800,9.400,16.200,14.200,1.300)+'M12 14.400v2.800M10.400 17.300h3.200','stroke-width="1.500" ')),
 'file-heart':fi(fillp(heart(12,13.200,.36),1)),
 'file-copy':['M6 7.600h4.700c.9 0 1.500.3 2.100.9l2.100 2.100c.6.6.9 1.200.9 2.100v5c0 2.200-1 3.200-3.200 3.200H6c-2.200 0-3.200-1-3.200-3.200v-6.900c0-2.200 1-3.200 3.200-3.200Z',p('M6.600 13.400h5.200M6.600 16.700h2.800'),p('M8.200 4.200c.6-.7 1.400-1 2.600-1h4.800c.9 0 1.500.3 2.100.9l2.200 2.200c.6.6.9 1.200.9 2.100v5.200c0 1.500-.5 2.500-1.500 3'),{f:[15.500,9,3.900]}],
};
export const TITLE='Files';
export const GROUPS=[
 ['Folders',['folder','folder-open','folders','folder-add','folder-remove','folder-check','folder-search','folder-lock']],
 ['More folders',['folder-cloud','folder-star','folder-favorite','folder-shared','folder-download','folder-upload','folder-move']],
 ['Files',['file','doc','file-text','pdf','zip','file-copy','file-add','file-remove','file-check','file-search','file-lock','file-edit']],
 ['By type',['file-download','file-upload','file-image','file-video','file-audio','file-code','file-spreadsheet','file-chart','file-presentation','file-heart']],
];
