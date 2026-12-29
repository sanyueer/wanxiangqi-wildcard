// utils/store.js —— 模拟"后端服务层"
// ============================================================
// 概念：真实小程序是前后端分离的——页面通过 wx.request 调后端 API，
// 数据存在后端数据库。为了让学习原型"零后端"也能跑通全流程，
// 我们用这个 store 模块 + 本地缓存(wx.setStorageSync) 模拟一个后端：
//
//   - 数据存在本地缓存  → 模拟"数据库"
//   - 每个 action 方法   → 模拟一个"后端接口"（校验 + 改数据 + 写日志）
//   - log() 写操作日志   → 模拟方案里反复强调的"全量留痕"
//
// 学习提示：以后接入真实后端时，只需把 store.xxx() 换成 wx.request({...})，
// 页面里的调用方式基本不用改——这就是"服务层隔离"的好处。
// ============================================================

const mock = require('./mock.js');
const util = require('./util.js');

const STORAGE_KEY = 'wxq_wildcard_v1';

let state = null;

// 深拷贝一份初始数据，避免误改 mock.js 里的原始对象
function seed() {
  return JSON.parse(JSON.stringify(mock));
}

// 写日志：模拟后端"操作留痕"，时间倒序（最新的在最上面）
function log(action, detail) {
  state.logs.unshift({ time: util.now(), action: action, detail: detail || '' });
}

// 持久化：把当前状态写进本地缓存（模拟"存进数据库"）
function persist() {
  try { wx.setStorageSync(STORAGE_KEY, state); } catch (e) { /* 忽略缓存异常 */ }
}

// 读取：优先读缓存（保留上次操作），首次运行时用初始数据
function load() {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY);
    state = (saved && saved.__v) ? saved : seed();
  } catch (e) {
    state = seed();
  }
  return state;
}

module.exports = {
  // ---------- 基础 ----------
  init() { return load(); },
  get() { return state; },

  // 重置演示数据（首页提供"重置"按钮，方便反复练习）
  reset() {
    state = seed();
    persist();
    return state;
  },

  // ================= 选手端 =================

  // 报名提交：模拟"手机号+实名+联系方式"三要素校验通过后入库
  submitSignup(form) {
    const me = state.me;
    me.phone = form.phone;
    me.name = form.name;
    me.idNo = form.idNo;
    me.wechat = form.wechat;
    me.qq = form.qq;
    me.status = 'verified'; // 状态机推进：草稿 → 已提交 → 验证通过
    log('报名提交', '三要素验证通过，报名编号 ' + me.regNo);
    persist();
    return state;
  },

  // 抽签：读取我的结果（示例快照里已中签）
  // 加守卫：只有"待抽签(verified)"时才推进状态，避免重放时把"参赛中"退回"已中签"
  getDrawResult() {
    if (state.me.status === 'verified') {
      state.me.status = 'selected';
      log('抽签', state.me.name + ' 已中签，进入开赛名单');
      persist();
    }
    return state;
  },

  // 入场确认（一级签到）：校验定位是否在"允许操作半径"内
  confirmEntry(loc) {
    const me = state.me;
    const radius = state.config.radius;
    // 已确认则直接返回，避免重复确认导致看板数字翻倍
    if (me.entryConfirmed) {
      return { ok: true, state: state, already: true };
    }
    if (!loc || loc.distanceKm > radius) {
      const d = loc ? loc.distanceKm.toFixed(1) : '?';
      return { ok: false, msg: '距离场馆 ' + d + ' km，超出 ' + radius + ' km，请到场馆附近再操作' };
    }
    me.entryConfirmed = true;
    me.entryDistance = loc.distanceKm.toFixed(1);
    me.status = 'entry';
    state.entry.self += 1;
    state.entry.absent -= 1;
    log('入场确认', me.name + ' 扫码确认参赛，距离 ' + me.entryDistance + ' km');
    persist();
    return { ok: true, state: state };
  },

  // 撤销入场确认（仅用于"重新演示入场确认流程"）
  resetEntry() {
    state.me.entryConfirmed = false;
    state.me.entryDistance = '';
    log('撤销入场确认', state.me.name + ' 重新演示入场确认');
    persist();
    return state;
  },

  // 现场补位报名：提交后进入补位池；超额则等待抽取
  submitWalkin() {
    const w = state.walkin;
    w.submitted += 1;
    w.myNo = 'B-' + util.pad(w.submitted);
    // 判定逻辑：报名数 ≤ 空缺 → 全部录取；> 空缺 → 现场抽取
    if (w.submitted <= w.vacancy) {
      w.myStatus = 'admitted';
      log('补位报名', '补位提交 ' + w.myNo + '，未超额直接录取');
    } else {
      w.myStatus = 'waiting';
      log('补位报名', '补位提交 ' + w.myNo + '，已超额进入抽取等待');
    }
    persist();
    return state;
  },

  // 到桌签到（二级签到）：把"我"在当前桌标记为已到
  checkinTable() {
    const me = state.me;
    const t = state.tables.find(function (x) { return x.no === me.tableNo; });
    if (t) {
      const p = t.players.find(function (x) { return x.name === me.name; });
      if (p) p.present = true;
    }
    me.tableCheckedIn = true;
    log('到桌签到', me.name + ' 在 ' + me.tableNo + ' 签到入座');
    persist();
    return state;
  },

  // ================= 裁判端 =================

  // 裁判登录（权限激活）
  refereeLogin(phone) {
    state.referee.loggedIn = true;
    state.referee.phone = phone;
    log('裁判登录', '权限激活成功，账号 ' + state.referee.name);
    persist();
    return state;
  },

  // 检索选手：按 姓名 / 报名编号 / 手机号 模糊匹配
  searchPlayer(kw) {
    kw = (kw || '').trim();
    if (!kw) return state.registrants;
    return state.registrants.filter(function (r) {
      return r.name.indexOf(kw) > -1 ||
        r.regNo.indexOf(kw) > -1 ||
        (r.phone && r.phone.indexOf(kw) > -1);
    });
  },

  // 入场确认补录（工作人员代录，需定位 + 选原因）
  manualEntryConfirm(regNo, reason) {
    state.entry.manual += 1;
    state.entry.absent -= 1;
    log('入场补录', regNo + ' 补录成功，原因：' + reason);
    persist();
    return state;
  },

  // 到桌代录：裁判把某选手标记为已到（无需定位）
  markPresent(tableNo, name) {
    const t = state.tables.find(function (x) { return x.no === tableNo; });
    if (t) {
      const p = t.players.find(function (x) { return x.name === name; });
      if (p) p.present = true;
    }
    log('到桌代录', tableNo + ' 裁判代录 ' + name + ' 到桌');
    persist();
    return state;
  },

  // 录分提交：名次 → 积分 → 更新积分榜 + 我的战绩
  submitScore(tableNo, ranking) {
    const t = state.tables.find(function (x) { return x.no === tableNo; });
    if (!t) return { ok: false, msg: '桌台不存在' };
    const pointsMap = state.config.points;

    ranking.forEach(function (r) {
      const pts = pointsMap[r.rank - 1] || 0;
      // 更新积分榜
      const lb = state.leaderboard.find(function (x) { return x.name === r.name; });
      if (lb) lb.points += pts;
      // 更新桌内名次
      const p = t.players.find(function (x) { return x.name === r.name; });
      if (p) p.rank = r.rank;
      // 如果包含"我"，写入我的战绩
      if (r.name === state.me.name) {
        state.me.points += pts;
        state.myRounds.push({
          round: state.round.current,
          table: tableNo,
          seat: state.me.seat,
          rank: r.rank,
          points: pts
        });
      }
    });

    t.scored = true;
    // 按积分从高到低重排积分榜
    state.leaderboard.sort(function (a, b) { return b.points - a.points; });
    log('计分提交', tableNo + ' 名次录入完成，同步选手端');
    persist();
    return { ok: true, state: state };
  },

  // ================= 运营后台 =================

  // 补位抽取：录入现场摇号种子后执行（演示：让我被抽中）
  runWalkinDraw(seed) {
    const w = state.walkin;
    w.drawDone = true;
    w.seed = seed;
    w.myStatus = 'admitted';
    log('补位抽取', '现场摇号种子「' + seed + '」抽取完成，录取 ' + w.vacancy + ' 人');
    persist();
    return state;
  },

  // 获取操作日志
  getLogs() {
    return state.logs;
  }
};
