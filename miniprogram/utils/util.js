// utils/util.js —— 通用工具函数
// 概念：把"纯逻辑、无界面"的小函数集中放在这里，任何页面都能 require 复用。

// 补零：把 7 变成 '07'，常用于时间/编号格式化
function pad(n) {
  return (n < 10 ? '0' : '') + n;
}

// 手机号脱敏：13800136721 → 138****6721
function maskPhone(p) {
  if (!p || p.length < 7) return p;
  return p.slice(0, 3) + '****' + p.slice(-4);
}

// 姓名脱敏：陈星轨 → 陈**
function maskName(name) {
  if (!name) return '';
  return name[0] + '**';
}

// 当前时间字符串，例如 "2026-09-12 21:00:03"（用于操作日志）
function now() {
  const d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
    ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}

// 模拟定位：学习原型里用它替代真实的 wx.getLocation，避免依赖真实设备/权限。
// 真实代码应写成：
//   wx.getLocation({ type: 'gcj02', success(res) { const { latitude, longitude } = res; } })
function getMockLocation() {
  return {
    lat: 30.2501,
    lng: 120.1500,
    distanceKm: 0.3,  // 距离场馆 0.3 公里（在允许范围内）
    inRange: true     // 是否在"允许操作半径"内
  };
}

module.exports = { pad, maskPhone, maskName, now, getMockLocation };
