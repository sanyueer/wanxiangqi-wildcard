// pages/rules/rules.js —— 赛事规程与积分规则
const store = require('../../utils/store.js');

Page({
  data: { config: {} },
  onLoad() {
    // 从"后端"读取赛制配置（对应产品方案第 22 页的可配置参数）
    this.setData({ config: store.get().config });
  }
});
