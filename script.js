'use strict';

const buttons = [...document.querySelectorAll('[data-view]')];
const caption = document.querySelector('#preview-caption');
const langButton = document.querySelector('#language');
const release = document.querySelector('#island-version');
const content = document.querySelector('#live-content');
let language = 'en', activeView = 0, releaseTag = '';
let track = 0, playing = false, elapsed = 0, monthOffset = 0;
const switches = [false, true, false];
const tracks = ['Night drive', 'After hours', 'Quiet signal'];
const names = [['Media','Медиа'], ['System','Система'], ['Weather','Погода'], ['Calendar','Календарь'], ['Gaming','Игры']];
const tr = (en, ru) => language === 'ru' ? ru : en;
try { if (localStorage.getItem('portfolio-language') === 'ru') language = 'ru'; } catch {}
const btn = (action, text, label, extra = '') => `<button type="button" data-action="${action}" aria-label="${label}" ${extra}>${text}</button>`;
function renderLive() {
  const shell = document.querySelector('#live-shell');
  shell.dataset.mode = buttons[activeView].dataset.view;
  document.querySelector('#live-title').textContent = names[activeView][language === 'ru' ? 1 : 0];
  caption.textContent = tr('Interactive recreation · sample data, not live telemetry', 'Интерактивная реконструкция · демонстрационные данные');
  const metric = (name, value, icon, tone, dynamic = false) => `<div class="metric" style="--tone:${tone}"><span class="metric-icon" aria-hidden="true">${icon}</span><div class="metric-body"><small>${name}</small><strong ${dynamic?`data-metric="${name}"`:''}>${value}</strong><div class="meter"><i style="width:${parseInt(value)||35}%"></i></div></div></div>`;
  if (activeView === 0) {
    content.innerHTML = `<div class="media-row"><div class="album-art art-${track}" aria-hidden="true"><i></i></div><div><strong>${tracks[track]}</strong><small>${tr('Demo playlist','Демо-плейлист')}</small></div><div class="wave ${playing?'playing':''}" aria-hidden="true">${[12,22,15,28,18,11].map((n,i)=>`<i style="height:${n}px;animation-delay:${i*.12}s"></i>`).join('')}</div></div><div class="progress-line"><small id="elapsed">${formatTime(elapsed)}</small><input aria-label="${tr('Playback position','Позиция воспроизведения')}" type="range" min="0" max="180" value="${elapsed}" id="seek"><small id="remaining">-${formatTime(180-elapsed)}</small></div><div class="live-actions">${btn('previous','❮▏',tr('Previous track','Предыдущий трек'))}${btn('play',playing?'Ⅱ':'▶',playing?tr('Pause','Пауза'):tr('Play','Воспроизвести'))}${btn('next','▏❯',tr('Next track','Следующий трек'))}</div>`;
  } else if (activeView === 1) {
    content.innerHTML = `<strong class="monitor-heading">${tr('Hardware Monitor','Мониторинг системы')}</strong><div class="metrics">${metric('CPU','18%','▣','#e8a065',true)}${metric('NET UP','1.2 Mbps','↑','#82b0c1')}${metric('RAM','42%','▥','#dab66c',true)}${metric('NET DOWN','8.6 Mbps','↓','#82b0c1')}${metric('GPU','34%','▤','#d98077',true)}${metric('DISK','57%','▱','#e8a065',true)}</div>`;
  } else if (activeView === 2) {
    content.innerHTML = `<div class="weather-layout"><div class="weather-now"><small>${tr('Warsaw · demo','Варшава · демо')}</small><div class="weather-temp"><svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true"><g fill="none" stroke="#e8b56e" stroke-width="2.5"><circle cx="19" cy="15" r="8" fill="#e8b56e"/><path d="M19 1v5M5 15h5M9 5l4 4M29 5l-4 4"/></g><path fill="#aabdc8" d="M18 42a10 10 0 0 1-1-20 15 15 0 0 1 28-2 11 11 0 1 1 5 22z"/></svg><strong>8°</strong></div><strong class="condition">${tr('Partly cloudy','Переменная облачность')}</strong></div><div class="weather-stats">${[[tr('Wind','Ветер'),'11 km/h ↗','≋'],[tr('Feels like','Ощущается'),'6°','♨'],[tr('Humidity','Влажность'),'72%','◈']].map(([label,v,ic])=>`<div><span aria-hidden="true">${ic}</span><section><small>${label}</small><strong>${v}</strong></section></div>`).join('')}</div></div>`;
  } else if (activeView === 3) {
    const now = new Date(), d = new Date(now.getFullYear(),now.getMonth()+monthOffset,1);
    const start = d.getDay(), count = new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    const days = tr('S M T W T F S','Вс Пн Вт Ср Чт Пт Сб').split(' ');
    content.innerHTML = `<div class="calendar-layout"><div class="date-tile"><strong>${d.toLocaleDateString(language,{month:'long'})}</strong><small>${d.getFullYear()}</small><b>${monthOffset===0?now.getDate():1}</b><small>${(monthOffset===0?now:d).toLocaleDateString(language,{weekday:'long'})}</small></div><div class="calendar-side"><div class="calendar-head">${btn('month-prev','‹',tr('Previous month','Предыдущий месяц'))}${btn('month-next','›',tr('Next month','Следующий месяц'))}</div><div class="calendar-grid">${days.map(day=>`<small>${day}</small>`).join('')}${'<span></span>'.repeat(start)}${Array.from({length:count},(_,i)=>`<span class="${monthOffset===0&&i+1===now.getDate()?'today':''}">${i+1}</span>`).join('')}</div></div></div>`;
  } else {
    content.innerHTML = `<div class="gaming-strip">${metric('UI FPS',switches[1]?'61':'—','◴','#e8a065')}${metric('CPU','6%','▣','#e8a065')}${metric('RAM','37%','▥','#e8a065')}${metric('GPU','15%','▤','#e8a065')}${metric('DISK','56%','▱','#e8a065')}</div>`;
  }
  document.querySelectorAll('.island-pages button').forEach((el,i)=>el.setAttribute('aria-current',i===activeView?'true':'false'));
}
function formatTime(seconds) { return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`; }
function selectView(index) {
  activeView = (index+names.length)%names.length;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===activeView)));
  document.querySelector('#preview-index').textContent = `${activeView+1} / ${names.length}`;
  renderLive();
}
function setLanguage(value) {
  language = value;
  document.documentElement.lang = value;
  document.querySelectorAll('[data-en][data-ru]').forEach(el=>el.textContent=el.dataset[value]);
  langButton.textContent = value==='en'?'RU':'EN';
  langButton.setAttribute('aria-label',tr('Switch to Russian','Переключить на английский'));
  if(releaseTag) release.textContent=`${releaseTag} ↗`;
  try { localStorage.setItem('portfolio-language',value); } catch {}
  renderLive();
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>selectView(i)));
langButton.addEventListener('click',()=>setLanguage(language==='en'?'ru':'en'));
document.querySelector('#prev').addEventListener('click',()=>selectView(activeView-1));
document.querySelector('#next').addEventListener('click',()=>selectView(activeView+1));
document.querySelector('#showcase').addEventListener('keydown',event=>{
  if(event.target.closest('#live-content')) return;
  if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();selectView(activeView+(event.key==='ArrowLeft'?-1:1));if(buttons.includes(event.target))buttons[activeView].focus();}
});
content.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]'); if(!button)return;
  const action=button.dataset.action;
  if(action==='play')playing=!playing;
  if(action==='previous'||action==='next'){track=(track+(action==='next'?1:2))%3;elapsed=0;}
  if(action==='month-prev')monthOffset--;
  if(action==='month-next')monthOffset++;
  if(action.startsWith('switch-')){const i=Number(action.slice(7));switches[i]=!switches[i];}
  renderLive();content.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
});
content.addEventListener('input',event=>{if(event.target.id==='seek'){elapsed=Number(event.target.value);document.querySelector('#elapsed').textContent=formatTime(elapsed);document.querySelector('#remaining').textContent='-'+formatTime(180-elapsed);}});
function tick(){
  document.querySelector('#live-clock').textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  if(playing){elapsed++;if(elapsed>=180){elapsed=0;track=(track+1)%3;if(activeView===0)renderLive();}}
  if(activeView===0){document.querySelector('#seek').value=elapsed;document.querySelector('#elapsed').textContent=formatTime(elapsed);document.querySelector('#remaining').textContent='-'+formatTime(180-elapsed);}
  if(activeView===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){content.querySelectorAll('[data-metric]').forEach(el=>{const n=Math.max(5,Math.min(95,parseInt(el.textContent)+Math.floor(Math.random()*9)-4));el.textContent=`${n}%`;el.nextElementSibling.firstElementChild.style.width=`${n}%`;});}
}
document.querySelectorAll('.island-pages button').forEach((el,i)=>el.addEventListener('click',()=>selectView(i)));
setLanguage(language);selectView(0);tick();setInterval(tick,1000);
const toggle = document.querySelector('#demo-toggle');
const panel = document.querySelector('#demo-panel');
toggle.addEventListener('click', () => {
  panel.hidden = !panel.hidden;
  toggle.setAttribute('aria-expanded', String(!panel.hidden));
  toggle.textContent = panel.hidden ? '+' : '−';
});
const demo = document.querySelector('#demo-content');
let demoMode = 'clock';
function renderDemo() {
  demo.textContent = demoMode === 'clock' ? new Date().toLocaleTimeString(language === 'ru' ? 'ru-RU' : 'en-GB', {hour:'2-digit', minute:'2-digit'}) : demoMode === 'system' ? 'CPU  18%  /  RAM  42%' : 'Gaming  /  UI 60 FPS';
}
for (const button of panel.querySelectorAll('button')) button.addEventListener('click', () => { demoMode = button.dataset.demo; renderDemo(); });
renderDemo();
setInterval(renderDemo, 15000);
document.querySelector('#year').textContent = new Date().getFullYear();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  document.body.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
const light = document.querySelector('.cursor-light');
let frame = 0, x = 0, y = 0;
if (matchMedia('(pointer: fine)').matches && !reduced.matches) {
  window.addEventListener('pointermove', event => {
    x = event.clientX; y = event.clientY;
    light.style.opacity = '1';
    if (!frame) frame = requestAnimationFrame(() => {
      light.style.transform = `translate(${x - 220}px, ${y - 220}px)`;
      frame = 0;
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { light.style.opacity = '0'; });
  window.addEventListener('blur', () => { light.style.opacity = '0'; });
}

if (['http:', 'https:'].includes(location.protocol)) {
  fetch('https://api.github.com/repos/MisterSane4ek/Dynamic-Island-Personal/releases?per_page=10', {
    headers: { Accept: 'application/vnd.github+json' }
  }).then(response => {
    if (!response.ok) throw new Error('GitHub unavailable');
    return response.json();
  }).then(items => {
    const item = Array.isArray(items) && items.find(entry => !entry.draft && typeof entry.tag_name === 'string');
    if (item) {
      releaseTag = item.tag_name;
      release.textContent = `${releaseTag} ↗`;

      const base = 'https://github.com/MisterSane4ek/Dynamic-Island-Personal/releases/tag/';
      const destination = base + encodeURIComponent(item.tag_name);
      release.href = destination;
      document.querySelector('#download').href = destination;
    }
  }).catch(() => {});
}
