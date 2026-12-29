// pages/referee-tables/referee-tables.js —— 我的桌台清单
const store = require('../../utils/store.js');

Page({
  data: { referee: {}, tables: [] },

  onShow() {
    this.refresh();
  },

  refresh() {
    const s = store.get();
    const tables = s.tables.map(function (t) {
      return {
        no: t.no,
        zone: t.zone,
        seatDesc: t.seatDesc,
        arrived: t.players.filter(function (p) { return p.present; }).length,
        total: t.players.length,
        scored: !!t.scored
      };
    });
    this.setData({ referee: s.referee, tables: tables });
  },

  // 进入某桌的到桌核验
  goTable(e) {
    wx.navigateTo({ url: '/pages/referee-table/referee-table?no=' + e.currentTarget.dataset.no });
  }
});
