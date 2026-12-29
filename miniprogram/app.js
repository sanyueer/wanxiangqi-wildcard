// app.js —— 小程序入口文件
// 概念：App() 是整个小程序最先执行的函数，只在启动时跑一次。
// 它的职责：初始化全局状态、提供所有页面都能共享的数据。

const store = require('./utils/store.js');

App({
  // globalData 是"全局共享数据"：任何页面里通过 getApp().globalData 都能读到。
  // 用它来保存跨页面都要用的东西（这里保存"当前演示角色"）。
  globalData: {
    // role 决定当前以哪个身份演示：
    //   'player'   → 选手端（默认）
    //   'referee'  → 裁判/工作人员端
    //   'admin'    → 运营后台
    role: 'player'
  },

  onLaunch() {
    // 启动时初始化"模拟后端"：从本地缓存读数据，首次运行时写入示例数据。
    // 学习提示：真实项目里这里会做「登录态检查」「版本更新检查」等。
    store.init();
  }
});
