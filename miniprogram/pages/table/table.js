// pages/table/table.js —— 我的桌号 + 到桌签到（二级签到）
const store = require('../../utils/store.js');

Page({
  data: {
    me: {}, table: null, opponents: [],
    checkedIn: false, arrived: 0, total: 0, countdown: 192
  },

  onLoad() {
    this.refresh();
  },

  refresh() {
    const s = store.get();
    const me = s.me;
    const table = s.tables.find(function (t) { return t.no === me.tableNo; });
    const opponents = table.players.filter(function (p) { return p.name !== me.name; });
    this.setData({
      me: me,
      table: table,
      opponents: opponents,
      checkedIn: me.tableCheckedIn,
      arrived: table.players.filter(function (p) { return p.present; }).length,
      total: table.players.length
    });
  },

  // 到桌签到
  checkin() {
    store.checkinTable();
    this.refresh();
    wx.showToast({ title: '到桌签到成功', icon: 'success' });
  },

  // 倒计时结束（演示）
  onEnd() {
    wx.showToast({ title: '开局倒计时结束', icon: 'none' });
  },

  viewMap() {
    wx.showToast({ title: '场地地图（演示）', icon: 'none' });
  }
});
