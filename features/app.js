import { CLUSTERS, PLAZA_CONFIG, ISLANDS, SUBJECT_LABELS } from '../data/world.js';
import { ORIGINAL_QUESTIONS, ORIGINAL_NOTES, ORIGINAL_KEYPOINTS } from '../data/seed.js';
import { World3D } from '../world/engine.js';

const DB_KEY_V1 = 'pharmacy_island_3d_db_v1';
const DB_KEY_V2 = 'pharmacy_archipelago_db_v2';
const LIBRARY_VAULT_URL = 'https://drive.google.com/drive/folders/15Q5e21vBvY5PXb6f2FgerIgzdDvHVvJC?usp=drive_link';

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export const DB = {
  defaultState() {
    return {
      version: 2,
      migratedFromV1: false,
      profile: { nickname: '藥學島冒險者', targetExamDate: '' },
      settings: { quality: window.innerWidth < 768 ? 'low' : 'standard', sound: true, showLabels: true, previewUnlockAll: false, tod: 0 },
      xp: 0,
      streak: 1,
      lastActiveDate: todayStr(),
      attempts: [],
      mistakes: {},
      subjectStats: {},
      answeredUnique: {},
      activityLog: {},
      favoriteNotes: [],
      customQuestions: [],
      customNotes: [],
      mockHistory: []
    };
  },
  data: null,
  load() {
    this.data = this.defaultState();
    try {
      const rawV2 = localStorage.getItem(DB_KEY_V2);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        this.data = Object.assign(this.defaultState(), parsed);
        this.data.profile = Object.assign(this.defaultState().profile, parsed.profile || {});
        this.data.settings = Object.assign(this.defaultState().settings, parsed.settings || {});
      } else {
        const rawV1 = localStorage.getItem(DB_KEY_V1);
        if (rawV1) {
          const v1 = JSON.parse(rawV1);
          this.data.migratedFromV1 = true;
          this.data.xp = Number(v1.xp) || 0;
          this.data.streak = Number(v1.streak) || 1;
          this.data.lastActiveDate = v1.lastActiveDate || todayStr();
          this.data.activityLog = v1.activityLog || {};
          this.data.favoriteNotes = Array.isArray(v1.favoriteNotes) ? v1.favoriteNotes : [];
          if (Array.isArray(v1.wrongIds)) {
            v1.wrongIds.forEach(qid => {
              this.data.mistakes[qid] = { wrongCount: 1, mastered: false, lastWrongTs: Date.now() };
            });
          }
          const legacyMap = { p1: 'pharmacology', p2: 'pharmaceutical-analysis', p3: 'biopharmaceutics', p4: 'legacy-law' };
          if (v1.stats) {
            Object.entries(v1.stats).forEach(([k, val]) => {
              const target = legacyMap[k] || k;
              this.data.subjectStats[target] = { attempted: val.attempted || 0, correct: val.correct || 0 };
            });
          }
          this.save();
        }
      }
    } catch (e) {
      console.warn('localStorage 讀取異常，使用預設狀態:', e);
    }
    this.touchStreak();
  },
  save() {
    try {
      localStorage.setItem(DB_KEY_V2, JSON.stringify(this.data));
    } catch (e) {
      console.warn('localStorage 儲存失敗:', e);
    }
    if (typeof App !== 'undefined' && App._ready) App.refreshHUD();
  },
  touchStreak() {
    const t = todayStr();
    if (this.data.lastActiveDate !== t) {
      const prev = new Date(this.data.lastActiveDate + 'T00:00:00');
      const curr = new Date(t + 'T00:00:00');
      const diffDays = Math.round((curr - prev) / 86400000);
      this.data.streak = diffDays === 1 ? (this.data.streak + 1) : 1;
      this.data.lastActiveDate = t;
      this.save();
    }
  },
  allQuestions() {
    return [...ORIGINAL_QUESTIONS, ...(this.data.customQuestions || [])];
  },
  allNotes() {
    return [...ORIGINAL_NOTES, ...(this.data.customNotes || [])];
  },
  recordAnswer(q, selectedIdx) {
    const isCorrect = selectedIdx === q.answer;
    const ts = Date.now();
    this.data.attempts.push({ questionId: q.id, subjectId: q.subjectId, isCorrect, selectedIdx, ts });
    if (!this.data.subjectStats[q.subjectId]) this.data.subjectStats[q.subjectId] = { attempted: 0, correct: 0 };
    this.data.subjectStats[q.subjectId].attempted += 1;
    if (isCorrect) this.data.subjectStats[q.subjectId].correct += 1;

    if (!this.data.answeredUnique[q.id]) this.data.answeredUnique[q.id] = { correctCount: 0, wrongCount: 0, lastCorrect: false };
    if (isCorrect) {
      this.data.answeredUnique[q.id].correctCount += 1;
      this.data.answeredUnique[q.id].lastCorrect = true;
      this.data.xp += 15;
      if (this.data.mistakes[q.id]) this.data.mistakes[q.id].mastered = true;
    } else {
      this.data.answeredUnique[q.id].wrongCount += 1;
      this.data.answeredUnique[q.id].lastCorrect = false;
      this.data.xp += 5;
      if (!this.data.mistakes[q.id]) {
        this.data.mistakes[q.id] = { wrongCount: 1, mastered: false, lastWrongTs: ts };
      } else {
        this.data.mistakes[q.id].wrongCount += 1;
        this.data.mistakes[q.id].mastered = false;
        this.data.mistakes[q.id].lastWrongTs = ts;
      }
    }
    const day = todayStr();
    this.data.activityLog[day] = (this.data.activityLog[day] || 0) + 1;
    this.save();
    return isCorrect;
  },
  getTotals() {
    let attempted = 0;
    let correct = 0;
    Object.values(this.data.subjectStats).forEach(s => {
      attempted += s.attempted || 0;
      correct += s.correct || 0;
    });
    return { attempted, correct, accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : null };
  },
  getSubjectProgress(subjectId) {
    const qs = this.allQuestions().filter(q => q.subjectId === subjectId);
    const st = this.data.subjectStats[subjectId] || { attempted: 0, correct: 0 };
    const uniqueDone = qs.filter(q => this.data.answeredUnique[q.id]).length;
    return {
      totalQ: qs.length,
      uniqueDone,
      attempted: st.attempted,
      correct: st.correct,
      accuracy: st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null,
      pct: qs.length > 0 ? Math.round((uniqueDone / qs.length) * 100) : 0
    };
  },
  isIslandUnlocked(island) {
    if (!island.unlockReq) return true;
    if (this.data.settings.previewUnlockAll) return true;
    if (island.unlockReq.type === 'answered') {
      return this.getTotals().attempted >= island.unlockReq.count;
    }
    return true;
  },
  toggleFavNote(id) {
    const i = this.data.favoriteNotes.indexOf(id);
    if (i >= 0) this.data.favoriteNotes.splice(i, 1);
    else this.data.favoriteNotes.push(id);
    this.save();
  },
  getActiveMistakesCount() {
    return Object.values(this.data.mistakes).filter(m => !m.mastered).length;
  },
  getAchievements() {
    const totals = this.getTotals();
    const uniqueQs = Object.keys(this.data.answeredUnique).length;
    const pharmProg = this.getSubjectProgress('pharmacology');
    return [
      { id: 'first-step', icon: '🌱', name: '啟航藥學島', desc: '完成第 1 題作答', unlocked: totals.attempted >= 1 },
      { id: 'three-tries', icon: '🧭', name: '航行見習生', desc: '累計作答達 3 題（解鎖模擬考）', unlocked: totals.attempted >= 3 },
      { id: 'pharm-clear', icon: '💊', name: '藥理先鋒', desc: '藥理學島所有題目皆作答至少 1 次', unlocked: pharmProg.totalQ > 0 && pharmProg.uniqueDone >= pharmProg.totalQ },
      { id: 'mock-done', icon: '⏱️', name: '考場實戰者', desc: '完成至少 1 次模擬考試', unlocked: this.data.mockHistory.length >= 1 },
      { id: 'streak-3', icon: '🔥', name: '三日不間斷', desc: '連續學習達 3 天', unlocked: this.data.streak >= 3 },
      { id: 'note-fav', icon: '⭐', name: '筆記收藏家', desc: '收藏至少 1 篇藥學筆記', unlocked: this.data.favoriteNotes.length >= 1 },
      { id: 'five-unique', icon: '🎓', name: '博學探索者', desc: '作答超過 5 題不同題目', unlocked: uniqueQs >= 5 },
      { id: 'custom-author', icon: '✍️', name: '知識共建者', desc: '新增 1 題個人題目或筆記', unlocked: (this.data.customQuestions.length + this.data.customNotes.length) >= 1 }
    ];
  }
};

export const AudioFX = {
  ctx: null,
  oceanNode: null,
  oceanGain: null,
  ensure() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  play(type) {
    if (!DB.data?.settings?.sound) return;
    try {
      this.ensure();
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.connect(g);
      g.connect(this.ctx.destination);
      const now = this.ctx.currentTime;
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        g.gain.setValueAtTime(0.05, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'ok') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        g.gain.setValueAtTime(0.07, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'err') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(175, now + 0.09);
        g.gain.setValueAtTime(0.04, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch (e) {}
  },
  toggleOcean(on) {
    try {
      if (!on) {
        if (this.oceanNode) {
          try { this.oceanNode.stop(); } catch (e) {}
          this.oceanNode = null;
        }
        return false;
      }
      this.ensure();
      const len = this.ctx.sampleRate * 4;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (last + 0.02 * white) / 1.02;
        last = data[i];
        data[i] *= 2.8;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const g = this.ctx.createGain();
      g.gain.value = 0.09;
      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      src.start();
      this.oceanNode = src;
      this.oceanGain = g;
      return true;
    } catch (e) {
      return false;
    }
  }
};

export const App = {
  _ready: false,
  _encKeyword: '',
  _encSubj: 'all',
  _openNotes: new Set(),
  _electiveData: null,
  _electiveCourse: 'all',
  quizState: null,
  mockSession: null,
  mockTimer: null,
  pomoTimer: null,
  pomoSec: 1500,
  breathTimer: null,

  init() {
    DB.load();
    World3D.init({ DB, App: this, AudioFX, escapeHtml });
    this._ready = true;
    this.refreshHUD();
    if (DB.data.migratedFromV1) {
      this.toast('已無損遷移舊版學習資料至 v2 資料庫（原 v1 資料保留）');
    }
    setTimeout(() => {
      const ld = document.getElementById('loading-screen');
      if (ld) {
        ld.style.opacity = '0';
        setTimeout(() => ld.remove(), 450);
      }
    }, 420);
  },

  toast(msg) {
    const box = document.getElementById('toast-box');
    const el = document.createElement('div');
    el.className = 'toast-enter glass-dark rounded-2xl px-4 py-2 text-xs font-bold shadow-lg';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 2800);
  },

  confirm(title, msg, onOk) {
    const ov = document.getElementById('confirm-overlay');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-msg').textContent = msg;
    ov.classList.remove('hidden');
    ov.classList.add('flex');
    const close = () => {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    };
    document.getElementById('confirm-cancel').onclick = close;
    document.getElementById('confirm-ok').onclick = () => {
      close();
      onOk();
    };
  },

  refreshHUD() {
    const totals = DB.getTotals();
    const lv = Math.floor(DB.data.xp / 60) + 1;
    const lvName = lv >= 5 ? '藥學領航員' : lv >= 3 ? '進階探索者' : '見習藥學生';
    document.getElementById('hud-level').textContent = `Lv.${lv} ${lvName}`;
    document.getElementById('hud-streak').textContent = DB.data.streak;
    document.getElementById('hud-acc').textContent = totals.attempted > 0 ? `${totals.attempted} 題 / ${totals.accuracy}%` : '0 題 / 尚未開始';
    document.getElementById('hud-nickname').textContent = DB.data.profile.nickname || '設定';
    document.getElementById('btn-sound').textContent = DB.data.settings.sound ? '🔊' : '🔇';
    document.getElementById('btn-labels').style.opacity = DB.data.settings.showLabels ? '1' : '0.5';

    const cdWrap = document.getElementById('hud-countdown-wrap');
    if (DB.data.profile.targetExamDate) {
      const diff = Math.ceil((new Date(DB.data.profile.targetExamDate + 'T00:00:00') - new Date(todayStr() + 'T00:00:00')) / 86400000);
      document.getElementById('hud-countdown').textContent = diff >= 0 ? `${diff} 天` : '已過期';
      cdWrap.classList.remove('hidden');
    } else {
      cdWrap.classList.add('hidden');
    }

    const allQ = DB.allQuestions().length;
    const uniq = Object.keys(DB.data.answeredUnique).length;
    const pct = allQ > 0 ? Math.min(100, Math.round((uniq / allQ) * 100)) : 0;
    document.getElementById('footer-progress-bar').style.width = `${pct}%`;
    document.getElementById('footer-progress-txt').textContent = `${pct}%`;
    document.getElementById('footer-mission').textContent = totals.attempted === 0
      ? '🎯 任務：點擊藥理學島開始第 1 題作答'
      : totals.attempted < 3
        ? `🎯 任務：再答 ${3 - totals.attempted} 題解鎖模擬考試島`
        : `✅ 已完成 ${uniq}/${allQ} 題｜XP ${DB.data.xp}`;

    if (World3D.scene) World3D.updateLockStates();
  },

  resetOverview() { AudioFX.play('click'); World3D.resetOverview(); this.closeInfoCard(); },
  focusPlaza() { AudioFX.play('click'); World3D.focus(0, 0, 20, 15); this.selectIsland('plaza'); },
  focusCluster(cid) {
    AudioFX.play('click');
    const cl = CLUSTERS.find(c => c.id === cid);
    if (cl) World3D.focus(cl.center.x, cl.center.z, 26, 21);
  },
  toggleLabels() {
    DB.data.settings.showLabels = !DB.data.settings.showLabels;
    DB.save();
    AudioFX.play('click');
  },
  toggleSound() {
    DB.data.settings.sound = !DB.data.settings.sound;
    if (!DB.data.settings.sound) AudioFX.toggleOcean(false);
    DB.save();
  },

  openDailyQuestion() {
    const allQ = DB.allQuestions();
    if (!allQ.length) {
      this.toast('目前題庫為空，請先新增題目！');
      return;
    }
    const dayIdx = Math.floor(Date.now() / 86400000) % allQ.length;
    const q = allQ[dayIdx];
    this.quizState = { mode: 'practice', title: '🎯 今日每日一題', list: [q], idx: 0, selected: null, subjectId: q.subjectId };
    this.renderQuizView();
  },

  selectIsland(id) {
    AudioFX.play('click');
    World3D.selectedId = id;
    const card = document.getElementById('info-card');
    if (id === 'plaza') {
      World3D.focus(0, 0, 20, 15);
      const totals = DB.getTotals();
      const allQ = DB.allQuestions().length;
      const uniq = Object.keys(DB.data.answeredUnique).length;
      const pct = allQ > 0 ? Math.round((uniq / allQ) * 100) : 0;
      document.getElementById('ic-cluster').textContent = '世界導航中心';
      document.getElementById('ic-title').textContent = `🧭 ${PLAZA_CONFIG.name}`;
      document.getElementById('ic-en').textContent = PLAZA_CONFIG.englishName;
      document.getElementById('ic-desc').textContent = PLAZA_CONFIG.desc;
      document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800';
      document.getElementById('ic-status-badge').textContent = '✨ 導航中心（非第 14 座學習島）';
      document.getElementById('ic-stats').innerHTML = `
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">總題數</div><div class="font-extrabold text-sm">${allQ}</div></div>
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">累計作答</div><div class="font-extrabold text-sm">${totals.attempted}</div></div>
        <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">正確率</div><div class="font-extrabold text-sm">${totals.accuracy !== null ? totals.accuracy + '%' : '--'}</div></div>`;
      document.getElementById('ic-progress-pct').textContent = `${pct}%`;
      document.getElementById('ic-progress-bar').style.width = `${pct}%`;
      document.getElementById('ic-actions').innerHTML = `
        <button onclick="App.openDailyQuestion()" class="w-full py-2.5 rounded-2xl bg-[#E9BF65] text-slate-900 text-xs font-extrabold shadow hover:opacity-95">🎯 挑戰今日每日一題</button>
        <button onclick="App.openUtility('analytics')" class="w-full py-2 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">📊 開啟學習統計總覽</button>
        <button onclick="App.openUtility('encyclopedia')" class="w-full py-2 rounded-2xl bg-white text-[#1f4550] text-xs font-bold border border-slate-200 hover:bg-slate-50">📚 前往知識百科（含封存 p4）</button>`;
    } else {
      const isl = ISLANDS.find(i => i.id === id);
      if (!isl) return;
      const cl = CLUSTERS.find(c => c.id === isl.clusterId);
      const unlocked = DB.isIslandUnlocked(isl);
      World3D.focus(isl.position.x, isl.position.z, 18, 14);
      document.getElementById('ic-cluster').textContent = cl ? cl.name : '';
      document.getElementById('ic-title').textContent = `${isl.icon} ${isl.name}`;
      document.getElementById('ic-en').textContent = isl.englishName;
      document.getElementById('ic-desc').textContent = isl.desc;

      if (!unlocked) {
        document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 text-slate-700';
        document.getElementById('ic-status-badge').textContent = `🔒 未解鎖：${isl.unlockReq.label}`;
      } else {
        document.getElementById('ic-status-badge').className = 'mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800';
        document.getElementById('ic-status-badge').textContent = '🟢 已解鎖・可進入學習';
      }

      if (isl.kind === 'subject') {
        const p = DB.getSubjectProgress(isl.subjectId);
        document.getElementById('ic-stats').innerHTML = `
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">題目總數</div><div class="font-extrabold text-sm">${p.totalQ}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">已完成</div><div class="font-extrabold text-sm">${p.uniqueDone}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">正確率</div><div class="font-extrabold text-sm">${p.accuracy !== null ? p.accuracy + '%' : '尚未開始'}</div></div>`;
        document.getElementById('ic-progress-pct').textContent = `${p.pct}%`;
        document.getElementById('ic-progress-bar').style.width = `${p.pct}%`;
        document.getElementById('ic-actions').innerHTML = `
          <button onclick="App.openSubjectQuiz('${isl.subjectId}')" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">${p.totalQ > 0 ? '📝 進入刷題練習' : '➕ 新增個人題目 / 查看空狀態'}</button>
          <button onclick="App.openSubjectNotes('${isl.subjectId}')" class="w-full py-2 rounded-2xl bg-white text-[#1f4550] text-xs font-bold border border-slate-200 hover:bg-slate-50">📘 筆記與重點翻卡</button>`;
      } else {
        const totals = DB.getTotals();
        document.getElementById('ic-stats').innerHTML = `
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">累計作答</div><div class="font-extrabold text-sm">${totals.attempted}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">待複習錯題</div><div class="font-extrabold text-sm">${DB.getActiveMistakesCount()}</div></div>
          <div class="bg-white/75 rounded-2xl p-2"><div class="text-[10px] text-slate-500">模考次數</div><div class="font-extrabold text-sm">${DB.data.mockHistory.length}</div></div>`;
        document.getElementById('ic-progress-pct').textContent = unlocked ? '已開啟' : '鎖定中';
        document.getElementById('ic-progress-bar').style.width = unlocked ? '100%' : '0%';
        document.getElementById('ic-actions').innerHTML = unlocked
          ? `<button onclick="App.openUtility('${isl.utilityId}')" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow hover:opacity-95">🚀 進入 ${escapeHtml(isl.name)}</button>`
          : `<button onclick="App.openSettings()" class="w-full py-2.5 rounded-2xl bg-slate-200 text-slate-700 text-xs font-bold">🔓 未達條件（可於設定開啟導覽預覽）</button>`;
      }
    }
    card.classList.remove('translate-y-6', 'opacity-0', 'pointer-events-none');
  },

  closeInfoCard() {
    World3D.selectedId = null;
    document.getElementById('info-card').classList.add('translate-y-6', 'opacity-0', 'pointer-events-none');
  },

  openModal(title, sub, html) {
    this.clearTimers();
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-sub').textContent = sub || '';
    document.getElementById('modal-body').innerHTML = html;
    const ov = document.getElementById('modal-overlay');
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  },

  closeModal() {
    this.clearTimers();
    AudioFX.toggleOcean(false);
    const ov = document.getElementById('modal-overlay');
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  },

  clearTimers() {
    if (this.mockTimer) { clearInterval(this.mockTimer); this.mockTimer = null; }
    if (this.pomoTimer) { clearInterval(this.pomoTimer); this.pomoTimer = null; }
    if (this.breathTimer) { clearInterval(this.breathTimer); this.breathTimer = null; }
  },

  flipCard(el) {
    const isFlipped = el.dataset.flipped === '1';
    const textEl = el.querySelector('.kp-text');
    const badgeEl = el.querySelector('.kp-side');
    if (!textEl) return;
    if (isFlipped) {
      textEl.textContent = el.dataset.front || '';
      if (badgeEl) badgeEl.textContent = '題目・點擊翻面';
      el.dataset.flipped = '0';
    } else {
      textEl.textContent = el.dataset.back || '';
      if (badgeEl) badgeEl.textContent = '解答・點擊翻回';
      el.dataset.flipped = '1';
    }
  },

  toggleNoteOpen(id, isOpen) {
    if (isOpen) this._openNotes.add(id);
    else this._openNotes.delete(id);
  },

  openSubjectQuiz(subjectId) {
    const list = DB.allQuestions().filter(q => q.subjectId === subjectId);
    const name = SUBJECT_LABELS[subjectId] || subjectId;
    if (list.length === 0) {
      this.openModal(`${name}｜題庫狀態`, '誠實資料原則：尚未匯入已驗證題庫', `
        <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 mb-4">
          <b>目前為 0 題（尚未匯入已驗證題庫）</b>。為確保專業正確性，系統不捏造未驗證題目。您可以在下方新增個人練習題，將儲存在您的瀏覽器中。
        </div>
        ${this.renderAddQuestionForm(subjectId)}
      `);
      return;
    }
    this.quizState = { mode: 'practice', title: `${name}・刷題練習`, list, idx: 0, selected: null, subjectId };
    this.renderQuizView();
  },

  renderQuizView() {
    const st = this.quizState;
    const q = st.list[st.idx];
    const opts = (q.options || []).map((opt, i) => {
      let cls = 'bg-white border-slate-200 hover:border-[#397F91] text-slate-800';
      if (st.selected !== null) {
        if (i === q.answer) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
        else if (i === st.selected) cls = 'bg-rose-50 border-rose-400 text-rose-900';
        else cls = 'bg-white border-slate-200 opacity-60';
      }
      return `<button ${st.selected !== null ? 'disabled' : ''} onclick="App.answerQuiz(${i})" class="w-full text-left p-3.5 rounded-2xl border-2 font-medium text-xs sm:text-sm transition ${cls}">${escapeHtml(opt)}</button>`;
    }).join('');

    const fb = st.selected !== null ? `
      <div class="mt-4 p-4 rounded-2xl border ${st.selected === q.answer ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} text-xs leading-relaxed">
        <div class="font-extrabold mb-1">${st.selected === q.answer ? '✅ 答對了！XP +15' : '❌ 答錯了，已自動加入錯題複習島！XP +5'}</div>
        <div class="text-slate-700"><b>解析：</b>${escapeHtml(q.explanation)}</div>
        <div class="mt-3 flex flex-wrap gap-2">
          ${st.idx + 1 < st.list.length
            ? `<button onclick="App.nextQuiz()" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">下一題 →</button>`
            : `<button onclick="App.openSubjectQuiz('${escapeHtml(st.subjectId)}')" class="px-4 py-2 rounded-xl bg-[#5D9E69] text-white font-bold">重新練習</button>`}
          <button onclick="App.openUtility('mistake-review')" class="px-4 py-2 rounded-xl bg-white border border-slate-200 font-bold text-slate-700">前往錯題本</button>
        </div>
      </div>` : '';

    this.openModal(st.title, `第 ${st.idx + 1} / ${st.list.length} 題｜來源：${escapeHtml(q.source || '自訂題目')}`, `
      <div class="flex flex-wrap gap-1.5 mb-3">
        <span class="px-2 py-0.5 rounded-full bg-[#397F91]/15 text-[#397F91] text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}</span>
        ${(q.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-600 text-[10px] font-semibold">#${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm">
        <div class="text-sm sm:text-base font-bold text-slate-800 leading-relaxed mb-4">${escapeHtml(q.stem)}</div>
        <div class="space-y-2.5">${opts}</div>
      </div>
      ${fb}
    `);
  },

  answerQuiz(i) {
    const st = this.quizState;
    st.selected = i;
    const ok = DB.recordAnswer(st.list[st.idx], i);
    AudioFX.play(ok ? 'ok' : 'err');
    this.renderQuizView();
  },

  nextQuiz() {
    this.quizState.idx += 1;
    this.quizState.selected = null;
    this.renderQuizView();
  },

  renderAddQuestionForm(defaultSubject, editQ = null) {
    const opts = Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${k === (editQ?.subjectId || defaultSubject) ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
    const o0 = escapeHtml((editQ?.options?.[0] ?? '').replace(/^A\.\s*/, ''));
    const o1 = escapeHtml((editQ?.options?.[1] ?? '').replace(/^B\.\s*/, ''));
    const o2 = escapeHtml((editQ?.options?.[2] ?? '').replace(/^C\.\s*/, ''));
    const o3 = escapeHtml((editQ?.options?.[3] ?? '').replace(/^D\.\s*/, ''));
    return `
      <form onsubmit="App.submitCustomQuestion(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">➕ 新增個人練習題（本機儲存）</div>
        <div><label class="font-bold block mb-1">科目</label><select name="subjectId" class="w-full p-2 rounded-xl border border-slate-200">${opts}</select></div>
        <div><label class="font-bold block mb-1">題幹</label><textarea name="stem" required rows="2" class="w-full p-2 rounded-xl border border-slate-200" placeholder="輸入題目內容…">${escapeHtml(editQ?.stem || '')}</textarea></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input name="optA" required value="${o0}" placeholder="A. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optB" required value="${o1}" placeholder="B. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optC" required value="${o2}" placeholder="C. 選項" class="p-2 rounded-xl border border-slate-200" />
          <input name="optD" required value="${o3}" placeholder="D. 選項" class="p-2 rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div><label class="font-bold block mb-1">正解</label><select name="answer" class="w-full p-2 rounded-xl border border-slate-200">
            <option value="0" ${editQ?.answer === 0 ? 'selected' : ''}>A</option>
            <option value="1" ${editQ?.answer === 1 ? 'selected' : ''}>B</option>
            <option value="2" ${editQ?.answer === 2 ? 'selected' : ''}>C</option>
            <option value="3" ${editQ?.answer === 3 ? 'selected' : ''}>D</option>
          </select></div>
          <div><label class="font-bold block mb-1">來源備註</label><input name="source" value="${escapeHtml(editQ?.source || '')}" placeholder="如：個人筆記整理" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <div><label class="font-bold block mb-1">解析</label><textarea name="explanation" rows="2" class="w-full p-2 rounded-xl border border-slate-200" placeholder="詳解說明…">${escapeHtml(editQ?.explanation || '')}</textarea></div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">儲存題目</button>
      </form>`;
  },

  submitCustomQuestion(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const q = {
      id: 'cq-' + Date.now(),
      subjectId: fd.get('subjectId'),
      source: String(fd.get('source') || '').trim() || '個人自訂題目',
      stem: String(fd.get('stem') || '').trim(),
      options: [
        `A. ${String(fd.get('optA') || '').trim()}`,
        `B. ${String(fd.get('optB') || '').trim()}`,
        `C. ${String(fd.get('optC') || '').trim()}`,
        `D. ${String(fd.get('optD') || '').trim()}`
      ],
      answer: Number(fd.get('answer')),
      explanation: String(fd.get('explanation') || '').trim() || '尚未填寫解析。',
      tags: ['個人題庫']
    };
    DB.data.customQuestions.push(q);
    DB.save();
    AudioFX.play('ok');
    this.toast('已新增個人題目！');
    this.openSubjectQuiz(q.subjectId);
  },

  openSubjectNotes(subjectId) {
    const name = SUBJECT_LABELS[subjectId] || subjectId;
    const notes = DB.allNotes().filter(n => n.subjectId === subjectId);
    const kps = ORIGINAL_KEYPOINTS.filter(k => k.subjectId === subjectId);

    const notesHtml = notes.length ? notes.map(n => {
      const fav = DB.data.favoriteNotes.includes(n.id);
      const isOpen = this._openNotes.has(n.id);
      return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3">
          <div class="flex justify-between items-start gap-2">
            <div>
              <div class="font-bold text-sm text-slate-800">${escapeHtml(n.title)}</div>
              <div class="text-[10px] text-slate-500">來源：${escapeHtml(n.source || '個人筆記')}</div>
            </div>
            <button onclick="DB.toggleFavNote('${escapeHtml(n.id)}');App.openSubjectNotes('${escapeHtml(subjectId)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border ${fav ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${fav ? '⭐ 已收藏' : '☆ 收藏'}</button>
          </div>
          ${n.mnemonic ? `<div class="mt-2 p-2.5 rounded-xl bg-amber-50 text-xs text-amber-900 font-semibold">💡 ${escapeHtml(n.mnemonic)}</div>` : ''}
          <details ${isOpen ? 'open' : ''} ontoggle="App.toggleNoteOpen('${escapeHtml(n.id)}', this.open)" class="mt-2">
            <summary class="cursor-pointer text-[11px] font-bold text-[#397F91]">展開 / 收合筆記內容</summary>
            <pre class="mt-2 whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed">${escapeHtml(n.content)}</pre>
          </details>
        </div>`;
    }).join('') : `<div class="bg-slate-100 rounded-2xl p-4 text-xs text-slate-600 mb-3">此科目尚無內建筆記，可至下方或知識百科島新增個人筆記。</div>`;

    const kpsHtml = kps.length ? kps.map(k => `
      <div onclick="App.flipCard(this)" data-flipped="0" data-front="${escapeHtml(k.front)}" data-back="${escapeHtml(k.back)}" class="cursor-pointer bg-gradient-to-br from-[#F7E8BD] to-[#fff8e6] border border-[#E9BF65] rounded-2xl p-4 text-center">
        <div class="kp-side text-[10px] font-bold text-amber-700 mb-1">題目・點擊翻面・${escapeHtml(k.source)}</div>
        <div class="kp-text font-bold text-xs text-slate-800">${escapeHtml(k.front)}</div>
      </div>`).join('') : '';

    this.openModal(`${name}・筆記與重點翻卡`, `筆記 ${notes.length} 篇｜重點翻卡 ${kps.length} 張`, `
      <div class="mb-4">${notesHtml}</div>
      ${kpsHtml ? `<div class="font-extrabold text-sm text-[#1f4550] mb-2">🗂️ 重點翻卡</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">${kpsHtml}</div>` : ''}
      ${this.renderAddNoteForm(subjectId)}
    `);
  },

  renderAddNoteForm(defaultSubject) {
    const opts = Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${k === defaultSubject ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');
    return `
      <form onsubmit="App.submitCustomNote(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">➕ 新增個人筆記</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select name="subjectId" class="p-2 rounded-xl border border-slate-200">${opts}</select>
          <input name="title" required placeholder="筆記標題" class="p-2 rounded-xl border border-slate-200" />
        </div>
        <input name="mnemonic" placeholder="記憶口訣（選填）" class="w-full p-2 rounded-xl border border-slate-200" />
        <textarea name="content" required rows="3" placeholder="筆記內容…" class="w-full p-2 rounded-xl border border-slate-200"></textarea>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#5D9E69] text-white font-bold">儲存筆記</button>
      </form>`;
  },

  submitCustomNote(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const n = {
      id: 'cn-' + Date.now(),
      subjectId: fd.get('subjectId'),
      source: '個人自訂筆記',
      title: String(fd.get('title') || '').trim(),
      mnemonic: String(fd.get('mnemonic') || '').trim(),
      content: String(fd.get('content') || '').trim(),
      tags: ['個人筆記']
    };
    DB.data.customNotes.push(n);
    this._openNotes.add(n.id);
    DB.save();
    AudioFX.play('ok');
    this.toast('已新增個人筆記！');
    this.openSubjectNotes(n.subjectId);
  },

  openUtility(id) {
    switch (id) {
      case 'mistake-review': return this.openMistakeReview('all');
      case 'mock-exam': return this.openMockExamSetup();
      case 'encyclopedia': return this.openEncyclopedia(this._encKeyword, this._encSubj);
      case 'analytics': return this.openAnalytics();
      case 'achievement': return this.openAchievements();
      case 'relaxation': return this.openRelaxation();
    }
  },

  openMistakeReview(filterSubj = 'all') {
    const allQ = DB.allQuestions();
    const entries = Object.entries(DB.data.mistakes).map(([qid, m]) => ({ q: allQ.find(x => x.id === qid), m })).filter(x => x.q);
    const filtered = entries.filter(x => filterSubj === 'all' || x.q.subjectId === filterSubj);
    const active = filtered.filter(x => !x.m.mastered);

    const opts = `<option value="all" ${filterSubj === 'all' ? 'selected' : ''}>全部科目 (${entries.length})</option>` +
      Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${filterSubj === k ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');

    const rows = filtered.length ? filtered.map(({ q, m }) => `
      <div class="bg-white rounded-2xl p-3.5 border ${m.mastered ? 'border-emerald-200 opacity-75' : 'border-rose-200'} flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}</span>
            <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">錯誤 ${m.wrongCount} 次</span>
            ${m.mastered ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">已掌握</span>' : ''}
          </div>
          <div class="font-bold text-slate-800">${escapeHtml(q.stem)}</div>
        </div>
        <div class="flex gap-1.5 shrink-0">
          <button onclick="App.retrySingleQuestion('${escapeHtml(q.id)}')" class="px-3 py-1.5 rounded-xl bg-[#397F91] text-white text-[11px] font-bold">重做</button>
          <button onclick="App.toggleMastered('${escapeHtml(q.id)}','${escapeHtml(filterSubj)}')" class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold">${m.mastered ? '取消掌握' : '標記已掌握'}</button>
        </div>
      </div>`).join('') : `<div class="bg-white rounded-2xl p-6 text-center text-xs text-slate-500">目前沒有符合條件的錯題紀錄！答錯的題目會自動出現在這裡。</div>`;

    this.openModal('📝 錯題複習島', `待複習 ${active.length} 題｜總錯題紀錄 ${entries.length} 題`, `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <select onchange="App.openMistakeReview(this.value)" class="p-2 rounded-xl border border-slate-200 text-xs bg-white">${opts}</select>
        ${active.length ? `<button onclick="App.retryAllMistakes('${escapeHtml(filterSubj)}')" class="px-4 py-2 rounded-xl bg-[#F2A36F] text-white text-xs font-bold">一鍵重刷未掌握錯題 (${active.length})</button>` : ''}
      </div>
      <div class="space-y-2.5">${rows}</div>
    `);
  },

  retrySingleQuestion(qid) {
    const q = DB.allQuestions().find(x => x.id === qid);
    if (!q) return;
    this.quizState = { mode: 'practice', title: '錯題重做', list: [q], idx: 0, selected: null, subjectId: q.subjectId };
    this.renderQuizView();
  },

  retryAllMistakes(filterSubj) {
    const allQ = DB.allQuestions();
    const list = Object.entries(DB.data.mistakes).filter(([, m]) => !m.mastered).map(([qid]) => allQ.find(x => x.id === qid)).filter(q => q && (filterSubj === 'all' || q.subjectId === filterSubj));
    if (!list.length) return;
    this.quizState = { mode: 'practice', title: '錯題總複習', list, idx: 0, selected: null, subjectId: list[0].subjectId };
    this.renderQuizView();
  },

  toggleMastered(qid, filterSubj) {
    if (DB.data.mistakes[qid]) {
      DB.data.mistakes[qid].mastered = !DB.data.mistakes[qid].mastered;
      DB.save();
      this.openMistakeReview(filterSubj);
    }
  },

  openMockExamSetup() {
    const hist = DB.data.mockHistory.slice().reverse().slice(0, 5).map(h => `
      <div class="flex items-center justify-between py-2 border-b border-slate-100 text-xs">
        <span>${new Date(h.ts).toLocaleString('zh-TW')}｜${h.total} 題</span>
        <span class="font-bold text-[#397F91]">${h.correct}/${h.total} (${h.score}分)</span>
      </div>`).join('') || '<div class="text-xs text-slate-500 py-2">尚無模考紀錄。</div>';

    const scopeChecks = Object.entries(SUBJECT_LABELS).map(([k, v]) => {
      const cnt = DB.allQuestions().filter(q => q.subjectId === k).length;
      return `<label class="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"><input type="checkbox" name="scope" value="${k}" ${cnt > 0 ? 'checked' : ''} /> <span>${escapeHtml(v)} <span class="text-slate-400">(${cnt}題)</span></span></label>`;
    }).join('');

    this.openModal('⏱️ 模擬考試島', '自訂範圍（含封存 legacy-law）、題數與倒數計時', `
      <form onsubmit="App.startMockExam(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-4 mb-4">
        <div><div class="font-bold text-xs mb-2">1. 選擇考試範圍</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${scopeChecks}</div></div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div><label class="font-bold block mb-1">2. 題數上限</label><input type="number" name="limit" min="1" max="50" value="6" class="w-full p-2 rounded-xl border border-slate-200" /></div>
          <div><label class="font-bold block mb-1">3. 限時（分鐘）</label><input type="number" name="mins" min="1" max="60" value="5" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-2xl bg-[#397F91] text-white text-xs font-bold shadow">🚀 開始模擬考試</button>
      </form>
      <div class="bg-white rounded-2xl p-4 border border-slate-200">
        <div class="font-extrabold text-sm text-[#1f4550] mb-2">📜 歷次模考紀錄</div>
        ${hist}
      </div>
    `);
  },

  startMockExam(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const scopes = fd.getAll('scope');
    const limit = Math.max(1, Number(fd.get('limit')) || 6);
    const mins = Math.max(1, Number(fd.get('mins')) || 5);
    const pool = DB.allQuestions().filter(q => scopes.includes(q.subjectId));
    if (!pool.length) {
      this.toast('所選範圍目前沒有題目！');
      return;
    }
    const shuffled = pool.slice().sort(() => Math.random() - 0.5).slice(0, limit);
    this.mockSession = { list: shuffled, answers: {}, remaining: mins * 60, totalSec: mins * 60, scopes };
    this.renderMockRunning();
    this.mockTimer = setInterval(() => {
      this.mockSession.remaining -= 1;
      const el = document.getElementById('mock-clock');
      if (el) {
        const m = Math.floor(Math.max(0, this.mockSession.remaining) / 60);
        const s = Math.max(0, this.mockSession.remaining) % 60;
        el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      if (this.mockSession.remaining <= 0) this.finishMockExam();
    }, 1000);
  },

  renderMockRunning() {
    const ms = this.mockSession;
    const m = Math.floor(ms.remaining / 60);
    const s = ms.remaining % 60;
    const qsHtml = ms.list.map((q, qi) => `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3 text-xs">
        <div class="font-bold text-slate-800 mb-2">${qi + 1}. ${escapeHtml(q.stem)} <span class="text-[10px] text-slate-400">[${escapeHtml(SUBJECT_LABELS[q.subjectId] || q.subjectId)}]</span></div>
        <div class="space-y-1.5">
          ${(q.options || []).map((opt, oi) => `<label class="flex items-center gap-2 p-2 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50"><input type="radio" name="mq-${qi}" value="${oi}" ${ms.answers[qi] === oi ? 'checked' : ''} onchange="App.mockSession.answers[${qi}]=${oi}" /><span>${escapeHtml(opt)}</span></label>`).join('')}
        </div>
      </div>`).join('');
    this.openModal('⏱️ 模擬考試進行中', `共 ${ms.list.length} 題｜請於時間內作答`, `
      <div class="sticky top-0 z-10 bg-[#1f4550] text-white rounded-2xl px-4 py-2 mb-3 flex items-center justify-between text-xs font-bold">
        <span>剩餘時間：<span id="mock-clock" class="text-[#E9BF65]">${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</span></span>
        <button onclick="App.finishMockExam()" class="px-3 py-1 rounded-xl bg-[#E9BF65] text-slate-900 font-extrabold">交卷計分</button>
      </div>
      ${qsHtml}
    `);
  },

  finishMockExam() {
    this.clearTimers();
    const ms = this.mockSession;
    let correct = 0;
    const reviewHtml = ms.list.map((q, qi) => {
      const sel = ms.answers[qi];
      const ok = sel === q.answer;
      if (sel !== undefined) DB.recordAnswer(q, sel);
      if (ok) correct += 1;
      return `<div class="p-3 rounded-2xl border ${ok ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'} text-xs mb-2">
        <div class="font-bold">${qi + 1}. ${ok ? '✅' : '❌'} ${escapeHtml(q.stem)}</div>
        <div class="mt-1 text-slate-700">正解：${escapeHtml(q.options?.[q.answer] || '')}｜${escapeHtml(q.explanation)}</div>
      </div>`;
    }).join('');
    const score = Math.round((correct / ms.list.length) * 100);
    DB.data.mockHistory.push({ id: 'mh-' + Date.now(), ts: Date.now(), scope: ms.scopes, total: ms.list.length, correct, score, durationSec: ms.totalSec - Math.max(0, ms.remaining) });
    DB.save();
    AudioFX.play(score >= 60 ? 'ok' : 'err');
    this.openModal('🎉 模擬考試結果', `得分 ${score} 分｜答對 ${correct} / ${ms.list.length} 題`, `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 text-center mb-4">
        <div class="text-3xl font-black text-[#397F91]">${score} 分</div>
        <div class="text-xs text-slate-600 mt-1">已自動寫入歷次模考紀錄與個人學習統計，未答對題目已收入錯題本。</div>
      </div>
      ${reviewHtml}
      <button onclick="App.openMockExamSetup()" class="mt-2 px-4 py-2 rounded-xl bg-[#397F91] text-white text-xs font-bold">返回模考大廳</button>
    `);
  },

  openEncyclopedia(keyword = '', subj = 'all') {
    this._encKeyword = keyword;
    this._encSubj = subj;
    const subjOpts = `<option value="all" ${subj === 'all' ? 'selected' : ''}>全部分類</option>` +
      Object.entries(SUBJECT_LABELS).map(([k, v]) => `<option value="${k}" ${subj === k ? 'selected' : ''}>${escapeHtml(v)}</option>`).join('');

    this.openModal('📚 藥學知識百科島', '即時搜尋筆記與重點翻卡｜含封存 legacy-law', `
      <div class="bg-white rounded-2xl p-4 border border-[#79A9D6]/50 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs">
          <div class="font-extrabold text-sm text-[#1f4550]">🏛️ 藥學島圖書館藏室</div>
          <div class="text-slate-600 mt-0.5">雲端講義、PDF 與參考資料集中區，點開後可依資料夾自行瀏覽與下載。</div>
        </div>
        <a href="${escapeHtml(LIBRARY_VAULT_URL)}" target="_blank" rel="noopener noreferrer"
           class="px-4 py-2.5 rounded-xl bg-[#397F91] text-white text-xs font-bold text-center shrink-0 hover:opacity-95">
          開啟雲端藏室 ↗
        </a>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 mb-4">
        <input id="enc-kw" type="text" value="${escapeHtml(keyword)}" placeholder="搜尋名詞、口訣、藥物…" oninput="App._encKeyword=this.value;App.renderEncyclopediaList()" class="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs bg-white" />
        <select id="enc-subj" onchange="App._encSubj=this.value;App.renderEncyclopediaList()" class="p-2.5 rounded-xl border border-slate-200 text-xs bg-white">${subjOpts}</select>
      </div>
      <div id="enc-results"></div>
      ${this.renderAddNoteForm(subj === 'all' ? 'pharmacology' : subj)}
    `);
    this.renderEncyclopediaList();
  },

  renderEncyclopediaList() {
    const container = document.getElementById('enc-results');
    if (!container) return;
    const kw = this._encKeyword.trim().toLowerCase();
    const subj = this._encSubj;
    const notes = DB.allNotes().filter(n => (subj === 'all' || n.subjectId === subj) && (!kw || (n.title + n.content + (n.mnemonic || '')).toLowerCase().includes(kw)));
    const kps = ORIGINAL_KEYPOINTS.filter(k => (subj === 'all' || k.subjectId === subj) && (!kw || (k.front + k.back).toLowerCase().includes(kw)));

    const subEl = document.getElementById('modal-sub');
    if (subEl) subEl.textContent = `筆記 ${notes.length} 篇｜重點卡 ${kps.length} 張｜含封存 legacy-law`;

    const notesHtml = notes.map(n => {
      const fav = DB.data.favoriteNotes.includes(n.id);
      const isOpen = this._openNotes.has(n.id);
      return `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 text-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="px-2 py-0.5 rounded-full bg-[#397F91]/15 text-[#397F91] text-[10px] font-bold">${escapeHtml(SUBJECT_LABELS[n.subjectId] || n.subjectId)}</span>
              <span class="text-[10px] text-slate-400">來源：${escapeHtml(n.source || '個人筆記')}</span>
            </div>
            <button onclick="DB.toggleFavNote('${escapeHtml(n.id)}');App.renderEncyclopediaList()" class="px-2.5 py-1 rounded-lg text-[10px] font-bold border ${fav ? 'bg-amber-50 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${fav ? '⭐ 已收藏' : '☆ 收藏'}</button>
          </div>
          <div class="font-bold text-sm text-slate-800">${escapeHtml(n.title)}</div>
          ${n.mnemonic ? `<div class="mt-1.5 text-amber-800 font-semibold">💡 ${escapeHtml(n.mnemonic)}</div>` : ''}
          <details ${isOpen ? 'open' : ''} ontoggle="App.toggleNoteOpen('${escapeHtml(n.id)}', this.open)" class="mt-1.5">
            <summary class="cursor-pointer text-[11px] font-bold text-[#397F91]">展開 / 收合內容</summary>
            <pre class="mt-1.5 whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">${escapeHtml(n.content)}</pre>
          </details>
        </div>`;
    }).join('') || '<div class="text-xs text-slate-500 p-3">沒有符合的筆記。</div>';

    const kpsHtml = kps.map(k => `
      <div onclick="App.flipCard(this)" data-flipped="0" data-front="${escapeHtml(k.front)}" data-back="${escapeHtml(k.back)}" class="cursor-pointer bg-amber-50/70 rounded-2xl p-3 border border-amber-200 text-xs">
        <div class="kp-side text-[10px] text-amber-700 font-bold mb-1">${escapeHtml(SUBJECT_LABELS[k.subjectId] || k.subjectId)}｜點擊翻面</div>
        <div class="kp-text font-bold text-slate-800">${escapeHtml(k.front)}</div>
      </div>`).join('');

    container.innerHTML = `
      <div class="space-y-3 mb-4">${notesHtml}</div>
      <div class="font-extrabold text-sm text-[#1f4550] mb-2">🗂️ 常見考點翻卡</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">${kpsHtml || '<div class="text-xs text-slate-500">無符合翻卡。</div>'}</div>
    `;
  },

  openAnalytics() {
    const totals = DB.getTotals();
    const subjKeys = Object.keys(SUBJECT_LABELS);
    const bars = subjKeys.map((k, i) => {
      const st = DB.data.subjectStats[k] || { attempted: 0, correct: 0 };
      const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
      const x = 35 + i * 56;
      const h = (pct / 100) * 110;
      return `<g>
        <rect x="${x}" y="${130 - h}" width="32" height="${h}" rx="6" fill="${st.attempted > 0 ? '#397F91' : '#cbd5e1'}"/>
        <text x="${x + 16}" y="${124 - h}" text-anchor="middle" font-size="10" fill="#1f4550" font-weight="700">${st.attempted > 0 ? pct + '%' : '-'}</text>
        <text x="${x + 16}" y="148" text-anchor="middle" font-size="9" fill="#475569">${escapeHtml(SUBJECT_LABELS[k].slice(0, 3))}</text>
      </g>`;
    }).join('');

    const days7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { label: `${d.getMonth() + 1}/${d.getDate()}`, cnt: DB.data.activityLog[key] || 0 };
    });
    const maxCnt = Math.max(1, ...days7.map(d => d.cnt));
    const trendPts = days7.map((d, i) => `${40 + i * 68},${115 - (d.cnt / maxCnt) * 85}`).join(' ');

    const heat = Array.from({ length: 28 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (27 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cnt = DB.data.activityLog[key] || 0;
      const bg = cnt >= 5 ? 'bg-[#397F91]' : cnt >= 2 ? 'bg-[#65B8B3]' : cnt >= 1 ? 'bg-[#A5DCD2]' : 'bg-slate-200';
      return `<div title="${key}: ${cnt} 題" class="aspect-square rounded ${bg}"></div>`;
    }).join('');

    const weak = subjKeys.map(k => ({ name: SUBJECT_LABELS[k], st: DB.data.subjectStats[k] || { attempted: 0, correct: 0 } }))
      .filter(x => x.st.attempted > 0)
      .sort((a, b) => (a.st.correct / a.st.attempted) - (b.st.correct / b.st.attempted));

    this.openModal('📊 學習統計島', '100% 真實使用者紀錄，不使用固定假數據', `
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 text-center">
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">總答題數</div><div class="text-xl font-black text-[#397F91]">${totals.attempted}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">總正確率</div><div class="text-xl font-black text-[#5D9E69]">${totals.accuracy !== null ? totals.accuracy + '%' : '--'}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">待複習錯題</div><div class="text-xl font-black text-[#d96b43]">${DB.getActiveMistakesCount()}</div></div>
        <div class="bg-white rounded-2xl p-3 border border-slate-200"><div class="text-[10px] text-slate-500">連續學習</div><div class="text-xl font-black text-[#c99738]">${DB.data.streak} 天</div></div>
      </div>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-4 overflow-x-auto">
        <div class="font-bold text-xs text-[#1f4550] mb-2">各科正確率長條圖（SVG）</div>
        <svg viewBox="0 0 500 165" class="w-full min-w-[420px] h-40">
          <line x1="25" y1="130" x2="485" y2="130" stroke="#cbd5e1" stroke-width="1.5"/>
          ${bars}
        </svg>
      </div>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-4 overflow-x-auto">
        <div class="font-bold text-xs text-[#1f4550] mb-2">近 7 天作答趨勢</div>
        <svg viewBox="0 0 500 140" class="w-full min-w-[420px] h-32">
          <polyline fill="none" stroke="#65B8B3" stroke-width="3" points="${trendPts}"/>
          ${days7.map((d, i) => `<circle cx="${40 + i * 68}" cy="${115 - (d.cnt / maxCnt) * 85}" r="4.5" fill="#397F91"/><text x="${40 + i * 68}" y="132" text-anchor="middle" font-size="9" fill="#64748b">${d.label}</text>`).join('')}
        </svg>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="bg-white rounded-2xl p-4 border border-slate-200">
          <div class="font-bold text-xs text-[#1f4550] mb-2">近 28 天學習熱力圖</div>
          <div class="grid grid-cols-7 gap-1.5">${heat}</div>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200">
          <div class="font-bold text-xs text-[#1f4550] mb-2">弱點科目分析</div>
          ${weak.length ? weak.map(w => `<div class="flex justify-between py-1.5 border-b border-slate-100 text-xs"><span>${escapeHtml(w.name)}</span><span class="font-bold">${Math.round((w.st.correct / w.st.attempted) * 100)}% (${w.st.correct}/${w.st.attempted})</span></div>`).join('') : '<div class="text-xs text-slate-500">尚未有作答紀錄，作答後將自動分析。</div>'}
        </div>
      </div>
    `);
  },

  openAchievements() {
    const list = DB.getAchievements();
    const done = list.filter(a => a.unlocked).length;
    this.openModal('🏆 學習成就島', `已解鎖 ${done} / ${list.length} 個真實徽章`, `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${list.map(a => `
          <div class="rounded-2xl p-4 border flex items-center gap-3 ${a.unlocked ? 'bg-gradient-to-br from-[#F7E8BD] to-white border-[#E9BF65]' : 'bg-slate-100 border-slate-200 opacity-65'}">
            <div class="w-12 h-12 rounded-2xl ${a.unlocked ? 'bg-white shadow-sm' : 'bg-slate-200 grayscale'} flex items-center justify-center text-2xl shrink-0">${a.icon}</div>
            <div class="text-xs">
              <div class="font-extrabold text-slate-800">${escapeHtml(a.name)} ${a.unlocked ? '✅' : '🔒'}</div>
              <div class="text-slate-600 mt-0.5">${escapeHtml(a.desc)}</div>
            </div>
          </div>`).join('')}
      </div>
    `);
  },

  openRelaxation() {
    this.pomoSec = 1500;
    this.openModal('🍵 休息放鬆島', '專注計時、4-4-6 呼吸圓球與合成海浪白噪音', `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200 text-center flex flex-col items-center justify-center">
          <div class="font-extrabold text-sm text-[#1f4550] mb-3">🌬️ 4-4-6 呼吸練習</div>
          <div id="breath-orb" class="breathe-ring w-28 h-28 rounded-full bg-[#A5DCD2]/70 border-4 border-[#65B8B3] flex items-center justify-center text-xs font-extrabold text-[#1f4550]">準備</div>
          <button onclick="App.startBreathing()" class="mt-5 px-4 py-2 rounded-xl bg-[#65B8B3] text-white text-xs font-bold">開始引導呼吸</button>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-slate-200 text-center flex flex-col items-center justify-center">
          <div class="font-extrabold text-sm text-[#1f4550] mb-2">⏳ 專注計時（番茄鐘）</div>
          <div id="pomo-disp" class="text-4xl font-black text-[#397F91] my-2">25:00</div>
          <div class="flex gap-2 mt-2">
            <button onclick="App.startPomo()" class="px-4 py-2 rounded-xl bg-[#397F91] text-white text-xs font-bold">開始</button>
            <button onclick="App.resetPomo()" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">重設</button>
          </div>
          <div class="mt-5 pt-4 border-t border-slate-100 w-full">
            <button id="btn-ocean-noise" onclick="App.toggleOceanBtn()" class="w-full py-2 rounded-xl bg-[#D7F2E9] text-[#1f4550] text-xs font-bold">🌊 開啟海浪白噪音</button>
          </div>
        </div>
      </div>
    `);
  },

  startBreathing() {
    if (this.breathTimer) { clearInterval(this.breathTimer); this.breathTimer = null; }
    const orb = document.getElementById('breath-orb');
    let sec = 0;
    const step = () => {
      if (!orb) return;
      const phase = sec % 14;
      if (phase < 4) {
        orb.textContent = `吸氣 (${4 - phase})`;
        orb.style.transform = 'scale(1.32)';
        orb.style.backgroundColor = 'rgba(101,184,179,0.55)';
      } else if (phase < 8) {
        orb.textContent = `屏息 (${8 - phase})`;
        orb.style.transform = 'scale(1.32)';
        orb.style.backgroundColor = 'rgba(233,191,101,0.45)';
      } else {
        orb.textContent = `吐氣 (${14 - phase})`;
        orb.style.transform = 'scale(0.95)';
        orb.style.backgroundColor = 'rgba(165,220,210,0.65)';
      }
      sec++;
    };
    step();
    this.breathTimer = setInterval(step, 1000);
  },

  startPomo() {
    if (this.pomoTimer) return;
    this.pomoTimer = setInterval(() => {
      this.pomoSec = Math.max(0, this.pomoSec - 1);
      const el = document.getElementById('pomo-disp');
      if (el) el.textContent = `${String(Math.floor(this.pomoSec / 60)).padStart(2, '0')}:${String(this.pomoSec % 60).padStart(2, '0')}`;
      if (this.pomoSec === 0) {
        clearInterval(this.pomoTimer);
        this.pomoTimer = null;
        AudioFX.play('ok');
        this.toast('專注時間結束，起來伸展一下吧！');
      }
    }, 1000);
  },

  resetPomo() {
    if (this.pomoTimer) { clearInterval(this.pomoTimer); this.pomoTimer = null; }
    this.pomoSec = 1500;
    const el = document.getElementById('pomo-disp');
    if (el) el.textContent = '25:00';
  },

  toggleOceanBtn() {
    const active = !!AudioFX.oceanNode;
    const now = AudioFX.toggleOcean(!active);
    const btn = document.getElementById('btn-ocean-noise');
    if (btn) btn.textContent = now ? '🔇 關閉海浪白噪音' : '🌊 開啟海浪白噪音';
  },

  openSettings() {
    const s = DB.data.settings;
    const p = DB.data.profile;
    this.openModal('⚙️ 個人設定與資料管理', '資料庫：pharmacy_archipelago_db_v2（保留舊版 v1）', `
      <form onsubmit="App.saveSettings(event)" class="bg-white rounded-2xl p-4 border border-slate-200 space-y-3 text-xs mb-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="font-bold block mb-1">冒險者暱稱</label><input name="nickname" value="${escapeHtml(p.nickname)}" class="w-full p-2 rounded-xl border border-slate-200" /></div>
          <div><label class="font-bold block mb-1">目標國考日期（倒數）</label><input type="date" name="targetExamDate" value="${escapeHtml(p.targetExamDate || '')}" class="w-full p-2 rounded-xl border border-slate-200" /></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="font-bold block mb-1">3D 畫質</label>
            <select name="quality" class="w-full p-2 rounded-xl border border-slate-200">
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>高畫質（高解析度＋陰影）</option>
              <option value="standard" ${s.quality === 'standard' ? 'selected' : ''}>標準（推薦）</option>
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>省電（行動裝置）</option>
            </select>
          </div>
          <div class="flex flex-col justify-center gap-2 pt-3">
            <label class="flex items-center gap-2"><input type="checkbox" name="sound" ${s.sound ? 'checked' : ''} /> <span>啟用互動音效</span></label>
            <label class="flex items-center gap-2"><input type="checkbox" name="showLabels" ${s.showLabels ? 'checked' : ''} /> <span>顯示 3D 島嶼標籤</span></label>
            <label class="flex items-center gap-2"><input type="checkbox" name="previewUnlockAll" ${s.previewUnlockAll ? 'checked' : ''} /> <span>導覽預覽：暫時解鎖所有輔助島</span></label>
          </div>
        </div>
        <button type="submit" class="px-4 py-2 rounded-xl bg-[#397F91] text-white font-bold">儲存設定</button>
      </form>
      <div class="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5 text-xs">
        <div class="font-extrabold text-sm text-[#1f4550]">💾 JSON 備份與匯入</div>
        <div class="flex flex-wrap gap-2">
          <button onclick="App.exportJSON()" class="px-4 py-2 rounded-xl bg-[#65B8B3] text-white font-bold">匯出 JSON 備份</button>
          <label class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer">匯入 JSON 備份<input type="file" accept=".json" class="hidden" onchange="App.importJSON(event)" /></label>
          <button onclick="App.confirmReset()" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold">重設 v2 進度</button>
        </div>
      </div>
    `);
  },

  saveSettings(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    DB.data.profile.nickname = String(fd.get('nickname') || '').trim() || '藥學島冒險者';
    DB.data.profile.targetExamDate = fd.get('targetExamDate') || '';
    DB.data.settings.quality = fd.get('quality');
    DB.data.settings.sound = !!fd.get('sound');
    DB.data.settings.showLabels = !!fd.get('showLabels');
    DB.data.settings.previewUnlockAll = !!fd.get('previewUnlockAll');
    DB.save();
    World3D.applyQuality();
    this.toast('設定已儲存！');
    this.closeModal();
  },

  exportJSON() {
    const blob = new Blob([JSON.stringify(DB.data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pharmacy-archipelago-backup-${todayStr()}.json`;
    a.click();
    this.toast('已匯出 JSON 備份檔');
  },

  importJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('格式錯誤');
        DB.data = Object.assign(DB.defaultState(), parsed);
        DB.data.profile = Object.assign(DB.defaultState().profile, parsed.profile || {});
        DB.data.settings = Object.assign(DB.defaultState().settings, parsed.settings || {});
        DB.save();
        this.toast('備份匯入成功！');
        this.openSettings();
      } catch (err) {
        this.toast('匯入失敗：無效的 JSON 檔案');
      }
    };
    reader.readAsText(file);
  },

  async openElectiveBoat(courseId = 'all') {
    this._electiveCourse = courseId;
    if (!this._electiveData) {
      try {
        const res = await fetch('./data/elective-packs.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this._electiveData = await res.json();
      } catch (e) {
        this.openModal('⛵ 段考練習小船', '題包載入失敗', `
          <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            找不到 <b>data/elective-packs.json</b>，或 JSON 格式有誤（例如多了一個逗號）。
          </div>
        `);
        return;
      }
    }
    this.renderElectiveList();
  },

  renderElectiveList() {
    const data = this._electiveData;
    const active = this._electiveCourse;
    const courses = data.courses || [];
    const allQ = data.questions || [];
    const qs = allQ.filter(q => active === 'all' || q.courseId === active);

    const pills = [
      `<button onclick="App.openElectiveBoat('all')" class="px-3 py-1.5 rounded-full text-xs font-bold border ${active === 'all' ? 'bg-[#397F91] text-white border-[#397F91]' : 'bg-white text-slate-600 border-slate-200'}">全部 (${allQ.length})</button>`,
      ...courses.map(c => {
        const cnt = allQ.filter(q => q.courseId === c.id).length;
        return `<button onclick="App.openElectiveBoat('${escapeHtml(c.id)}')" class="px-3 py-1.5 rounded-full text-xs font-bold border ${active === c.id ? 'bg-[#397F91] text-white border-[#397F91]' : 'bg-white text-slate-600 border-slate-200'}">${escapeHtml(c.label)} (${cnt})</button>`;
      })
    ].join('');

    const cards = qs.map((q, idx) => `
      <div class="bg-white rounded-2xl p-4 border border-slate-200 mb-3 text-xs" data-el-card="${idx}">
        <div class="text-[10px] text-slate-400 mb-1">來源：${escapeHtml(q.source || 'NotebookLM')}</div>
        <div class="font-bold text-sm text-slate-800 mb-3">${idx + 1}. ${escapeHtml(q.stem)}</div>
        <div class="space-y-1.5">
          ${(q.options || []).map((opt, oi) => `
            <button data-oi="${oi}" onclick="App.checkElectiveAns(this, ${idx}, ${oi}, ${q.answer}, 'el-exp-${idx}')" class="w-full text-left p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
              ${escapeHtml(opt)}
            </button>
          `).join('')}
        </div>
        <div id="el-exp-${idx}" class="hidden mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed">
          <b>解析：</b>${escapeHtml(q.explanation || '尚未提供解析')}
        </div>
      </div>
    `).join('') || '<div class="text-xs text-slate-500 p-4 text-center">這個科目目前還沒有題目。</div>';

    this.openModal('⛵ 段考練習小船（不計分）', `最後更新：${escapeHtml(data.updatedAt || '未知')}｜共 ${qs.length} 題`, `
      <div class="flex flex-wrap gap-1.5 mb-4">${pills}</div>
      <div>${cards}</div>
    `);
  },

  checkElectiveAns(btn, cardIdx, pickedIdx, answerIdx, expId) {
    const card = btn.closest(`[data-el-card="${cardIdx}"]`);
    if (!card) return;
    const buttons = card.querySelectorAll('button[data-oi]');
    buttons.forEach(b => {
      b.disabled = true;
      b.classList.remove('hover:bg-slate-50', 'border-slate-200');
      const oi = Number(b.dataset.oi);
      if (oi === answerIdx) {
        b.classList.add('bg-emerald-50', 'border-emerald-500', 'text-emerald-900', 'font-bold');
      } else if (oi === pickedIdx) {
        b.classList.add('bg-rose-50', 'border-rose-400', 'text-rose-900', 'font-bold');
      } else {
        b.classList.add('border-slate-200', 'opacity-60');
      }
    });
    AudioFX.play(pickedIdx === answerIdx ? 'ok' : 'err');
    const exp = document.getElementById(expId);
    if (exp) exp.classList.remove('hidden');
  },

  confirmReset() {
    this.confirm('重設 v2 學習進度', '確定要清除 pharmacy_archipelago_db_v2 的學習紀錄嗎？（舊版 v1 資料不會被刪除）', () => {
      DB.data = DB.defaultState();
      DB.save();
      this.toast('已重設 v2 進度');
      this.closeModal();
    });
  }
};

// 掛載至全域供 index.html 內的 inline onclick 事件呼叫
window.App = App;
window.DB = DB;

window.addEventListener('DOMContentLoaded', () => App.init());
