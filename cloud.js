'use strict';
// Облако: вход, синхронизация прогресса и общий семейный рейтинг. Без интернета игра работает локально.
const Cloud = (() => {
  let db = null, user = null, rows = null, error = '', state = 'off', tab = 'xp', channel = null, running = null;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem('alex-en:' + k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem('alex-en:' + k, JSON.stringify(v)); } catch { /* без хранилища */ } };
  const must = async (q) => { const { data, error: e } = await q; if (e) throw e; return data; };
  const declined = new Set();
  const LABEL = { off: '☁️ Войти', sync: '🔄', ok: '☁️✓', err: '☁️⚠️' };
  const chip = () => `<a href="#/rank" class="sync" title="Синхронизация">${LABEL[state]}</a>`;
  function mark(s) { state = s; const el = document.querySelector('.sync'); if (el) el.textContent = LABEL[s]; }
  const uuid = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

  // Объединяет прогресс двух устройств, ничего не теряя.
  function merge(a, b) {
    if (!b) return a;
    for (const [k, v] of Object.entries(b.done || {})) a.done[k] = Math.max(a.done[k] || 0, v);
    for (const [k, v] of Object.entries(b.words || {})) if (!a.words[k] || (v.t || 0) > (a.words[k].t || 0)) a.words[k] = v;
    a.awards = [...new Set([...a.awards, ...(b.awards || [])])];
    a.perfect = a.perfect || b.perfect;
    if (b.daily?.day === dayKey()) {
      const d = today(a);
      for (const k of ['xp', 'lessons', 'right']) d[k] = Math.max(d[k], b.daily[k] || 0);
      d.paid = d.paid || b.daily.paid;
    }
    return a;
  }

  async function migrate(cloudEmpty) {
    if (!cloudEmpty) return false;
    for (const u of users) {
      if (u.cloud || read('imported:' + u.id)) continue;
      const d = await Store.load(u.id);
      if (!d?.xp) continue;
      if (declined.has(u.id)) continue;
      if (!confirm(`Перенести в ваш аккаунт прогресс ученика «${u.name}» (${d.xp} XP)?`)) { declined.add(u.id); continue; }
      const ok = await must(db.rpc('en_import', { p_lessons: Object.keys(d.done), p_xp: d.xp, p_right: d.right, p_wrong: d.wrong, p_streak: d.streak, p_day: d.lastDay || null }));
      if (ok) { write('imported:' + u.id, user.id); merge(P, d); P.settings = d.settings; return true; }
    }
    return false;
  }

  async function doSync() {
    mark('sync');
    try {
      // 1. Результаты, ещё не отправленные в базу (номер не даёт засчитать дважды).
      let queue = read('queue:' + user.id, []);
      while (queue.length) {
        const q = queue[0];
        await must(db.rpc('en_submit', q));
        queue = read('queue:' + user.id, []).filter((x) => x.p_id !== q.p_id);
        write('queue:' + user.id, queue);
      }
      // 2. Личный прогресс и цифры рейтинга.
      const [saved, board] = await Promise.all([must(db.from('en_progress').select('data').eq('user_id', user.id).maybeSingle()), must(db.rpc('en_leaderboard'))]);
      if (!board.length) throw new Error('Вы ещё не приняты в семью «НАШ КРУГ».');
      let mine = board.find((r) => r.user_id === user.id);
      if (me.id !== user.id) return;
      merge(P, saved?.data);
      const moved = await migrate(!mine.xp);
      rows = moved ? await must(db.rpc('en_leaderboard')) : board;
      mine = rows.find((r) => r.user_id === user.id);
      Object.assign(P, { xp: mine.xp, streak: mine.streak, lastDay: mine.last_day || '', right: mine.right_n, wrong: mine.wrong_n });
      P.weeks[weekKey()] = mine.week_xp;
      await save();
      await must(db.from('en_progress').upsert({ user_id: user.id, data: P }, { onConflict: 'user_id' }));
      const entry = users.find((u) => u.id === user.id);
      if (mine.name && entry.name !== mine.name) { entry.name = mine.name; await Store.saveUsers(users); }
      error = ''; mark('ok');
      if (moved) toast('Прогресс перенесён в облако');
    } catch (e) {
      error = /[а-яё]/i.test(e.message) ? e.message : /en_|schema|function/i.test(e.message) ? 'База не готова: выполните supabase-english.sql.' : 'Нет связи с сервером. Результаты сохранены и отправятся позже.';
      mark('err');
    }
  }
  function sync() {
    if (!user) return Promise.resolve();
    // Запросы идут по очереди.
    running = (running || Promise.resolve()).then(doSync).then(refreshScreen);
    return running;
  }
  // Во время урока экран не перерисовываем.
  function refreshScreen() { if (['', '#/home', '#/rank', '#/me'].includes(location.hash)) route(); }

  async function enter(next) {
    user = next;
    if (channel) db.removeChannel(channel);
    channel = null; rows = null; error = '';
    if (!user) {
      mark('off');
      const local = users.find((u) => !u.cloud);
      if (local) await selectUser(local.id); else { me = null; P = null; await Store.setCurrent(null); }
      return route();
    }
    if (!users.some((u) => u.id === user.id)) {
      users.push({ id: user.id, name: user.user_metadata?.first_name || 'Ученик', cloud: true });
      await Store.saveUsers(users);
    }
    await selectUser(user.id);
    let timer = 0;
    channel = db.channel('en-' + user.id).on('postgres_changes', { event: '*', schema: 'public', table: 'en_stats' }, () => {
      clearTimeout(timer); timer = setTimeout(sync, 600);
    }).subscribe();
    route();
    await sync();
  }

  async function init() {
    const { SUPABASE_URL: url, SUPABASE_KEY: key } = window.APP_CONFIG || {};
    if (!window.supabase || !url) return;
    db = window.supabase.createClient(url, key);
    const { data } = await db.auth.getSession();
    db.auth.onAuthStateChange((_e, s) => setTimeout(() => { if ((s?.user?.id || null) !== (user?.id || null)) enter(s?.user || null); }, 0));
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
    if (data.session) await enter(data.session.user);
    else if (users.find((u) => u.id === me?.id)?.cloud) await enter(null);
  }

  function submit(lessonId, right, wrong) {
    if (!user || me.id !== user.id) return;
    write('queue:' + user.id, [...read('queue:' + user.id, []), { p_id: uuid(), p_lesson: lessonId || null, p_right: right, p_wrong: wrong, p_day: dayKey() }]);
    sync();
  }

  const embedded = window.self !== window.top;
  async function view(page) {
    if (!db) return page('rank', '<h1>Рейтинг</h1><section class="card">Нет связи с облаком. Проверьте интернет и обновите страницу.</section>');
    if (!user) {
      page('rank', `<h1>Семейный рейтинг</h1><section class="card"><p class="note">Войдите тем же аккаунтом, что и в «НАШ КРУГ».</p>
        <form id="login"><input name="email" type="email" required autocomplete="email" placeholder="Почта" aria-label="Почта"><input name="password" type="password" required autocomplete="current-password" placeholder="Пароль" aria-label="Пароль"><button class="btn">Войти</button></form>
        <p class="note" id="err" role="alert"></p><a class="linkbtn" href="../nash-krug/" target="_blank" rel="noopener">Нет аккаунта? Зарегистрируйтесь в «НАШ КРУГ»</a></section>`);
      document.getElementById('login').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target.elements;
        const { error: err } = await db.auth.signInWithPassword({ email: f.email.value, password: f.password.value });
        if (err) document.getElementById('err').textContent = /invalid/i.test(err.message) ? 'Неверная почта или пароль.' : 'Не удалось войти. Проверьте интернет.';
      };
      return;
    }
    const key = tab === 'week' ? 'week_xp' : 'xp';
    const list = rows && [...rows].sort((a, b) => b[key] - a[key] || b.xp - a.xp);
    const urls = {};
    const paths = (list || []).map((r) => r.avatar_path).filter(Boolean);
    if (paths.length) {
      const { data } = await db.storage.from('avatars').createSignedUrls(paths, 3600);
      (data || []).forEach((x) => (urls[x.path] = x.signedUrl));
      if (location.hash !== '#/rank') return;
    }
    const pic = (r) => (urls[r.avatar_path] ? `<img class="ava" src="${esc(urls[r.avatar_path])}" alt="">` : `<span class="ava">${esc((r.name || '?')[0].toUpperCase())}</span>`);
    const place = list ? list.findIndex((r) => r.user_id === user.id) + 1 : 0;
    page('rank', `<h1>Семейный рейтинг</h1>
      <div class="quick two"><button type="button" data-t="xp" class="${tab === 'xp' ? 'on' : ''}">За всё время</button><button type="button" data-t="week" class="${tab === 'week' ? 'on' : ''}">За неделю</button></div>
      ${error ? `<section class="card err" role="alert">${esc(error)}<button type="button" class="btn ghost" id="retry">Повторить</button></section>` : ''}
      ${!list ? (error ? '' : '<div class="spinner" role="status" aria-label="Загрузка"></div>') : `<p class="note">Ваше место: <b>${place}</b> из ${list.length}</p>
      ${list.map((r, i) => `<div class="card board ${i < 3 ? 'top' + (i + 1) : ''} ${r.user_id === user.id ? 'mine' : ''}"><b class="place">${['🥇', '🥈', '🥉'][i] || i + 1}</b>${pic(r)}
        <div><b>${esc(r.name || 'Без имени')}</b><small>${r.level} · ур. ${level(r.xp)} · уроков: ${r.lessons} · 🔥 ${r.streak}</small></div><strong>${r[key]} XP</strong></div>`).join('')}`}
      ${embedded ? '' : '<button type="button" class="linkbtn" id="out">Выйти из аккаунта (и из «НАШ КРУГ» в этом браузере)</button>'}`);
    document.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; route(); }));
    const retry = document.getElementById('retry');
    if (retry) retry.onclick = sync;
    const out = document.getElementById('out');
    if (out) out.onclick = () => db.auth.signOut({ scope: 'local' });
  }

  function toast(text) {
    const t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.append(t);
    setTimeout(() => t.remove(), 4000);
  }

  return { init, submit, sync, view, chip, merge, get user() { return user; } };
})();
