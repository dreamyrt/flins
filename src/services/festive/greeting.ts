// 🎄 Тост-привітання для пасхалки (12 кліків по сніжинці).
// Чистий DOM без React: не створює вузла в дереві застосунку.
import type { Lang } from '../i18n';

export function showHolidayGreeting(lang: Lang, nickname: string) {
  const old = document.getElementById('fest-greeting-toast');
  if (old) old.remove();

  const el = document.createElement('div');
  el.id = 'fest-greeting-toast';
  el.className = 'fest-greeting fixed z-[10001] pointer-events-none select-none';
  el.style.cssText =
    'top:56px;left:0;right:0;margin:0 auto;width:max-content;' +
    'background:rgb(var(--c-card));border:1px solid rgb(var(--c-border));' +
    'box-shadow:0 10px 30px rgba(0,0,0,0.18);border-radius:16px;padding:10px 22px;' +
    "font-family:'Lora',serif;font-size:15px;color:rgb(var(--c-text));white-space:nowrap;";
  el.textContent =
    lang === 'uk' ? `Зі святом, ${nickname}! ❄` : `Season's greetings, ${nickname}! ❄`;

  document.body.appendChild(el);
  window.setTimeout(() => {
    el.classList.add('out');
    window.setTimeout(() => el.remove(), 450);
  }, 3000);
}
