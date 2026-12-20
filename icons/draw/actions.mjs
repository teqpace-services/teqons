// Ready-made versions of everyday icons: the same body with a small mark in the corner.
import {p,dot,box,ring,badge} from './parts.mjs';
import {ICONS as M} from './messages.mjs';
import {ICONS as T} from './time.mjs';
import {ICONS as N} from './notifications.mjs';
import {ICONS as Y,wb} from './money.mjs';
import {ICONS as S} from './shopping.mjs';
import {ICONS as V,vid2} from './media.mjs';
import {ICONS as C} from './content.mjs';
import {ICONS as E} from './education.mjs';
import {ICONS as X} from './delivery.mjs';
import {ICONS as D} from './devices.mjs';
import {ICONS as B} from './buildings.mjs';
import {ICONS as W} from './business.mjs';
import {ICONS as F} from './files.mjs';
const MARK={settings:'gear',user:'person',alert:'warn',flash:'bolt',share:'send'};
const GL=[ring(12,12,9.400),p('M2.900 12H21.100M12 2.900C8.600 8 8.600 16 12 21.100M12 2.900C15.400 8 15.400 16 12 21.100','stroke-width="1.500" '),''];
// name of the icon, its section, the drawing, the marks
const SETS=[
 ['mail','Messages',M.mail,'lock time heart x shield alert settings user tag cloud flash send receive pin'],
 ['chat','Messages',M.chat,'add remove tick x edit time lock heart star search shield user alert settings'],
 ['message','Messages',M.message,'lock heart star search shield user alert settings flash pin'],
 ['calendar','Time',T.calendar,'tick x lock user alert settings pin tag cloud flash send'],
 ['bell','Notifications',N.bell,'remove x time star heart alert settings search user edit lock'],
 ['card','Money',Y.card,'lock time search star heart x alert shield settings user flash'],
 ['wallet','Money',wb,'lock time star x alert shield settings flash user heart'],
 ['receipt','Money',S.receipt,'add remove tick x search time send star tag alert'],
 ['bank','Money',Y.bank,'add tick x lock search time alert user'],
 ['bag','Shopping',S.bag,'lock time star x search alert flash tag user'],
 ['ticket','Shopping',S.ticket,'add remove tick x time search star user lock'],
 ['gift','Shopping',S.gift,'add tick time lock star search x send'],
 ['store','Shopping',S.store,'remove tick search lock time star heart pin user settings alert'],
 ['image','Media',V.photo,'lock time search star x settings send user cloud tag alert'],
 ['video','Media',vid2,'lock search star heart x edit user settings alert send cloud'],
 ['camera','Media',V.camera,'remove tick heart star lock time settings x search'],
 ['note','Content',C.note,'tick lock time search star heart x user alert pin tag send cloud shield'],
 ['clipboard','Content',C.clipboard,'search lock time user alert heart star settings edit remove'],
 ['book','Education',E.book,'add remove tick search lock time star x user edit'],
 ['box','Delivery',X.box,'edit lock shield pin send receive x user tag alert settings flash'],
 ['monitor','Devices',D.monitor,'add remove tick x lock search settings user alert shield cloud'],
 ['tablet','Devices',D.tablet,'add tick x lock search settings user'],
 ['print','Devices',[box(2.600,6.800,21.400,17.600,3.600),p('M6.400 11h3'),p('M7.400 4.200V4C7.400 2.800 8 2.200 9.200 2.200H14.800C16 2.200 16.600 2.800 16.600 4V4.200M6.600 20.800H11.600','stroke-width="2.200" ')],'tick x settings alert'],
 ['building','Buildings',B.building,'add tick search lock user settings pin alert'],
 ['hospital','Buildings',B.hospital,'add tick search pin time heart'],
 ['school','Education',E.school,'add tick search pin time'],
 ['briefcase','Business',W.briefcase,'add remove tick search time lock star user x settings'],
 ['globe','Location',GL,'add tick x settings time user star pin shield'],
 ['folder','Files',F.folder,'user send flash'],
];
export const ICONS=Object.fromEntries(SETS.flatMap(([n,,b,marks])=>marks.split(' ').map(m=>[n+'-'+m,typeof b==='function'?b(MARK[m]||m):badge(b,MARK[m]||m)])));
export const TITLE='Messages';
// third value: the section the group belongs to
export const GROUPS=SETS.map(([n,section,,marks])=>[n,marks.split(' ').map(m=>n+'-'+m),section]);
