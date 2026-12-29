// pages/index/index.js —— 赛事首页（状态路由中枢）
// 概念：首页是"总入口"。onShow 在每次页面显示时都会执行（返回本页也会触发），
// 所以用它来刷新最新数据，保证从别的页面回来时状态是新的。

const app = getApp();
const store = require('../../utils/store.js');
const util = require('../../utils/util.js');

Page({
  data: {
    role: 'player',       // 当前演示角色
    me: {},               // 当前选手（脱敏后的展示字段）
    statusText: '',       // 状态中文文案
    round: {},            // 当前轮次
    nextHint: '',         // 下一步提示
    entries: []           // 全流程入口列表
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const s = store.get();
    const me = s.me;

    // 状态 → 中文文案（状态机，对应产品方案第 5 页）
    const statusMap = {
      draft: '草稿',
      submitted: '已提交',
      verified: '验证通过 · 待抽签',
      selected: '已中签',
      entry: '已入场确认',
      playing: '参赛中',
      done: '已完赛'
    };

    // 下一步提示：快照里我尚未到桌签到，所以引导"到桌签到"
    let nextHint = '';
    if (!me.tableCheckedIn) {
      nextHint = '第 ' + s.round.current + ' 轮 · 下一步：到桌签到（T-' + me.tableNo.replace('T-', '') + ' 座位 ' + me.seat + '）';
    } else {
      nextHint = '已到桌，等待同桌到齐开局';
    }

    this.setData({
      role: app.globalData.role,
      me: {
        regNo: me.regNo,
        name: util.maskName(me.name),
        phone: util.maskPhone(me.phone),
        points: me.points,
        rank: me.rank
      },
      statusText: statusMap[me.status] || me.status,
      round: s.round,
      nextHint: nextHint,
      entries: [
        { icon: '📝', title: '赛事报名', desc: '手机号 + 实名 + 联系方式', url: '/pages/signup/signup' },
        { icon: '🎯', title: '抽签结果', desc: '可验证随机抽取与公示', url: '/pages/draw/draw' },
        { icon: '📍', title: '入场确认', desc: '一级签到 · 5km 定位校验', url: '/pages/entry/entry' },
        { icon: '🎫', title: '现场补位', desc: '扫码报名 + 超额现场抽取', url: '/pages/walkin/walkin' },
        { icon: '🪑', title: '我的桌号', desc: '二级签到 · 扫桌码到桌', url: '/pages/table/table' },
        { icon: '🏆', title: '积分战绩', desc: '实时积分榜 + 历轮成绩', url: '/pages/record/record' }
      ]
    });
  },

  // 切换演示角色
  switchRole(e) {
    app.globalData.role = e.currentTarget.dataset.role;
    this.refresh();
  },

  // 通用跳转
  go(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },

  // 重置演示数据（反复练习用）
  reset() {
    wx.showModal({
      title: '重置演示数据',
      content: '将清空所有操作，恢复到初始快照（第 2 轮进行中）。确定吗？',
      success: (res) => {
        if (res.confirm) {
          store.reset();
          app.globalData.role = 'player';
          this.refresh();
          wx.showToast({ title: '已重置', icon: 'success' });
        }
      }
    });
  }
});
