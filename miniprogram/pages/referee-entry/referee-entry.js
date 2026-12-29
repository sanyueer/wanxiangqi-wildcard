// pages/referee-entry/referee-entry.js —— 入场确认工作台（检索 + 补录）
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');

Page({
  data: {
    keyword: '',
    results: [],
    selected: null,
    selectedReason: '',
    reasons: ['手机没电', '未装小程序', '扫码失败', '定位授权失败', '其他'],
    entry: {}
  },

  onLoad() {
    this.refresh();
  },

  refresh() {
    this.setData({ entry: store.get().entry });
  },

  onInput(e) { this.setData({ keyword: e.detail.value }); },

  // 检索选手：姓名 / 报名编号 / 手机号
  search() {
    if (!this.data.keyword.trim()) return wx.showToast({ title: '请输入关键词', icon: 'none' });
    const results = store.searchPlayer(this.data.keyword).map(function (r) {
      return {
        regNo: r.regNo,
        name: util.maskName(r.name),
        phone: util.maskPhone(r.phone),
        idTail: r.idNo.slice(-4),
        status: r.status,
        source: r.source,
        distance: r.distance
      };
    });
    this.setData({ results: results, selected: null });
  },

  // 选择要补录的选手
  pick(e) {
    this.setData({ selected: this.data.results[e.currentTarget.dataset.i] });
  },

  // 选择补录原因
  pickReason(e) { this.setData({ selectedReason: e.currentTarget.dataset.v }); },

  // 确认补录（需 5km 定位 + 身份核验）
  confirm() {
    if (!this.data.selected) return wx.showToast({ title: '请先检索并选择选手', icon: 'none' });
    if (!this.data.selectedReason) return wx.showToast({ title: '请选择补录原因', icon: 'none' });
    store.manualEntryConfirm(this.data.selected.regNo, this.data.selectedReason);
    this.refresh();
    wx.showToast({ title: '补录成功', icon: 'success' });
    this.setData({ selected: null, selectedReason: '', keyword: '', results: [] });
  }
});
