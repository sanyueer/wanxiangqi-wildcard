// pages/admin/admin.js —— 运营后台（tab 切换 5 个模块）
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');

Page({
  data: {
    tab: 'dispatch',   // config 赛制配置 | list 名单 | dispatch 现场调度 | walkin 补位抽取 | logs 日志
    config: {},
    entry: {},
    walkin: {},
    registrants: [],
    tables: [],
    logs: [],
    stats: {}
  },

  onShow() { this.refresh(); },

  switchTab(e) { this.setData({ tab: e.currentTarget.dataset.tab }); },

  refresh() {
    const s = store.get();
    this.setData({
      config: s.config,
      entry: s.entry,
      walkin: s.walkin,
      registrants: s.registrants.map(function (r) {
        return {
          regNo: r.regNo,
          name: util.maskName(r.name),
          source: r.source,
          distance: r.distance,
          status: r.status,
          walkinNo: r.walkinNo || ''
        };
      }),
      tables: s.tables.map(function (t) {
        return {
          no: t.no,
          zone: t.zone,
          arrived: t.players.filter(function (p) { return p.present; }).length,
          total: t.players.length
        };
      }),
      logs: s.logs,
      stats: {
        entry: s.entry.self + s.entry.manual,
        manual: s.entry.manual,
        absent: s.entry.absent,
        walkin: s.walkin.submitted
      }
    });
  },

  // 执行补位抽取（录入现场摇号种子）
  runDraw() {
    store.runWalkinDraw('8-2-5');
    this.refresh();
    wx.showToast({ title: '补位抽取完成', icon: 'success' });
  },

  reset() {
    wx.showModal({
      title: '重置演示数据',
      content: '恢复初始快照（第 2 轮进行中）？',
      success: (res) => {
        if (res.confirm) { store.reset(); this.refresh(); }
      }
    });
  }
});
