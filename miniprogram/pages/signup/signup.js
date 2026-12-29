// pages/signup/signup.js —— 报名三步验证（手机号 → 实名 → 联系方式）
// 学习要点：
//   1. 多步骤表单：用 data.step 控制当前步骤，steps 条展示进度
//   2. input 输入：微信里 input 的输入要手动 bindinput + setData 回写
//   3. 短信验证码倒计时：setInterval 定时器，页面卸载时要清理
const util = require('../../utils/util.js');
const store = require('../../utils/store.js');

Page({
  data: {
    step: 1,                // 1 手机号 / 2 实名 / 3 联系方式
    phone: '13800136721',
    code: '',
    codeText: '获取验证码',
    codeCountdown: 0,
    name: '无双·星轨',
    idNo: '330106199801011234',
    wechat: 'wxid_star2026',
    qq: '1088123456',
    agreed: true,
    done: false,            // 完成后展示回执
    regNo: ''
  },

  onLoad() {
    this.setData({ regNo: store.get().me.regNo });
  },

  // 页面卸载时清理定时器（重要：避免页面关闭后定时器还在跑）
  onUnload() { this._clearTimer(); },

  _clearTimer() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
  },

  // 获取短信验证码（模拟 59s 倒计时）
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

  // 输入回写：data-field 指明写到哪个字段
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  // 勾选协议
  toggleAgree() { this.setData({ agreed: !this.data.agreed }); },

  // 下一步（带字段校验，对应产品方案第 6 页的校验规则）
  next() {
    const s = this.data;
    if (s.step === 1) {
      if (!/^1\d{10}$/.test(s.phone)) return wx.showToast({ title: '手机号格式有误', icon: 'none' });
      if (s.code.length !== 6) return wx.showToast({ title: '请输入 6 位验证码', icon: 'none' });
    }
    if (s.step === 2) {
      if (!s.name || s.name.length < 2) return wx.showToast({ title: '请输入真实姓名', icon: 'none' });
      if (!/^\d{17}[\dXx]$/.test(s.idNo)) return wx.showToast({ title: '身份证号格式有误', icon: 'none' });
    }
    this.setData({ step: s.step + 1 });
  },

  // 提交报名
  submit() {
    const s = this.data;
    if (!s.wechat && !s.qq) return wx.showToast({ title: '微信/QQ 至少填一项', icon: 'none' });
    if (!s.agreed) return wx.showToast({ title: '请先同意赛事规程与隐私政策', icon: 'none' });
    // 调"后端接口"：校验通过、入库、写日志
    store.submitSignup({ phone: s.phone, name: s.name, idNo: s.idNo, wechat: s.wechat, qq: s.qq });
    this.setData({ done: true });
  },

  // 开启抽签结果提醒（演示订阅）
  subscribe() {
    wx.showToast({ title: '已订阅抽签结果提醒（模拟）', icon: 'success' });
  }
});
