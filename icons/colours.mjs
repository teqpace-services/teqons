// Colours for the Sticker and Duo outline styles. Every icon gets a short code of four letters:
//   body, accent (outer parts), details (drawn on the body), tint (the soft shape behind Duo outline)
// The letters are the palette in packages/core/src/render.js. An icon takes the first rule its name matches,
// then its ending (-add, -remove, -search…) colours the corner badge or slash as a fifth letter, or the accent when
// the accent is the mark itself. Name an icon in EXACT to set it by hand.
//   r red   o orange   y yellow   g green   t teal   b blue   v violet   p pink   w brown
//   c cream   k sky   s silver   h white   d slate   n the outline colour
const TINT = { r: 'p', o: 'o', y: 'y', g: 'g', t: 'k', b: 'k', v: 'v', p: 'p', w: 'o', c: 'y', k: 'k', s: 'k', h: 'k', d: 'v' };
const LIGHT = 'yckhs';

// name ending → accent. Only used when the ending is a badge on another icon.
const ENDINGS = [
  [/-(add|plus|tick|check|saved|receive|in|online)$/, 'g'], [/-(remove|minus|x|off|slash|alert|missed|end|broken|unread|notification)$/, 'r'],
  [/-(search|edit|time|settings|filter|scan|send|export|import|download|upload|move|out|copy|switch|sync|up|down)$/, 'b'],
  [/-(heart|favorite)$/, 'p'], [/-(cloud|shared)$/, 'b'], [/-(star|lock|location|tag|user)$/, 'y'],
];
const FLIP = { g: 'y', r: 'y', b: 'o', p: 'y', y: 'r', o: 'y', t: 'y', s: 'r', k: 'b', h: 'r', c: 'r', v: 'y', w: 'y', d: 'y' };

// section → [body, accent] when no rule matches
const SECTIONS = {
  Media: 'vy', Text: 'bo', Arrows: 'to', Weather: 'kb', Files: 'hb', Users: 'to', Transport: 'ry', Security: 'gy', Location: 'ry', Education: 'bo',
  Delivery: 'wy', Design: 'po', Layout: 'kb', Shopping: 'oy', Money: 'gy', Content: 'co', Programming: 'dg', Notifications: 'yr', Settings: 'so',
  Archive: 'ry', Time: 'hr', Devices: 'ko', Call: 'gy', Business: 'bo', Buildings: 'cr', Astrology: 'vy', Search: 'ko', Essentials: 'yr', Feedback: 'yr', Messages: 'bo',
};

// [pattern, 'body accent'(+ details)] – the first match wins
const RULES = [
  // files and content
  [/^folder/, 'yt'], [/^file-(image|video)$/, 'hv'], [/^file-audio$/, 'hp'], [/^file-(spreadsheet|chart)$/, 'hg'], [/^file-presentation$/, 'ho'], [/^file-heart$/, 'hp'],
  [/^(pdf)$/, 'hr'], [/^zip$/, 'yd'], [/^(file|doc|document|copy|note-?|notepad)/, 'hb'], [/^clipboard/, 'ws'], [/^sticky-note$/, 'yo'], [/^(task|checklist)/, 'hg'], [/^signature$/, 'bo'],
  // messages and calls
  [/^mail/, 'co'], [/^inbox/, 'kb'], [/^(chat|message)/, 'ty'], [/^(reply|forward-message|send-message|send)/, 'bo'], [/^voice-message/, 'go'], [/^call-(end|slash|missed|remove)/, 'rs'], [/^(call|phone)/, 'gy'], [/^dialpad/, 'dy'],
  [/^(bell-concierge)/, 'yd'], [/^bell/, 'yr'], [/^megaphone/, 'ry'], [/^notification/, 'hr'],
  // money
  [/^money-bag/, 'wy'], [/^wallet|^crypto-wallet/, 'wg'], [/^card|^security-card/, 'bo'], [/^(coin|token|rewards|crypto|nft|mining)/, 'yo'], [/^(bank|government)/, 'cb'], [/^(savings)/, 'py'], [/^(invoice|receipt|loan)/, 'hg'], [/^(atm|pos|checkout|till)/, 'dg'], [/^tip-jar/, 'ky'], [/^blockchain/, 'vy'], [/^contactless/, 'bo'],
  // shopping and delivery
  [/^(bag|shopping-bag)/, 'ty'], [/^cart/, 'os'], [/^basket/, 'wg'], [/^store/, 'cr'], [/^gift/, 'py'], [/^(tag|sale-tag|percent)/, 'ro'], [/^(ticket|coupon)/, 'yr'], [/^discount/, 'ry'], [/^barcode/, 'hr'],
  [/^(delivery|forklift|trolley)/, 'ys'], [/^drone/, 'sr'], [/^(cargo-ship|container)/, 'bo'], [/^(warehouse|parcel-locker)/, 'kr'], [/^(box|package|orders|pallet|shelves|parcel)/, 'wy'],
  // people
  [/^handshake/, 'wc'], [/^(person|user|people|team|account|profile|partner|contact|meeting)/, 'tw'],
  // media
  [/^(camera|cam-)/, 'ty'], [/^video|^videos/, 'rd'], [/^(photo|image|images|landscape|slideshow|picture)/, 'ky'], [/^(mic|podcast)/, 'rs'], [/^(volume|speaker)/, 'oy'], [/^music|^playlist/, 'py'], [/^(headphones|earbuds)/, 'vo'], [/^(film|clapper)/, 'dy'], [/^(vinyl)/, 'dr'], [/^cassette/, 'ok'], [/^radio$/, 'ry'], [/^radio-on/, 'bh'], [/^radio-off/, 'so'], [/^(live|record|broadcast|signal)/, 'ry'], [/^(play|pause|stop$|stop-|rewind|fast|skip|back-|forward-\d|repeat-one|shuffle)/, 'vy'], [/^(brightness|uv)/, 'yo'],
  // weather and nature
  [/^sun/, 'yo'], [/^moon/, 'vy'], [/^cloud-(sun|lightning|moon)/, 'ky'], [/^cloud-off/, 'kr'], [/^(cloud|fog|wind|snowflake|humidity|drop|waves|hurricane|tornado)/, 'kb'], [/^(lightning|flash|bolt)/, 'yo'], [/^umbrella/, 'rs'], [/^thermometer-cold/, 'hb'], [/^thermometer/, 'hr'], [/^rainbow/, 'ry'], [/^weather-alert/, 'yr'], [/^(tree|leaf)/, 'gw'], [/^flower/, 'pg'], [/^fire$/, 'oy'], [/^paw/, 'wo'], [/^recycle/, 'go'],
  // transport
  [/^(bus|train|tram)/, 'ok'], [/^truck/, 'gs'], [/^taxi/, 'yd'], [/^(airplane|helicopter)/, 'ko'], [/^(ship|boat|anchor)/, 'bo'], [/^(bike|scooter|motorbike)/, 'ts'], [/^gas/, 'ry'], [/^ev-/, 'gy'], [/^parking/, 'by'], [/^road$/, 'dy'], [/^traffic/, 'dr'], [/^(steering|engine)/, 'sr'], [/^car-key/, 'dy'], [/^car(-|$)/, 'rs'], [/^rocket/, 'hr'],
  // security
  [/^(shield|safe|verified|two-factor)/, 'gy'], [/^(lock|unlock)/, 'ys'], [/^key(-|$)/, 'yo'], [/^password/, 'hb'], [/^(eye)/, 'ht'], [/^(fingerprint|face-id|scan|qr)/, 'tv'], [/^(alarm|firewall)/, 'ry'], [/^security-camera/, 'sr'], [/^radar/, 'gy'], [/^id-card/, 'ho'],
  // places
  [/^(location|pin|locate|flag|navigation|gps|radar-pin|map-pin)/, 'ry'], [/^(map|treasure)/, 'cg'], [/^(globe|earth|planet)/, 'tg'], [/^(compass)/, 'hr'], [/^(direction|signpost|street-sign|distance|routing|route)/, 'by'],
  [/^(home|house|building|apartment|castle|discover)/, 'cr'], [/^(office|hotel|skyscraper)/, 'ky'], [/^hospital/, 'hr'], [/^(church|mosque)/, 'cg'], [/^factory/, 'os'], [/^tent/, 'oy'], [/^lighthouse/, 'hr'],
  // learning
  [/^books?(-|$)/, 'vy'], [/^(notebook)/, 'or'], [/^graduation/, 'dy'], [/^teacher|^blackboard/, 'gy'], [/^school$/, 'cr'], [/^backpack/, 'oy'], [/^(flask)/, 'go'], [/^microscope/, 'so'], [/^(brain|puzzle)/, 'py'], [/^bulb/, 'ys'], [/^(certificate|exam)/, 'cr'], [/^calc/, 'dg'],
  // tools and design
  [/^(hammer|screwdriver|saw|stamp|ruler|level|tape|pencil|edit|marker|highlighter)/, 'yr'], [/^wrench/, 'sr'], [/^(toolbox|drill)/, 'ry'], [/^(paint|brush|spray)/, 'ow'], [/^palette/, 'wp'], [/^scissors/, 'sr'], [/^eraser/, 'pb'], [/^magic/, 'vy'], [/^layer/, 'vo'], [/^sticker/, 'yo'],
  // business and time
  [/^briefcase/, 'wy'], [/^(chart|trend|growth|kpi)/, 'bo'], [/^presentation/, 'hb'], [/^target/, 'ry'], [/^(scales|gavel)/, 'wy'], [/^strategy/, 'vy'], [/^(calendar|cal-)/, 'hr'], [/^hourglass/, 'yw'], [/^(clock|timer|stopwatch|alarm-clock|history|time)/, 'hr'], [/^watch/, 'do'],
  // devices
  [/^(phone|mobile|tablet|gamepad|keyboard|watch-smart|vr)/, 'dy'], [/^(laptop|monitor|devices|tv|screen)/, 'kd'], [/^(cpu|memory|server|data)/, 'gy'], [/^print/, 'sb'], [/^(hard-drive|sd-card|usb|router|projector)/, 'sb'], [/^battery-(empty)/, 'sr'], [/^battery-half/, 'ys'], [/^battery/, 'gs'], [/^(lamp|torch)/, 'yd'], [/^(plug|power)/, 'go'], [/^(wifi|bluetooth|nfc)/, 'bo'],
  // signs and feelings
  [/^(check|one)/, 'gy'], [/^(x-|close|delete|error|block|minus|bang|trash$|trash-)/, 'rs'], [/^(plus)/, 'gy'], [/^(info|help)/, 'by'], [/^warn/, 'yr'], [/^like/, 'yb'], [/^(heart|diamond$)/, 'ry'], [/^dislike/, 'sr'], [/^hand/, 'wr'], [/^table-r/, 'wd'], [/^keyboard/, 'sd'], [/^caret/, 'to'], [/^(star|stars|crown|trophy|medal|badge|rating|ranking|sparkle|emoji)/, 'yr'], [/^(support|message-question|feedback)/, 'ty'],
  [/^(bookmark|save)/, 'ry'], [/^archive/, 'wy'], [/^(bug)/, 'rd'], [/^(terminal|code|command)/, 'dg'], [/^(git|hierarchy|api|webhook)/, 'go'], [/^(toggle-on)/, 'gh'], [/^toggle-off/, 'sh'], [/^(crystal|telescope|galaxy|constellation|zodiac)/, 'vy'], [/^search/, 'ko'],
];

const EXACT = {
  wallet: 'wgng', bag: 'tyhk', cart: 'osho', gift: 'pyyp', store: 'crny', heart: 'rhhp', truck: 'gshg', phone: 'gyhg', lock: 'ysny', cake: 'pyhp', cup: 'rsho', rocket: 'hrtk', book: 'vyhv', naira: 'gyhg',
  trash: 'srnk', cube: 'boyk', ghost: 'hknv', diamond: 'kbbk', glasses: 'dyyv', dumbbell: 'srnk', drink: 'kopk', kitchen: 'sonk', hand: 'wrho', broom: 'ywny', lifebuoy: 'rhhp', infinity: 'vyhv', home: 'crno',
  fire: 'oyyo', drop: 'bkhk', calc: 'dghv', atom: 'vyyv', 'seat-belt': 'rwhp', teacher: 'gwhg', 'folder-lock': 'ytnys',
};

// icons whose accent is part of the object, not the mark, so the ending must not colour it
const OWN = /^(cart|clipboard|archive|delivery|trash|inbox-empty|mic|location|cloud-(sun|moon)|search|money-(add|remove|tick))/;

// own: body and accent letters (and details, if not the usual white or dark) set next to the drawing (COLOURS in its file)
export function colourOf(name, section, badge, own) {
  if (EXACT[name]) return EXACT[name];
  const rule = own ? [0, own] : RULES.find(([re]) => re.test(name));
  let [body, accent] = (rule ? rule[1] : SECTIONS[section] || 'to');
  let mark = ENDINGS.find(([re]) => re.test(name))?.[1];
  if (!badge && !own && rule && mark && !OWN.test(name)) accent = mark;
  if (accent === body) accent = FLIP[body];
  mark = badge ? (mark && mark !== body ? mark : FLIP[body]) : '';
  return body + accent + (own?.[2] || (LIGHT.includes(body) ? 'n' : 'h')) + TINT[body] + mark;
}
