// The Docs page: pick what you are making, follow the steps, copy the code. The words are in docs-text.js.
import { colour } from './examples.js';
import { DOCS, ON_NPM } from './docs-text.js';
import { renderTeqon } from '../packages/core/src/render.js';

const PLACES = ['flutter', 'web', 'react', 'design'];
const icon = (name, o) => renderTeqon(window.TEQONS[name], o);
const text = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const block = (code) => `<div class="snip${code.includes('\n') ? ' tall' : ''}"><pre tabindex="0"><code>${colour(code)}</code></pre><button class="copy" aria-label="Copy this code">Copy</button></div>`;
let place = 'flutter', style = 'gel';

function page() {
  const d = DOCS[place], coded = !!d.settings;
  const step = (s, i) => `<li class="step${s.code ? '' : ' wide'}"><div><b class="no">${i + 1}</b><h3>${s.title}</h3><p>${text(s.text)}</p>${s.go ? `<a class="cta" href="${s.go[1]}">${s.go[0]}</a>` : ''}</div>
    <div>${s.code ? block(s.code) : ''}${s.show ? `<div class="result">${s.code ? '<small>You get</small>' : ''}${s.show.map(([n, o]) => icon(n, o)).join('')}</div>` : ''}${s.rows ? `<dl>${s.rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}</div></li>`;
  return `<p class="lead">${text(d.lead)}</p>
  ${!ON_NPM && (place === 'web' || place === 'react') ? '<p class="wait"><b>Almost ready.</b> This package is not on npm yet, so step 1 will not work today. Until then, download the icons you need from the <a href="#icons">Icons page</a>.</p>' : ''}
  <ol class="steps">${d.steps.map(step).join('')}</ol>
  <section><h2>Choose a look</h2><p>Every icon comes in these ten styles. Tap one to see ${coded ? 'the code for it' : 'where to find it'}.</p>
    <div class="looks">${DOCS.styles.map(([id, name, use]) => `<button data-style="${id}" aria-pressed="${id === style}">${icon('wallet', { style: id, size: 52 })}<b>${name}</b><small>${use}</small></button>`).join('')}</div>
    <div id="look-code">${coded ? block(d.look(style)) : `<p class="tip">${d.look(style)}</p>`}</div></section>
  ${coded ? `<section><h2>Make it yours</h2><p>Add only the settings you want to change.</p>
    <div class="two"><table><thead><tr><th>To change</th><th>Write</th><th class="note">Good to know</th></tr></thead><tbody>${d.settings.map(([a, b, c]) => `<tr><td>${a}</td><td><code>${text(b)}</code></td><td class="note">${c}</td></tr>`).join('')}</tbody></table>
    <div>${block(d.all)}<div class="result"><small>You get</small>${icon(...d.allShow)}</div></div></div></section>
  <section><h2>Find the icon you want</h2><div class="two"><div><p>${d.find.text}</p><a class="cta" href="#icons">Open the Icons page</a></div>${block(d.find.code)}</div></section>
  <section><h2>Copy and use</h2><div class="recipes">${d.recipes.map((r) => `<div${r.soon ? ' class="soon-one"' : ''}><h3>${r.title}</h3>${block(r.code)}</div>`).join('')}</div>
    <p>Want to see bigger ones working? <a href="#examples">Open the live examples</a>.</p></section>` : ''}
  <section class="help"><h2>${coded ? 'If something looks wrong' : 'Questions people ask'}</h2>${d.help.map(([q, a]) => `<details><summary>${text(q)}</summary><p>${text(a)}</p></details>`).join('')}
    <p>Still stuck? <a href="https://github.com/teqpace-services/teqons/issues" target="_blank" rel="noopener">Ask us on GitHub</a>.${d.more ? ` Want more? See <a href="${d.more[1]}" target="_blank" rel="noopener">${d.more[0]}</a>.` : ''}</p></section>`;
}

function show(view) {
  view.querySelectorAll('.places button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.place === place));
  const box = view.querySelector('#docs-page');
  box.innerHTML = page();
  box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter');
}

/** Opens the Docs page, at one place ('web', 'flutter', …) if it is given. */
export function docsView(view, at) {
  const box = view.querySelector('.places');
  if (box.childElementCount && !(at && at !== place)) return;
  if (PLACES.includes(at)) place = at;
  box.innerHTML = PLACES.map((p) => `<button data-place="${p}">${icon(DOCS[p].icon, { style: 'gel', size: 34 })}<span>${DOCS[p].label}</span></button>`).join('');
  show(view);
  view.onclick = async (e) => {
    const to = e.target.closest('[data-place]'), look = e.target.closest('[data-style]'), copy = e.target.closest('.copy');
    if (to) { place = to.dataset.place; show(view); try { history.replaceState(null, '', `#docs-${place}`); } catch {} }
    if (look) {
      style = look.dataset.style;
      view.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', b === look));
      view.querySelector('#look-code').innerHTML = DOCS[place].settings ? block(DOCS[place].look(style)) : `<p class="tip">${DOCS[place].look(style)}</p>`;
    }
    if (copy) {
      try { await navigator.clipboard.writeText(copy.parentElement.querySelector('code').textContent); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy blocked'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 1400);
    }
  };
}
