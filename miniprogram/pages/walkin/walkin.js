// pages/walkin/walkin.js —— 现场补位报名 + 结果（合并为一页，按状态切换）
const store = require('../../utils/store.js');

Page({
  data: { walkin: {}, myStatusText: '', statusClass: '' },

  onShow() { this.refresh(); },

  refresh() {
    const w = store.get().walkin;
    const text = { idle: '未提交', submitted: '已提交', waiting: '等待抽取', admitted: '已录取', not_admitted: '未录取' };
    this.setData({
      walkin: w,
      myStatusText: text[w.myStatus] || '',
      statusClass: w.myStatus
    });
  },

  // 提交补位报名（已提交则只显示结果）
  submit() {
    if (this.data.walkin.myStatus !== 'idle') return;
    store.submitWalkin();
    this.refresh();
  },

  // 录取后限时入场确认
  confirmEntry() {
    wx.showToast({ title: '入场确认完成（模拟）', icon: 'success' });
  },

  viewRules() {
    wx.navigateTo({ url: '/pages/rules/rules' });
  }
});
