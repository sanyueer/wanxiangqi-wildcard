// pages/draw/draw.js —— 抽签结果与公示
const store = require('../../utils/store.js');

Page({
  data: { draw: {}, myResult: '' },

  onLoad() {
    this.refresh();
  },

  refresh() {
    const s = store.get();
    this.setData({ draw: s.draw, myResult: s.draw.myResult });
  },

  // 查看我的结果（演示：把状态推进到"已中签"）
  checkResult() {
    store.getDrawResult();
    this.refresh();
  }
});
