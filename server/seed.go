// seed.go —— 初始数据（对应前端 miniprogram/utils/mock.js）
// 概念：真实项目里数据存在数据库；这里作为"首次运行时写入的数据文件"。
//
// 本快照的时间点：第 2 轮进行中
//   - 我已报名、已中签、已入场确认
//   - 第 1 轮已打完（我第 1 名 +6 分），积分榜为"第 1 轮后"
//   - 第 2 轮桌号已发布：我坐 T-03 座位 2，同桌 3 人已到、我未到（3/4）

package main

func seedState() *State {
	return &State{
		Config: Config{
			Name:             "王者万象棋 S1 外卡赛",
			RegLimit:         512,
			AdmitCount:       128,
			PerTable:         4,
			Rounds:           4,
			Points:           []int{6, 4, 2, 1},
			AdvanceCount:     8,
			Radius:           5,
			EntryWindow:      "开赛前 90 ~ 30 分钟",
			WalkinWindowMin:  15,
			WalkinConfirmMin: 10,
			ScoreFixMin:      5,
		},

		Me: Player{
			RegNo:          "WC-0871",
			Name:           "无双·星轨",
			Phone:          "13800136721",
			IdNo:           "330106199801011234",
			Wechat:         "wxid_star2026",
			QQ:             "1088123456",
			Age:            22,
			Status:         "playing",
			EntryConfirmed: true,
			EntryDistance:  "0.4",
			TableCheckedIn: false, // 接下来要做的步骤：到桌签到
			TableNo:        "T-03",
			Seat:           2,
			Points:         6,
			Rank:           1,
		},

		Draw: Draw{
			Pool:     512,
			Admit:    128,
			Seed:     "WC-S1 / 09-12 21:00",
			Time:     "2026-09-12 21:00:03",
			MyResult: "中签",
		},

		Entry: Entry{
			Self:           106,
			Manual:         12,
			Absent:         10,
			WalkinAdmitted: 10,
			Review:         2,
		},

		Walkin: Walkin{
			Open:      true,
			RemainSec: 761, // 12:41
			Vacancy:   10,
			Submitted: 37,
			MyStatus:  "idle",
			DrawDone:  false,
		},

		Round: Round{Current: 2, Total: 4},

		Tables: []Table{
			{
				No: "T-03", Zone: "A 区", Referee: "王", SeatDesc: "靠窗第三排",
				Players: []TablePlayer{
					{Name: "青冥客", Seat: 1, Present: true},
					{Name: "无双·星轨", Seat: 2, Present: false}, // 我，未到桌
					{Name: "棋盘上的猫", Seat: 3, Present: true},
					{Name: "长夜未明", Seat: 4, Present: true},
				},
			},
			{
				No: "T-04", Zone: "B 区", Referee: "王", SeatDesc: "中间第二排",
				Players: []TablePlayer{
					{Name: "孤舟一叶", Seat: 1, Present: true},
					{Name: "白鹿衔花", Seat: 2, Present: true},
					{Name: "霜刃", Seat: 3, Present: true},
					{Name: "折柳", Seat: 4, Present: true},
				},
			},
			{
				No: "T-05", Zone: "B 区", Referee: "王", SeatDesc: "靠门第一排",
				Players: []TablePlayer{
					{Name: "观山海", Seat: 1, Present: true},
					{Name: "拾光", Seat: 2, Present: true},
					{Name: "江晚吟", Seat: 3, Present: false},
					{Name: "沈青梧", Seat: 4, Present: false},
				},
			},
		},

		Leaderboard: []LBEntry{
			{Name: "无双·星轨", Points: 6},
			{Name: "青冥客", Points: 6},
			{Name: "棋盘上的猫", Points: 4},
			{Name: "长夜未明", Points: 4},
			{Name: "孤舟一叶", Points: 2},
			{Name: "白鹿衔花", Points: 2},
			{Name: "霜刃", Points: 1},
			{Name: "折柳", Points: 1},
			{Name: "观山海", Points: 0},
			{Name: "拾光", Points: 0},
		},

		MyRounds: []MyRound{
			{Round: 1, Table: "T-08", Seat: 1, Rank: 1, Points: 6},
		},

		Referee: Referee{
			LoggedIn: true,
			Name:     "王",
			Phone:    "13900001234",
			Tables:   []string{"T-03", "T-04", "T-05"},
		},

		Registrants: []Registrant{
			{RegNo: "WC-0871", Name: "无双·星轨", Phone: "13800136721", IdNo: "330106199801011234", Status: "已入场", Source: "自助确认", Distance: "0.4 km"},
			{RegNo: "WC-0852", Name: "青冥客", Phone: "13702239876", IdNo: "330106199901011111", Status: "已入场", Source: "自助确认", Distance: "0.4 km"},
			{RegNo: "WC-0901", Name: "棋盘上的猫", Phone: "13611002345", IdNo: "330106199802022222", Status: "已入场", Source: "自助确认", Distance: "0.6 km"},
			{RegNo: "WC-0888", Name: "长夜未明", Phone: "13588456678", IdNo: "330106200001013333", Status: "已入场", Source: "入场补录", Distance: "0.2 km"},
			{RegNo: "WC-0917", Name: "孤舟一叶", Phone: "13355667788", IdNo: "330106199903014444", Status: "待抽取", Source: "补位报名", Distance: "1.4 km", WalkinNo: "B-0037"},
			{RegNo: "WC-0923", Name: "听雨的人", Phone: "13277889900", IdNo: "330106199704015555", Status: "已拦截", Source: "补位报名", Distance: "7.8 km"},
			{RegNo: "WC-0844", Name: "白鹿衔花", Phone: "13155667788", IdNo: "330106199805016666", Status: "已入场", Source: "自助确认", Distance: "0.5 km"},
			{RegNo: "WC-0801", Name: "霜刃", Phone: "13033445566", IdNo: "330106199906017777", Status: "已入场", Source: "自助确认", Distance: "0.7 km"},
		},

		Logs: []LogEntry{},
	}
}
