/* ===== WorkBuddy · 公共工具库 ===== */
(function (global) {
  const W = {};

  /* ---------- LocalStorage 封装（各模块独立命名空间） ---------- */
  W.store = {
    get(key, def = []) {
      try {
        const v = localStorage.getItem('wb_' + key);
        return v ? JSON.parse(v) : def;
      } catch (e) { return def; }
    },
    set(key, val) {
      localStorage.setItem('wb_' + key, JSON.stringify(val));
    },
    remove(key) { localStorage.removeItem('wb_' + key); }
  };

  /* ---------- 日期工具 ---------- */
  W.date = {
    today() { return this.fmt(new Date()); },
    fmt(d) {
      const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    },
    fmtTime(d) {
      const h = String(d.getHours()).padStart(2, '0'), mi = String(d.getMinutes()).padStart(2, '0');
      return `${h}:${mi}`;
    },
    now() { return new Date().toISOString(); },
    /* 距今天数（正数=未来，负数=过去） */
    daysTo(dateStr) {
      const t = new Date(dateStr + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return Math.round((t - today) / 86400000);
    },
    /* 友好相对时间 */
    fromNow(iso) {
      if (!iso) return '';
      const d = new Date(iso);
      const diff = (Date.now() - d.getTime()) / 1000;
      if (diff < 60) return '刚刚';
      if (diff < 3600) return Math.floor(diff / 60) + '分钟前';
      if (diff < 86400) return Math.floor(diff / 3600) + '小时前';
      if (diff < 86400 * 7) return Math.floor(diff / 86400) + '天前';
      return this.fmt(d);
    },
    /* 下一年的生日日期（月-日） */
    nextBirthday(mmdd) {
      const [m, d] = mmdd.split('-').map(Number);
      const now = new Date();
      let year = now.getFullYear();
      let next = new Date(year, m - 1, d);
      if (next < now) next = new Date(year + 1, m - 1, d);
      return this.fmt(next);
    }
  };

  /* ---------- Toast ---------- */
  W.toast = function (msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 1600);
  };

  /* ---------- 底部弹层 ---------- */
  W.sheet = {
    open(html) {
      let mask = document.querySelector('.sheet-mask');
      let sheet = document.querySelector('.sheet');
      if (!mask) {
        mask = document.createElement('div');
        mask.className = 'sheet-mask';
        mask.innerHTML = '<div class="sheet"><div class="sheet-handle"></div><div class="sheet-body"></div></div>';
        document.body.appendChild(mask);
        sheet = mask.querySelector('.sheet');
        mask.addEventListener('click', e => { if (e.target === mask) this.close(); });
      }
      sheet.querySelector('.sheet-body').innerHTML = html;
      requestAnimationFrame(() => {
        mask.classList.add('show');
        sheet.classList.add('show');
      });
      return sheet.querySelector('.sheet-body');
    },
    close() {
      const mask = document.querySelector('.sheet-mask');
      const sheet = document.querySelector('.sheet');
      if (mask) mask.classList.remove('show');
      if (sheet) sheet.classList.remove('show');
    }
  };

  /* ---------- 确认弹窗 ---------- */
  W.confirm = function (msg, onOk) {
    W.sheet.open(`
      <div style="text-align:center;padding:12px 0 8px;font-size:15px;color:var(--text)">${msg}</div>
      <div class="row" style="margin-top:20px;gap:10px">
        <button class="btn btn-ghost btn-block" onclick="W.sheet.close()">取消</button>
        <button class="btn btn-danger btn-block" id="_confirmOk">确定</button>
      </div>
    `);
    document.getElementById('_confirmOk').onclick = () => { W.sheet.close(); onOk && onOk(); };
  };

  /* ---------- SVG 图标库 ---------- */
  W.icon = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/></svg>'
  };

  /* ---------- 通用导航栏 HTML ---------- */
  W.navbar = function (title, rightHtml = '') {
    return `<div class="navbar">
      <div class="nav-left"><button class="icon-btn" onclick="history.back()">${W.icon.back}</button></div>
      <h1>${title}</h1>
      <div class="nav-right">${rightHtml}</div>
    </div>`;
  };

  /* ---------- 空状态 ---------- */
  W.empty = function (text = '暂无记录') {
    return `<div class="empty">${W.icon.empty}<p>${text}</p></div>`;
  };

  /* ---------- 唯一ID ---------- */
  W.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  /* ---------- 转义HTML ---------- */
  W.esc = function (s) { return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); };

  global.W = W;
})(window);
