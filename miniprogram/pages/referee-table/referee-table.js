// pages/referee-table/referee-table.js —— 到桌核验 + 录入名次（合并为一页）
// 流程：核验(代录到桌) → 到齐开始 → 点选名次 → 二次确认 → 回执
const store = require('../../utils/store.js');

Page({
  data: {
    no: '',
    table: null, arrived: 0, total: 0,
    step: 'checkin',   // checkin 核验 / select 选名次 / confirm 确认 / done 回执
    view: [], rankButtons: [], selected: '', confirmList: [], fixMin: 5
  },

  onLoad(options) {
    this.no = options.no || 'T-03';
    this.ranking = {};
    this.refresh();
  },

  refresh() {
    const s = store.get();
    const no = this.no;
    const t = s.tables.find((x) => x.no === no);
    if (!t) return;
    this.players = t.players;
    this.pointsMap = s.config.points;
    this.setData({
      no: no, table: t,
      arrived: t.players.filter((p) => p.present).length,
      total: t.players.length,
      fixMin: s.config.scoreFixMin
    });
    this.render();
  },

  // 代录到桌（无需定位）
  markPresent(e) {
    store.markPresent(this.no, e.currentTarget.dataset.name);
    this.refresh();
  },

  // 到齐，开始比赛 → 进入录分
  start() {
    if (this.data.arrived < this.data.total) {
      return wx.showToast({ title: '尚未到齐（' + this.data.arrived + '/' + this.data.total + '）', icon: 'none' });
    }
    this.ranking = {};
    this.setData({ step: 'select', selected: '' });
    this.render();
  },

  hasRank(n) {
    for (const k in this.ranking) { if (this.ranking[k] === n) return true; }
    return false;
  },

  render() {
    const view = this.players.map((p) => ({ name: p.name, seat: p.seat, rank: this.ranking[p.name] || 0 }));
    const rankButtons = [1, 2, 3, 4].map((n) => ({ n: n, taken: this.hasRank(n) }));
    this.setData({ view: view, rankButtons: rankButtons });
  },

  // 点选选手
  select(e) { this.setData({ selected: e.currentTarget.dataset.name }); },

  // 点名次键位，指派给当前选中选手
  assign(e) {
    const rank = e.currentTarget.dataset.rank;
    const sel = this.data.selected;
    if (!sel) return wx.showToast({ title: '请先点选选手', icon: 'none' });
    const next = {};
    for (const name in this.ranking) {
      if (name === sel) continue;           // 移除该选手旧名次
      if (this.ranking[name] === rank) continue; // 移除占用该名次的人
      next[name] = this.ranking[name];
    }
    next[sel] = rank;
    this.ranking = next;
    this.setData({ selected: '' });
    this.render();
  },

  // 提交 → 二次确认
  submit() {
    if (Object.keys(this.ranking).length !== this.players.length) {
      return wx.showToast({ title: '名次未填满', icon: 'none' });
    }
    const confirmList = this.players.map((p) => ({
      name: p.name, rank: this.ranking[p.name], points: this.pointsMap[this.ranking[p.name] - 1]
    }));
    this.setData({ step: 'confirm', confirmList: confirmList });
  },

  back() { this.setData({ step: 'select' }); },

  confirmSubmit() {
    const list = this.data.confirmList.map((x) => ({ name: x.name, rank: x.rank }));
    store.submitScore(this.no, list);
    this.setData({ step: 'done' });
  },

  report() { wx.showToast({ title: '异常已上报（模拟）', icon: 'none' }); }
});
