/* Три листка прошлых гостей бани: подсказки к секретной концовке */
(function () {
  const NOTES = {
    outside: { x: .87, y: .58, hidden: false, text: 'Гость! Маг не ходит к тем, у кого ветер в карманах. Научись беречь то, что Илья ждёт весь месяц.\n\nА дальше спроси у картины: она кое-что прячет.\n\n— Прошлый постоялец' },
    picture: { x: .675, y: .27, hidden: true, text: 'Соблазнов много, а тысяч должно уцелеть три. Можно больше, меньше нельзя: не услышит.\n\nОстальное знает лоб того, кто спит крепче всех.\n\n— Жилец, проевший всё на доставке' },
    forehead: { text: 'Полминуты держи оборону за стипуху Ильи. Три тысячи и выше в ПОСЛЕДНИЙ раз: прошлые подвиги не в счёт.\n\nИ все три следа не проворонь.\n\n— Тот, кто дозвался' }
  };
  const BY_BG = { bg_arrival: 'outside', bg_exterior_night: 'outside', bg_room_cold: 'picture', bg_room_warm: 'picture' };
  const stage = document.getElementById('stage');
  const layers = [document.getElementById('bg-a'), document.getElementById('bg-b')];

  const style = document.createElement('style');
  style.textContent = '.note-spot{position:absolute;z-index:5;width:56px;height:56px;transform:translate(-50%,-50%);border:0;padding:0;background:none;cursor:pointer}' +
    '.note-spot.seen::after{content:"";position:absolute;left:15px;top:11px;width:24px;height:32px;border:2px solid #4a2c18;transform:rotate(-7deg);box-shadow:0 0 12px #ffd98a;background:repeating-linear-gradient(#f3e2b8 0 5px,#8a6a45 5px 6px)}' +
    '.note-leaf{position:absolute;left:47%;top:12.5%;transform:translate(-50%,-50%) rotate(-6deg);width:20%;height:6%;min-width:22px;min-height:26px;padding:0;pointer-events:auto;cursor:pointer;border:2px solid #4a2c18;box-shadow:0 0 10px #ffd98a;background:repeating-linear-gradient(#f3e2b8 0 5px,#8a6a45 5px 6px)}' +
    '.note-leaf::before{content:"";position:absolute;inset:-10px}' +
    '.note-view{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(8,5,8,.75)}' +
    '.note-paper{max-width:min(420px,86%);max-height:86%;overflow:auto;white-space:pre-line;padding:24px;background:#f3e2b8;color:#3a2112;border:4px solid #4a2c18;font-size:16px;line-height:1.5}';
  document.head.appendChild(style);

  const spot = document.createElement('button');
  spot.type = 'button';
  spot.setAttribute('aria-label', 'Листок');
  let current = null, view = null;
  const closed = new Set(); // прочитанные листки

  function place() {
    const layer = layers.find(function (l) { return l.classList.contains('on'); });
    const m = layer && layer.style.backgroundImage.match(/(bg_\w+)\.png/);
    const key = m && BY_BG[m[1]];
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!key || !W || closed.has(key)) { spot.remove(); current = null; return; }
    const n = NOTES[key];
    const scale = Math.max(W / 1440, H / 810), w = 1440 * scale, h = 810 * scale;
    // на узком экране сдвигаем фон, чтобы тайник не остался за краем
    let left = (W - w) / 2;
    const px = left + n.x * w;
    if (px < 40 || px > W - 40) left = Math.min(0, Math.max(W - w, W * .75 - n.x * w));
    const pos = left + 'px';
    if (layer.style.backgroundPositionX !== pos) layer.style.backgroundPositionX = pos;
    if (current !== key) { current = key; spot.className = 'note-spot' + (n.hidden ? '' : ' seen'); }
    spot.style.left = (left + n.x * w) + 'px';
    spot.style.top = ((H - h) / 2 + n.y * h) + 'px';
    if (!spot.isConnected) stage.insertBefore(spot, document.getElementById('choices-veil'));
  }

  let reading = null;
  // кто рядом, тот и комментирует
  const REACTIONS = {
    dima: 'Илюх, у тебя на лбу объявление.',
    fedorov: 'Бл, а съедобного там ничего не приклеено?',
    apanasenko: 'Я хуею. Человеку на лоб почту доставляют.',
    iskhak: 'Не буди. Почтовый ящик должен стоять спокойно.',
    platonov: 'Печати нет. Но лоб, в принципе, заверяет.'
  };
  function reactions() {
    const lines = Array.from(document.querySelectorAll('.char.present'))
      .map(function (c) { return [c.dataset.id, REACTIONS[c.dataset.id]]; })
      .filter(function (l) { return l[1]; }).slice(0, 3);
    lines.push(['ilya', lines.length ? 'Какой листок? Я всё время тут спал.' : 'А? Кто мне это приклеил?']);
    return lines;
  }
  function close() {
    if (!view) return;
    view.remove(); view = null; closed.add(reading); place(); stick();
    if (reading === 'forehead') window.Aside(reactions());
  }
  function open(key) {
    reading = key;
    view = document.createElement('div');
    view.className = 'note-view';
    const paper = document.createElement('div');
    paper.className = 'note-paper';
    paper.textContent = NOTES[key].text;
    view.appendChild(paper);
    view.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    document.getElementById('game-screen').appendChild(view);
  }

  // третий листок: на лбу у Ильи, двигается вместе с ним
  const leaf = document.createElement('button');
  leaf.type = 'button';
  leaf.className = 'note-leaf';
  leaf.setAttribute('aria-label', 'Листок на лбу Ильи');
  leaf.addEventListener('click', function (ev) { ev.stopPropagation(); open('forehead'); });
  function stick() {
    const ilya = document.querySelector('.char[data-id="ilya"]');
    const ch9 = /Глава 9(?!\d)/.test(document.getElementById('hud-chapter').textContent);
    if (!ilya || !ch9 || closed.has('forehead')) { leaf.remove(); return; }
    if (leaf.parentNode !== ilya) ilya.appendChild(leaf);
  }
  new MutationObserver(stick).observe(document.getElementById('chars-layer'), { childList: true });
  new MutationObserver(stick).observe(document.getElementById('hud-chapter'), { childList: true, characterData: true, subtree: true });
  document.getElementById('btn-start').addEventListener('click', function () { closed.clear(); });

  spot.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (!spot.classList.contains('seen')) { spot.classList.add('seen'); return; }
    open(current);
  });

  // пока листок открыт, клавиши не листают сюжет
  window.addEventListener('keydown', function (ev) {
    if (!view) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    close();
  }, true);

  const watch = new MutationObserver(place);
  layers.forEach(function (l) { watch.observe(l, { attributes: true, attributeFilter: ['class', 'style'] }); });
  new ResizeObserver(place).observe(stage);
  place();
  stick();
})();
