// pages/record/record.js —— 积分榜与我的战绩
const store = require('../../utils/store.js');

Page({
  data: { leaderboard: [], myRounds: [], me: {}, advanceCount: 0 },

  onLoad() {
    this.refresh();
  },

  refresh() {
    const s = store.get();
    // 给积分榜加上排名 + 标记哪一行是"我"
    const leaderboard = s.leaderboard.map(function (x, i) {
      return {
        rank: i + 1,
        name: x.name,
        points: x.points,
        isMe: x.name === s.me.name
      };
    });
    this.setData({
      leaderboard: leaderboard,
      myRounds: s.myRounds,
      me: s.me,
      advanceCount: s.config.advanceCount
    });
  }
});
