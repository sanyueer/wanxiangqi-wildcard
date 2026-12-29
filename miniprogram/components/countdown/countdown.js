// components/countdown/countdown.js —— 倒计时组件
// 概念：自定义组件是可复用的"页面零件"。
//   - properties：组件对外暴露的入参（父页面传进来的值）
//   - triggerEvent：组件向父页面"发射事件"（类似回调）
//   - lifetimes：组件的生命周期（挂载/销毁时做初始化与清理）
//
// 用法示例（在任意页面 WXML 里）：
//   <countdown seconds="{{192}}" bind:end="onCountdownEnd" />

Component({
  properties: {
    // 剩余秒数（父页面传入）
    seconds: { type: Number, value: 0 },
    // 数字颜色（默认橙色，强调倒计时）
    color: { type: String, value: '#FF9900' }
  },

  data: {
    text: '00:00'
  },

  lifetimes: {
    // 组件挂载到页面时启动倒计时
    attached() { this.start(); },
    // 组件销毁时清理定时器，避免内存泄漏
    detached() { this.stop(); }
  },

  observers: {
    // 当父页面改变 seconds 时，重新开始倒计时
    'seconds': function () { this.start(); }
  },

  methods: {
    // 开始倒计时
    start() {
      this.stop();
      let s = this.properties.seconds;
      if (!s || s <= 0) return;

      const tick = () => {
        s -= 1;
        if (s <= 0) {
          this.setData({ text: '00:00' });
          this.stop();
          this.triggerEvent('end'); // 倒计时结束，通知父页面
          return;
        }
        this.setData({ text: this.fmt(s) });
        this._timer = setTimeout(tick, 1000);
      };

      this.setData({ text: this.fmt(s) });
      this._timer = setTimeout(tick, 1000);
    },

    // 秒 → mm:ss
    fmt(sec) {
      const m = Math.floor(sec / 60);
      const ss = sec % 60;
      return (m < 10 ? '0' : '') + m + ':' + (ss < 10 ? '0' : '') + ss;
    },

    // 清理定时器
    stop() {
      if (this._timer) {
        clearTimeout(this._timer);
        this._timer = null;
      }
    }
  }
});
