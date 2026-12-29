// pages/entry/entry.js —— 入场确认（一级签到）
// 学习要点：定位校验。真实代码用 wx.getLocation 拿经纬度，
// 再与场馆坐标算距离，这里用 util.getMockLocation() 模拟。
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');

Page({
  data: {
    config: {},
    name: '',
    idTail: '',
    confirmed: false,
    entryDistance: '',
    loc: null,
    inRange: false
  },

  onLoad() {
    const s = store.get();
    this.setData({
      config: s.config,
      name: util.maskName(s.me.name),
      idTail: s.me.idNo.slice(-4),
      confirmed: s.me.entryConfirmed,
      entryDistance: s.me.entryDistance
    });
  },

  // 读取定位（模拟）
  locate() {
    const loc = util.getMockLocation();
    this.setData({ loc: loc, inRange: loc.inRange });
  },

  // 确认参赛
  confirm() {
    const loc = this.data.loc;
    if (!loc) return wx.showToast({ title: '请先读取定位', icon: 'none' });
    const r = store.confirmEntry(loc);
    if (r.ok) {
      this.setData({ confirmed: true, entryDistance: loc.distanceKm.toFixed(1) });
      wx.showToast({ title: '入场确认成功', icon: 'success' });
    } else {
      wx.showToast({ title: r.msg, icon: 'none' });
    }
  },

  // 重新演示入场确认流程（回到"未确认"状态）
  replay() {
    store.resetEntry();
    this.setData({ confirmed: false, loc: null, inRange: false, entryDistance: '' });
  }
});
