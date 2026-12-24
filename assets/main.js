(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('cinema'), video = $('film');
  const cards = Array.from(document.querySelectorAll('#projects article'));
  const menu = Array.from(dialog.querySelectorAll('[data-film]'));
  const status = $('status');
  let index = -1, transaction = 0;

  function play(i) {
    if (!cards[i]) return;
    const current = ++transaction;
    index = i;
    if (!dialog.open) dialog.showModal();
    const item = cards[i];
    $('now').textContent = item.querySelector('h3').textContent;
    $('count').textContent = '0' + (i + 1) + ' / 04';
    $('try').href = item.querySelector('.enter').href;
    $('mp4').href = 'films/' + item.id + '.mp4';
    menu.forEach((el, n) => el.setAttribute('aria-current', String(n === index)));
    status.textContent = i === 3 ? '无声短片 · 最后一集' : '无声短片 · 按顺序连播';
    video.poster = item.querySelector('img').src;
    video.src = $('mp4').href;
    video.play().catch(error => {
      if (current !== transaction || !dialog.open) return;
      status.textContent = error.name === 'NotAllowedError'
        ? '轻触视频播放' : '视频暂时无法播放，可打开 MP4 或进入交互页观看动画。';
    });
  }
  video.addEventListener('ended', () => {
    if (!dialog.open) return;
    if (index < cards.length - 1) play(index + 1);
    else status.textContent = '播放完毕 · 选择短片可重播';
  });
  document.querySelectorAll('[data-film]').forEach(el =>
    el.addEventListener('click', () => play(Number(el.dataset.film))));
  $('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', ev => {
    if (ev.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    transaction++;
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (query.has('film') && location.protocol !== 'file:') {
      query.delete('film');
      history.replaceState(null, '', location.pathname + (query.size ? '?' + query : '') + location.hash);
    }
    document.dispatchEvent(new Event('lab-resume'));
  });
  function openCase() {
    const el = $(location.hash.slice(1));
    if (el?.matches('details')) {
      el.open = true;
      el.scrollIntoView({ block: 'start' });
    }
  }
  addEventListener('hashchange', openCase);
  document.querySelectorAll('a[href^="#case-"]').forEach(link =>
    link.addEventListener('click', () => { $(link.hash.slice(1)).open = true; }));
  openCase();
  const query = new URLSearchParams(location.search);
  if (/^[1-4]$/.test(query.get('film'))) play(Number(query.get('film')) - 1);
})();
