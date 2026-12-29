// pages/referee-login/referee-login.js —— 裁判/工作人员权限激活
const store = require('../../utils/store.js');

Page({
  data: {
    phone: '13900001234',
    code: '',
    codeText: '获取验证码',
    codeCountdown: 0,
    loggedIn: false
  },

  onLoad() {
    this.setData({ loggedIn: store.get().referee.loggedIn });
  },

  onUnload() { this._clearTimer(); },
  _clearTimer() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  },

  getCode() {
    if (this.data.codeCountdown > 0) return;
    this.setData({ codeCountdown: 59, codeText: '59s' });
    this._timer = setInterval(() => {
      let s = this.data.codeCountdown - 1;
      if (s <= 0) {
        this._clearTimer();
        this.setData({ codeCountdown: 0, codeText: '重新获取' });
      } else {
        this.setData({ codeCountdown: s, codeText: s + 's' });
      }
    }, 1000);
    wx.showToast({ title: '验证码已发送（模拟）', icon: 'none' });
  },

  onInput(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
  },

  go(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },

  login() {
    if (!/^1\d{10}$/.test(this.data.phone)) return wx.showToast({ title: '手机号格式有误', icon: 'none' });
    if (this.data.code.length !== 6) return wx.showToast({ title: '请输入 6 位验证码', icon: 'none' });
    store.refereeLogin(this.data.phone);
    this.setData({ loggedIn: true });
    wx.showToast({ title: '权限激活成功', icon: 'success' });
  }
});
