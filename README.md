# 王者万象棋 S1 外卡赛 · 小程序学习原型

一个**原生微信小程序**学习项目，把《王者万象棋 S1 外卡赛小程序产品方案》里的核心流程做成可运行、可点通的演示：**报名 → 抽签 → 入场确认 → 现场补位 → 排桌 → 到桌签到 → 计分 → 积分晋级**。

> 本项目**零后端**：用本地缓存模拟数据库，用一个 `store` 模块模拟后端接口，方便你专注学习原生小程序的**页面 / 组件 / 数据绑定 / 模块化**，跑通全流程后再接真实后端。
>
> 已附带一个用 **Go 标准库**实现的真实后端（`server/` 目录，见 [`server/README.md`](server/README.md)），可把 `store.js` 替换成 `wx.request` 调用。

---

## 一、如何运行

> 💡 **不想装开发者工具？** 直接双击项目根目录的 [`preview.html`](preview.html)，用浏览器即可预览全部页面并点通全流程（无需上传、无需微信环境）。

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。
2. 打开工具 → **导入项目**，目录选择本项目根目录 `wanxiangqi-wildcard`。
3. AppID 选 **测试号**（项目已配置 `touristappid`），点击确定即可编译运行。
4. 左侧模拟器里就能看到「赛事首页」，右上角切换 **选手端 / 裁判端 / 运营后台** 三个视角。

> 提示：本项目用模拟定位替代了 `wx.getLocation`，因此**无需真机、无需真实定位权限**即可跑通入场确认与补位报名。

---

## 二、目录结构（先看懂骨架）

```
wanxiangqi-wildcard/
├── project.config.json     # 微信开发者工具的项目配置（AppID、编译设置）
├── sitemap.json            # 微信搜索索引配置（可忽略）
└── miniprogram/            # 小程序代码根目录（miniprogramRoot）
    ├── app.json            # 全局配置：注册了哪些页面、导航栏颜色、权限声明
    ├── app.js              # 入口：App() 启动时执行一次，保存全局数据
    ├── app.wxss            # 全局样式（设计系统：卡片/按钮/标签等公共类）
    ├── components/
    │   └── countdown/      # 自定义组件：倒计时
    ├── utils/
    │   ├── util.js         # 工具函数（补零、脱敏、时间戳、模拟定位）
    │   ├── mock.js         # "数据库"里的初始数据（示例快照）
    │   └── store.js        # 模拟后端服务层（校验 + 改数据 + 写日志）
    └── pages/              # 13 个页面，每个页面 4 个文件
        ├── index/          # 赛事首页（状态中枢 + 角色切换）
        ├── rules/          # 赛事规程与积分规则
        ├── signup/         # 报名三步验证
        ├── draw/           # 抽签结果
        ├── entry/          # 入场确认（一级签到）
        ├── walkin/         # 现场补位报名 + 结果
        ├── table/          # 我的桌号 + 到桌签到（二级签到）
        ├── record/         # 积分榜与战绩
        ├── referee-login/  # 裁判权限激活
        ├── referee-entry/  # 入场确认工作台（检索+补录）
        ├── referee-tables/ # 我的桌台清单
        ├── referee-table/  # 到桌核验 + 录入名次
        └── admin/          # 运营后台（tab 切换 5 模块）
```

### 一个页面为什么有 4 个文件？

| 文件 | 作用 |
|------|------|
| `xxx.js`   | 页面逻辑：数据、事件处理函数（对应"控制器"） |
| `xxx.wxml` | 页面结构：类似 HTML，但用的是 `view`/`text` 等标签 |
| `xxx.wxss` | 页面样式：只对本页面生效（`app.wxss` 才对全局生效） |
| `xxx.json` | 页面配置：如导航栏标题 |

---

## 三、核心概念速览（结合代码看）

### 1. 页面注册与路由
`app.json` 里的 `pages` 数组就是"页面清单"，**第一项是启动页**。跳转用：
```js
wx.navigateTo({ url: '/pages/signup/signup' }); // 打开新页面（可返回）
```

### 2. 数据绑定与 setData
WXML 里用 `{{ 变量 }}` 显示数据；改数据**必须**用 `this.setData()`，视图才会刷新：
```js
this.setData({ step: 2 });   // 改了 step，页面上 {{step}} 的地方会跟着变
```

### 3. 事件绑定
`bindtap="方法名"` 绑定点击，`data-*` 传参数，事件里用 `e.currentTarget.dataset` 读取：
```xml
<view bindtap="go" data-url="/pages/draw/draw">抽签结果</view>
```
```js
go(e) { wx.navigateTo({ url: e.currentTarget.dataset.url }); }
```

### 4. 列表渲染与条件渲染
```xml
<view wx:for="{{entries}}" wx:key="url">...</view>   <!-- 循环 -->
<view wx:if="{{role==='player'}}">选手端</view>      <!-- 条件 -->
```

### 5. 模块化（require）
工具和"后端"都拆成独立模块，页面 `require` 引入即可复用：
```js
const store = require('../../utils/store.js');   // 模拟后端
const util  = require('../../utils/util.js');    // 工具函数
```

### 6. 自定义组件（components/countdown）
一个可复用的"页面零件"：对外暴露 `seconds`、`color` 属性，倒计时结束通过 `triggerEvent('end')` 通知父页面。在任意页面直接写：
```xml
<countdown seconds="{{192}}" bind:end="onEnd" />
```

### 7. 全局数据（getApp().globalData）
跨页面共享的数据放在 `app.js` 的 `globalData`，任意页面用 `getApp().globalData.role` 读取。本项目用它保存"当前演示角色"。

---

## 四、重点：`utils/store.js` 如何"模拟后端"

真实小程序前后端分离：页面 → `wx.request` → 后端 API → 数据库。
本项目把这条链路折叠成一个模块，让前端也能跑通全流程：

| 真实后端概念 | 本项目对应 |
|--------------|-----------|
| 数据库       | `wx.setStorageSync` 本地缓存 |
| 后端接口     | `store.submitSignup()` 等方法 |
| 操作日志/留痕 | `store.js` 里的 `log()` |

所以"以后接真实后端"只需：把 `store.xxx()` 替换成 `wx.request({ url, data })`，**页面代码基本不动**——这就是"服务层隔离"的价值。建议你重点读 `utils/store.js` 的注释。

---

## 五、建议的体验顺序（把全流程点一遍）

1. **选手端**（默认视角）
   - 首页看「我的报名单」→ 点「赛事报名」走三步表单 → 提交回执
   - 「抽签结果」→ 点"查看我的抽签结果"
   - 「入场确认」→ 点"读取定位"→ "确认参赛"
   - 「现场补位」→ "提交补位报名" → 看"等待抽取"
   - 「我的桌号」→ 点"扫桌码到桌签到"
2. **裁判端**（首页右上角切到"裁判端"）
   - 「我的桌台清单」→ 点 T-03 → "代录到桌"把长夜未明补到 → "到齐开始比赛"
   - 「录入名次」→ 点选选手 → 点 1/2/3/4 名次键 → 提交 → 二次确认 → 回执
3. **运营后台**（切到"运营后台"）
   - 「现场调度」看板 → 「补位抽取」点"执行抽取" → 「日志」看全流程留痕
4. 回到**选手端**「积分战绩」，能看到裁判刚录的分已同步到积分榜。

> 任何时刻点首页底部「重置演示数据」即可回到初始快照反复练习。

---

## 六、产品方案 ↔ 本项目对应关系

| 产品方案章节 | 对应页面 / 模块 |
|-------------|----------------|
| 报名验证（手机+实名+联系方式） | `pages/signup` |
| 抽签录取 | `pages/draw` |
| 两级签到（入场确认 + 到桌签到） | `pages/entry` + `pages/table` |
| 现场补位（扫码报名 + 超额抽取） | `pages/walkin`（报名与结果同一页） + 运营后台"补位抽取" |
| 分组排桌与桌号引导 | `pages/table` + 运营后台"现场调度" |
| 裁判端与计分 | `pages/referee-*` |
| 积分晋级与运营后台 | `pages/record` + `pages/admin` |
| 5km 定位校验 | `pages/entry`（用 `utils/util.js` 的 `getMockLocation` 模拟） |

---

## 七、下一步：把它变成"真的"

1. **接真实后端**：把 `store.xxx()` 换成 `wx.request`，后端用微信云开发或自建服务。
2. **真实定位**：把 `util.getMockLocation()` 换成 `wx.getLocation({ type:'gcj02' })`，配合场馆坐标算距离。
3. **扫码**：把"扫桌码"换成 `wx.scanCode({})`。
4. **实名二要素**：接入实名核验接口；**订阅消息**：用 `wx.requestSubscribeMessage` 替代模拟订阅。
5. **运营后台**：方案里的完整后台通常是 Web 管理端，可另做 H5 或复用云开发控制台。

---

## 八、常见问题

- **编译报错 `component not found`**：确认 `app.json` 的 `usingComponents` 已全局注册 countdown。
- **点了没反应**：多半是 WXML 里 `bindtap` 的方法名和 JS 里不一致，对照检查。
- **数据没刷新**：检查是否忘记 `setData`，或是否在 `onShow` 里重新读取了 store。
- **想彻底清空**：开发者工具「清除缓存」→「清除数据缓存」，再重新编译。

祝学习顺利，边点边看代码注释，进步最快 🚀
