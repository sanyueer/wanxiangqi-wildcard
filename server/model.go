// model.go —— 数据模型
// 概念：用 Go 的 struct 定义"数据长什么样"。
// 每个字段后面的 `json:"..."` 叫 struct tag，指定序列化/反序列化时 JSON 里的键名。
// 这些结构体与前端的 miniprogram/utils/mock.js 一一对应。

package main

// Config 赛制参数（对应产品方案第 22 页，全部后台可配置）
type Config struct {
	Name             string  `json:"name"`
	RegLimit         int     `json:"regLimit"`         // 报名上限
	AdmitCount       int     `json:"admitCount"`       // 抽签录取名额
	PerTable         int     `json:"perTable"`         // 每桌人数
	Rounds           int     `json:"rounds"`           // 轮次数
	Points           []int   `json:"points"`           // 第 1~4 名积分
	AdvanceCount     int     `json:"advanceCount"`     // 晋级人数
	Radius           float64 `json:"radius"`           // 允许操作半径（公里）
	EntryWindow      string  `json:"entryWindow"`      // 入场确认时间窗
	WalkinWindowMin  int     `json:"walkinWindowMin"`  // 补位报名窗口（分钟）
	WalkinConfirmMin int     `json:"walkinConfirmMin"` // 补位录取后入场确认时限
	ScoreFixMin      int     `json:"scoreFixMin"`      // 录分修正时限
}

// Player "我"（当前选手）
type Player struct {
	RegNo          string `json:"regNo"`
	Name           string `json:"name"`
	Phone          string `json:"phone"`
	IdNo           string `json:"idNo"`
	Wechat         string `json:"wechat"`
	QQ             string `json:"qq"`
	Age            int    `json:"age"`
	Status         string `json:"status"` // 状态机：draft/submitted/verified/selected/entry/playing/done
	EntryConfirmed bool   `json:"entryConfirmed"`
	EntryDistance  string `json:"entryDistance"`
	TableCheckedIn bool   `json:"tableCheckedIn"`
	TableNo        string `json:"tableNo"`
	Seat           int    `json:"seat"`
	Points         int    `json:"points"`
	Rank           int    `json:"rank"`
}

// Draw 抽签结果
type Draw struct {
	Pool     int    `json:"pool"`
	Admit    int    `json:"admit"`
	Seed     string `json:"seed"`
	Time     string `json:"time"`
	MyResult string `json:"myResult"`
}

// Entry 入场确认看板数字（一级签到）
type Entry struct {
	Self           int `json:"self"`           // 自助扫码确认
	Manual         int `json:"manual"`         // 工作人员补录
	Absent         int `json:"absent"`         // 未确认（正选）
	WalkinAdmitted int `json:"walkinAdmitted"` // 补位录取入场
	Review         int `json:"review"`         // 定位超范围待复核
}

// Walkin 现场补位
type Walkin struct {
	Open      bool   `json:"open"`
	RemainSec int    `json:"remainSec"`
	Vacancy   int    `json:"vacancy"`
	Submitted int    `json:"submitted"`
	MyNo      string `json:"myNo"`
	MyStatus  string `json:"myStatus"` // idle/submitted/waiting/admitted/not_admitted
	Seed      string `json:"seed"`
	DrawDone  bool   `json:"drawDone"`
}

// Round 轮次
type Round struct {
	Current int `json:"current"`
	Total   int `json:"total"`
}

// TablePlayer 桌内选手
type TablePlayer struct {
	Name    string `json:"name"`
	Seat    int    `json:"seat"`
	Present bool   `json:"present"` // 是否已到桌
	Rank    int    `json:"rank"`    // 名次（0 表示未录分）
}

// Table 桌台
type Table struct {
	No       string        `json:"no"`
	Zone     string        `json:"zone"`
	Referee  string        `json:"referee"`
	SeatDesc string        `json:"seatDesc"`
	Players  []TablePlayer `json:"players"`
	Scored   bool          `json:"scored"`
}

// LBEntry 积分榜条目
type LBEntry struct {
	Name   string `json:"name"`
	Points int    `json:"points"`
}

// MyRound 我的历轮战绩
type MyRound struct {
	Round  int    `json:"round"`
	Table  string `json:"table"`
	Seat   int    `json:"seat"`
	Rank   int    `json:"rank"`
	Points int    `json:"points"`
}

// Referee 裁判
type Referee struct {
	LoggedIn bool     `json:"loggedIn"`
	Name     string   `json:"name"`
	Phone    string   `json:"phone"`
	Tables   []string `json:"tables"`
}

// Registrant 报名者（用于裁判检索 + 入场看板）
type Registrant struct {
	RegNo    string `json:"regNo"`
	Name     string `json:"name"`
	Phone    string `json:"phone"`
	IdNo     string `json:"idNo"`
	Status   string `json:"status"`
	Source   string `json:"source"`
	Distance string `json:"distance"`
	WalkinNo string `json:"walkinNo"`
}

// LogEntry 操作日志
type LogEntry struct {
	Time   string `json:"time"`
	Action string `json:"action"`
	Detail string `json:"detail"`
}

// State 整个"数据库"的快照
type State struct {
	Config      Config       `json:"config"`
	Me          Player       `json:"me"`
	Draw        Draw         `json:"draw"`
	Entry       Entry        `json:"entry"`
	Walkin      Walkin       `json:"walkin"`
	Round       Round        `json:"round"`
	Tables      []Table      `json:"tables"`
	Leaderboard []LBEntry    `json:"leaderboard"`
	MyRounds    []MyRound    `json:"myRounds"`
	Referee     Referee      `json:"referee"`
	Registrants []Registrant `json:"registrants"`
	Logs        []LogEntry   `json:"logs"`
}

// ============ 请求体结构（HTTP 层用） ============

// SignupRequest 报名提交
type SignupRequest struct {
	Phone  string `json:"phone"`
	Name   string `json:"name"`
	IdNo   string `json:"idNo"`
	Wechat string `json:"wechat"`
	QQ     string `json:"qq"`
}

// EntryConfirmRequest 入场确认
type EntryConfirmRequest struct {
	DistanceKm float64 `json:"distanceKm"`
}

// RefereeLoginRequest 裁判登录
type RefereeLoginRequest struct {
	Phone string `json:"phone"`
}

// ManualEntryRequest 入场补录
type ManualEntryRequest struct {
	RegNo  string `json:"regNo"`
	Reason string `json:"reason"`
}

// MarkPresentRequest 到桌代录
type MarkPresentRequest struct {
	TableNo string `json:"tableNo"`
	Name    string `json:"name"`
}

// RankItem 名次条目
type RankItem struct {
	Name string `json:"name"`
	Rank int    `json:"rank"`
}

// ScoreRequest 录分提交
type ScoreRequest struct {
	TableNo string     `json:"tableNo"`
	Ranking []RankItem `json:"ranking"`
}

// WalkinDrawRequest 补位抽取
type WalkinDrawRequest struct {
	Seed string `json:"seed"`
}
