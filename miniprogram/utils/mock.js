// utils/mock.js —— 模拟"数据库"里的初始数据
// 概念：真实项目的数据存在后端数据库里，前端通过接口拿到。
// 这里我们把一份"示例快照"写死在这里，store.js 启动时把它当成初始数据读入。
//
// 本快照的时间点：第 2 轮进行中
//   - 我已报名、已中签、已入场确认
//   - 第 1 轮已打完（我第 1 名 +6 分），积分榜为"第 1 轮后"
//   - 第 2 轮桌号已发布：我坐 T-03 座位 2，同桌 3 人已到、我未到（3/4）

module.exports = {
  __v: 1,

  // 赛制参数（对应产品方案第 22 页，全部"后台可配置"）
  config: {
    name: '王者万象棋 S1 外卡赛',
    regLimit: 512,          // 报名上限
    admitCount: 128,        // 抽签录取名额
    perTable: 4,            // 每桌人数
    rounds: 4,              // 轮次数
    points: [6, 4, 2, 1],   // 第 1~4 名的名次积分
    advanceCount: 8,        // 晋级人数
    radius: 5,              // 允许操作半径（公里）
    entryWindow: '开赛前 90 ~ 30 分钟',
    walkinWindowMin: 15,    // 补位报名窗口（分钟）
    walkinConfirmMin: 10,   // 补位录取后入场确认时限（分钟）
    scoreFixMin: 5          // 录分修正时限（分钟）
  },

  // "我"（当前登录选手）—— 演示用一个固定的选手
  me: {
    regNo: 'WC-0871',
    name: '无双·星轨',
    phone: '13800136721',
    idNo: '330106199801011234',
    wechat: 'wxid_star2026',
    qq: '1088123456',
    age: 22,
    status: 'playing',      // 报名状态机：draft/submitted/verified/selected/entry/playing/done（第2轮进行中）
    entryConfirmed: true,   // 是否已完成一级签到（入场确认）
    entryDistance: '0.4',   // 入场确认时距离
    tableCheckedIn: false,  // 是否已完成二级签到（到桌签到）—— 这是接下来要做的步骤
    tableNo: 'T-03',
    seat: 2,
    points: 6,              // 第 1 轮后累计积分
    rank: 1                 // 当前排名
  },

  // 抽签结果
  draw: {
    pool: 512,
    admit: 128,
    seed: 'WC-S1 / 09-12 21:00',
    time: '2026-09-12 21:00:03',
    myResult: '中签'
  },

  // 入场确认看板数字（第一级签到，对应方案第 12 页）
  entry: {
    self: 106,      // 自助扫码确认
    manual: 12,     // 工作人员补录
    absent: 10,     // 未确认（正选）→ 释放到补位池
    walkinAdmitted: 10,
    review: 2       // 定位超范围待复核
  },

  // 现场补位（对应方案第 10/11 页）
  walkin: {
    open: true,
    remainSec: 761,       // 剩余 12:41
    vacancy: 10,          // 空缺名额
    submitted: 37,        // 已提交补位人数
    myNo: '',             // 我的补位编号（提交后生成）
    myStatus: 'idle',     // idle/submitted/waiting/admitted/not_admitted
    seed: '',             // 现场摇号种子
    drawDone: false
  },

  // 轮次
  round: { current: 2, total: 4 },

  // 桌台（第 2 轮）：这里只放有名字的三桌做演示，真实场景是 32 桌
  tables: [
    {
      no: 'T-03', zone: 'A 区', referee: '王', seatDesc: '靠窗第三排',
      players: [
        { name: '青冥客',    seat: 1, present: true,  rank: null },
        { name: '无双·星轨', seat: 2, present: false, rank: null }, // 我，未到桌
        { name: '棋盘上的猫', seat: 3, present: true,  rank: null },
        { name: '长夜未明',  seat: 4, present: true,  rank: null }
      ]
    },
    {
      no: 'T-04', zone: 'B 区', referee: '王', seatDesc: '中间第二排',
      players: [
        { name: '孤舟一叶', seat: 1, present: true, rank: null },
        { name: '白鹿衔花', seat: 2, present: true, rank: null },
        { name: '霜刃',     seat: 3, present: true, rank: null },
        { name: '折柳',     seat: 4, present: true, rank: null }
      ]
    },
    {
      no: 'T-05', zone: 'B 区', referee: '王', seatDesc: '靠门第一排',
      players: [
        { name: '观山海', seat: 1, present: true,  rank: null },
        { name: '拾光',   seat: 2, present: true,  rank: null },
        { name: '江晚吟', seat: 3, present: false, rank: null },
        { name: '沈青梧', seat: 4, present: false, rank: null }
      ]
    }
  ],

  // 积分榜（第 1 轮后）
  leaderboard: [
    { name: '无双·星轨', points: 6 },
    { name: '青冥客',     points: 6 },
    { name: '棋盘上的猫', points: 4 },
    { name: '长夜未明',   points: 4 },
    { name: '孤舟一叶',   points: 2 },
    { name: '白鹿衔花',   points: 2 },
    { name: '霜刃',       points: 1 },
    { name: '折柳',       points: 1 },
    { name: '观山海',     points: 0 },
    { name: '拾光',       points: 0 }
  ],

  // 我的历轮战绩
  myRounds: [
    { round: 1, table: 'T-08', seat: 1, rank: 1, points: 6 }
  ],

  // 裁判（王），名下三张桌台
  referee: {
    loggedIn: true,
    name: '王',
    phone: '13900001234',
    tables: ['T-03', 'T-04', 'T-05']
  },

  // 选手名单（用于裁判检索 + 入场看板）
  registrants: [
    { regNo: 'WC-0871', name: '无双·星轨', phone: '13800136721', idNo: '330106199801011234', status: '已入场', source: '自助确认', distance: '0.4 km' },
    { regNo: 'WC-0852', name: '青冥客',     phone: '13702239876', idNo: '330106199901011111', status: '已入场', source: '自助确认', distance: '0.4 km' },
    { regNo: 'WC-0901', name: '棋盘上的猫', phone: '13611002345', idNo: '330106199802022222', status: '已入场', source: '自助确认', distance: '0.6 km' },
    { regNo: 'WC-0888', name: '长夜未明',   phone: '13588456678', idNo: '330106200001013333', status: '已入场', source: '入场补录', distance: '0.2 km' },
    { regNo: 'WC-0917', name: '孤舟一叶',   phone: '13355667788', idNo: '330106199903014444', status: '待抽取', source: '补位报名', distance: '1.4 km', walkinNo: 'B-0037' },
    { regNo: 'WC-0923', name: '听雨的人',   phone: '13277889900', idNo: '330106199704015555', status: '已拦截', source: '补位报名', distance: '7.8 km' },
    { regNo: 'WC-0844', name: '白鹿衔花',   phone: '13155667788', idNo: '330106199805016666', status: '已入场', source: '自助确认', distance: '0.5 km' },
    { regNo: 'WC-0801', name: '霜刃',       phone: '13033445566', idNo: '330106199906017777', status: '已入场', source: '自助确认', distance: '0.7 km' }
  ],

  // 操作日志（初始为空，之后每个动作都会往里追加）
  logs: []
};
