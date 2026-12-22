// Teqons for Figma 0.1.0. Built by build.mjs from src/code.js: edit that file, not this one.
// Teqons for Figma: the main thread. It talks to the canvas; the window (ui.html) draws the icons.
// The window sends ready-made SVG text, so this file needs no icon data.
// Plain older JavaScript on purpose (no ?. or ??), so it runs in every Figma version.

var PREFS_KEY = 'teqons-prefs-v1';
var RECENT_KEY = 'teqons-recent-v1';
var MIN_W = 320, MIN_H = 420;

figma.showUI(__html__, { width: 380, height: 640, themeColors: false, title: 'Teqons' });

// Hand the saved choices back to the window.
Promise.all([figma.clientStorage.getAsync(PREFS_KEY), figma.clientStorage.getAsync(RECENT_KEY)]).then(function (r) {
  figma.ui.postMessage({ type: 'prefs', prefs: r[0] || null, recent: r[1] || [], editor: figma.editorType });
}).catch(function () {
  figma.ui.postMessage({ type: 'prefs', prefs: null, recent: [], editor: figma.editorType });
});

var last = null; // the icon added last by a click, so the next one goes beside it

function label(m) {
  return m.name + ' / ' + m.style + (m.tile ? ' tile' : '');
}

function makeNode(m) {
  var node = figma.createNodeFromSvg(m.svg);
  node.name = label(m);
  try { node.setPluginData('teqon', JSON.stringify({ name: m.name, style: m.style, tile: !!m.tile, primary: m.primary, secondary: m.secondary })); } catch (e) {}
  return node;
}

function centre() {
  var c = figma.viewport.center;
  return { x: Math.round(c.x), y: Math.round(c.y) };
}

function stillThere(node) {
  try { return node && !node.removed && node.parent === figma.currentPage; } catch (e) { return false; }
}

function insertOne(m) {
  var node = makeNode(m);
  var sel = figma.currentPage.selection;
  if (last && stillThere(last) && sel.length === 1 && sel[0] === last) {
    // Keep adding in a row while the last one is still picked.
    node.x = Math.round(last.x + last.width + Math.max(8, Math.round(last.width / 3)));
    node.y = Math.round(last.y);
    figma.currentPage.appendChild(node);
  } else {
    var c = centre();
    figma.currentPage.appendChild(node);
    node.x = Math.round(c.x - node.width / 2);
    node.y = Math.round(c.y - node.height / 2);
  }
  last = node;
  figma.currentPage.selection = [node];
  var b = figma.viewport.bounds;
  if (node.x < b.x || node.y < b.y || node.x + node.width > b.x + b.width || node.y + node.height > b.y + b.height) {
    figma.viewport.scrollAndZoomIntoView([node]);
  }
}

function wait() {
  return new Promise(function (r) { setTimeout(r, 0); });
}

// Many icons at once: a neat grid in a frame (Figma) or a section (FigJam).
function insertMany(m) {
  var items = m.items || [];
  if (!items.length) return Promise.resolve();
  var size = m.size || 24, gap = Math.max(12, Math.round(size * 0.75)), pad = Math.max(24, size);
  var cols = Math.max(1, Math.min(items.length, m.columns || 12));
  var rows = Math.ceil(items.length / cols);
  var w = pad * 2 + cols * size + (cols - 1) * gap;
  var h = pad * 2 + rows * size + (rows - 1) * gap;
  var box;
  if (figma.editorType === 'figma') {
    box = figma.createFrame();
    box.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    box.cornerRadius = 16;
    box.resize(w, h);
  } else {
    box = figma.createSection();
    box.resizeWithoutConstraints(w, h);
  }
  box.name = 'Teqons / ' + (m.title || 'icons') + ' / ' + m.style;
  var c = centre();
  box.x = Math.round(c.x - w / 2);
  box.y = Math.round(c.y - h / 2);
  figma.currentPage.appendChild(box);

  var i = 0, failed = 0;
  function chunk() {
    var end = Math.min(items.length, i + 40);
    for (; i < end; i++) {
      try {
        var it = items[i];
        var node = makeNode({ svg: it.svg, name: it.name, style: m.style, tile: m.tile, primary: m.primary, secondary: m.secondary });
        box.appendChild(node);
        node.x = pad + (i % cols) * (size + gap);
        node.y = pad + Math.floor(i / cols) * (size + gap);
      } catch (e) { failed++; }
    }
    figma.ui.postMessage({ type: 'progress', done: i, total: items.length });
    if (i < items.length) return wait().then(chunk);
    return null;
  }
  return Promise.resolve().then(chunk).then(function () {
    figma.currentPage.selection = [box];
    figma.viewport.scrollAndZoomIntoView([box]);
    figma.notify('Added ' + (items.length - failed) + ' Teqons' + (failed ? ' (' + failed + ' could not be drawn)' : ''));
  });
}

figma.ui.onmessage = function (m) {
  if (!m || !m.type) return;
  if (m.type === 'insert') {
    try { insertOne(m); }
    catch (e) { figma.notify('Could not add "' + m.name + '": ' + (e && e.message ? e.message : e), { error: true }); }
  } else if (m.type === 'insert-many') {
    figma.notify('Adding ' + (m.items ? m.items.length : 0) + ' icons…', { timeout: 1500 });
    insertMany(m).catch(function (e) {
      figma.notify('Could not add the icons: ' + (e && e.message ? e.message : e), { error: true });
    }).then(function () { figma.ui.postMessage({ type: 'progress', done: 1, total: 1, finished: true }); });
  } else if (m.type === 'save') {
    if (m.prefs) figma.clientStorage.setAsync(PREFS_KEY, m.prefs).catch(function () {});
    if (m.recent) figma.clientStorage.setAsync(RECENT_KEY, m.recent).catch(function () {});
  } else if (m.type === 'resize') {
    figma.ui.resize(Math.max(MIN_W, Math.round(m.width)), Math.max(MIN_H, Math.round(m.height)));
  } else if (m.type === 'notify') {
    figma.notify(String(m.text || ''), { timeout: 1600 });
  }
};

// Drag and drop: the window sends the SVG with the drop; Figma tells us where it landed.
figma.on('drop', function (event) {
  var meta = event.dropMetadata;
  if (!meta || !meta.teqon) return true; // not ours: let Figma handle it
  try {
    var node = makeNode(meta);
    var target = event.node;
    var inside = target && ['FRAME', 'COMPONENT', 'SECTION', 'PAGE'].indexOf(target.type) >= 0;
    var parent = inside ? target : figma.currentPage;
    var x = inside ? event.x : event.absoluteX, y = inside ? event.y : event.absoluteY;
    parent.appendChild(node);
    node.x = Math.round(x - node.width / 2);
    node.y = Math.round(y - node.height / 2);
    figma.currentPage.selection = [node];
    last = node;
  } catch (e) {
    figma.notify('Could not drop "' + meta.name + '": ' + (e && e.message ? e.message : e), { error: true });
  }
  return false;
});
