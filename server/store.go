// store.go —— 存储层：JSON 文件持久化 + 并发锁 + 业务方法
// ============================================================
// 概念（对照前端 store.js）：
//   - State 存在内存里，每次修改后序列化成 JSON 写回磁盘 → 模拟"数据库"
//   - sync.RWMutex 保护并发读写 → HTTP 服务是多 goroutine 并发的，必须加锁
//   - 每个方法 = 一个"后端接口"：校验 + 改数据 + 写日志 + 落盘
// ============================================================

package main

import (
	"encoding/json"
	"fmt"
	"os"
	"sort"
	"strings"
	"sync"
	"time"
)

// Store 保存内存状态与数据文件路径
type Store struct {
	mu    sync.RWMutex
	state *State
	path  string
}

// NewStore 加载数据文件；文件不存在或损坏时用内置种子重建
func NewStore(path string) (*Store, error) {
	s := &Store{path: path}
	if err := s.load(); err != nil {
		return nil, err
	}
	return s, nil
}

// load 从磁盘读 JSON；失败则回退到种子数据并落盘
func (s *Store) load() error {
	b, err := os.ReadFile(s.path)
	if err != nil {
		s.state = seedState()
		return s.save()
	}
	var st State
	if err := json.Unmarshal(b, &st); err != nil {
		s.state = seedState()
		return s.save()
	}
	s.state = &st
	return nil
}

// save 把当前状态序列化为缩进 JSON 写回磁盘（模拟"写库"）
func (s *Store) save() error {
	b, err := json.MarshalIndent(s.state, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(s.path, b, 0644)
}

// deepCopy 深拷贝一份状态，避免把内部数据直接暴露给调用方
func deepCopy(src State) State {
	b, err := json.Marshal(src)
	if err != nil {
		return src
	}
	var dst State
	_ = json.Unmarshal(b, &dst)
	return dst
}

// log 在最前面插入一条操作日志（对应方案的"全量留痕"）
func (s *Store) log(action, detail string) {
	e := LogEntry{Time: time.Now().Format("2006-01-02 15:04:05"), Action: action, Detail: detail}
	s.state.Logs = append([]LogEntry{e}, s.state.Logs...)
}

// pad 补零：7 -> "07"
func pad(n int) string {
	return fmt.Sprintf("%02d", n)
}

// ================= 只读 =================

// Snapshot 返回完整状态快照（只读）
func (s *Store) Snapshot() State {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return deepCopy(*s.state)
}

// GetLogs 返回操作日志
func (s *Store) GetLogs() []LogEntry {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return append([]LogEntry{}, s.state.Logs...)
}

// SearchPlayer 按 姓名 / 报名编号 / 手机号 模糊检索
func (s *Store) SearchPlayer(kw string) []Registrant {
	s.mu.RLock()
	defer s.mu.RUnlock()
	kw = strings.TrimSpace(kw)
	if kw == "" {
		return append([]Registrant{}, s.state.Registrants...)
	}
	var out []Registrant
	for _, r := range s.state.Registrants {
		if strings.Contains(r.Name, kw) || strings.Contains(r.RegNo, kw) || strings.Contains(r.Phone, kw) {
			out = append(out, r)
		}
	}
	return out
}

// ================= 选手端 =================

// SubmitSignup 报名提交：三要素校验通过后入库
func (s *Store) SubmitSignup(req SignupRequest) State {
	s.mu.Lock()
	defer s.mu.Unlock()
	me := &s.state.Me
	me.Phone = req.Phone
	me.Name = req.Name
	me.IdNo = req.IdNo
	me.Wechat = req.Wechat
	me.QQ = req.QQ
	me.Status = "verified" // 状态机推进：草稿 → 已提交 → 验证通过
	s.log("报名提交", "三要素验证通过，报名编号 "+me.RegNo)
	_ = s.save()
	return deepCopy(*s.state)
}

// GetDrawResult 查看抽签结果（守卫：只有"待抽签"才推进状态）
func (s *Store) GetDrawResult() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.state.Me.Status == "verified" {
		s.state.Me.Status = "selected"
		s.log("抽签", s.state.Me.Name+" 已中签，进入开赛名单")
		_ = s.save()
	}
	return deepCopy(*s.state)
}

// ConfirmEntry 入场确认（一级签到）：校验定位是否在允许半径内
func (s *Store) ConfirmEntry(distanceKm float64) (State, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	me := &s.state.Me
	if me.EntryConfirmed {
		return deepCopy(*s.state), nil // 已确认，幂等返回
	}
	if distanceKm > s.state.Config.Radius {
		return State{}, fmt.Errorf("距离场馆 %.1f km，超出 %.0f km，请到场馆附近再操作", distanceKm, s.state.Config.Radius)
	}
	me.EntryConfirmed = true
	me.EntryDistance = fmt.Sprintf("%.1f", distanceKm)
	me.Status = "entry"
	s.state.Entry.Self++
	s.state.Entry.Absent--
	s.log("入场确认", me.Name+" 扫码确认参赛，距离 "+me.EntryDistance+" km")
	_ = s.save()
	return deepCopy(*s.state), nil
}

// ResetEntry 撤销入场确认（用于重新演示）
func (s *Store) ResetEntry() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.Me.EntryConfirmed = false
	s.state.Me.EntryDistance = ""
	s.log("撤销入场确认", s.state.Me.Name+" 重新演示入场确认")
	_ = s.save()
	return deepCopy(*s.state)
}

// SubmitWalkin 现场补位报名：超额则进入等待抽取
func (s *Store) SubmitWalkin() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	w := &s.state.Walkin
	w.Submitted++
	w.MyNo = "B-" + pad(w.Submitted)
	if w.Submitted <= w.Vacancy {
		w.MyStatus = "admitted"
		s.log("补位报名", "补位提交 "+w.MyNo+"，未超额直接录取")
	} else {
		w.MyStatus = "waiting"
		s.log("补位报名", "补位提交 "+w.MyNo+"，已超额进入抽取等待")
	}
	_ = s.save()
	return deepCopy(*s.state)
}

// CheckinTable 到桌签到（二级签到）：把"我"在当前桌标记为已到
func (s *Store) CheckinTable() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	me := &s.state.Me
	for i := range s.state.Tables {
		t := &s.state.Tables[i]
		if t.No == me.TableNo {
			for j := range t.Players {
				if t.Players[j].Name == me.Name {
					t.Players[j].Present = true
				}
			}
		}
	}
	me.TableCheckedIn = true
	s.log("到桌签到", me.Name+" 在 "+me.TableNo+" 签到入座")
	_ = s.save()
	return deepCopy(*s.state)
}

// ================= 裁判端 =================

// RefereeLogin 裁判登录（权限激活）
func (s *Store) RefereeLogin(phone string) State {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.Referee.LoggedIn = true
	s.state.Referee.Phone = phone
	s.log("裁判登录", "权限激活成功，账号 "+s.state.Referee.Name)
	_ = s.save()
	return deepCopy(*s.state)
}

// ManualEntryConfirm 入场确认补录（工作人员代录）
func (s *Store) ManualEntryConfirm(regNo, reason string) State {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state.Entry.Manual++
	s.state.Entry.Absent--
	s.log("入场补录", regNo+" 补录成功，原因："+reason)
	_ = s.save()
	return deepCopy(*s.state)
}

// MarkPresent 到桌代录：裁判把某选手标记为已到（无需定位）
func (s *Store) MarkPresent(tableNo, name string) State {
	s.mu.Lock()
	defer s.mu.Unlock()
	for i := range s.state.Tables {
		t := &s.state.Tables[i]
		if t.No == tableNo {
			for j := range t.Players {
				if t.Players[j].Name == name {
					t.Players[j].Present = true
				}
			}
		}
	}
	s.log("到桌代录", tableNo+" 裁判代录 "+name+" 到桌")
	_ = s.save()
	return deepCopy(*s.state)
}

// SubmitScore 录分提交：名次 → 积分 → 更新积分榜 + 我的战绩
func (s *Store) SubmitScore(tableNo string, ranking []RankItem) (State, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	var table *Table
	for i := range s.state.Tables {
		if s.state.Tables[i].No == tableNo {
			table = &s.state.Tables[i]
			break
		}
	}
	if table == nil {
		return State{}, fmt.Errorf("桌台不存在")
	}

	pointsMap := s.state.Config.Points
	for _, r := range ranking {
		pts := 0
		if r.Rank >= 1 && r.Rank <= len(pointsMap) {
			pts = pointsMap[r.Rank-1]
		}
		// 更新积分榜
		for i := range s.state.Leaderboard {
			if s.state.Leaderboard[i].Name == r.Name {
				s.state.Leaderboard[i].Points += pts
			}
		}
		// 更新桌内名次
		for j := range table.Players {
			if table.Players[j].Name == r.Name {
				table.Players[j].Rank = r.Rank
			}
		}
		// 如果包含"我"，写入我的战绩
		if r.Name == s.state.Me.Name {
			s.state.Me.Points += pts
			s.state.MyRounds = append(s.state.MyRounds, MyRound{
				Round:  s.state.Round.Current,
				Table:  tableNo,
				Seat:   s.state.Me.Seat,
				Rank:   r.Rank,
				Points: pts,
			})
		}
	}

	table.Scored = true
	// 按积分从高到低重排积分榜
	sort.Slice(s.state.Leaderboard, func(i, j int) bool {
		return s.state.Leaderboard[i].Points > s.state.Leaderboard[j].Points
	})
	s.log("计分提交", tableNo+" 名次录入完成，同步选手端")
	_ = s.save()
	return deepCopy(*s.state), nil
}

// ================= 运营后台 =================

// RunWalkinDraw 补位抽取：录入现场摇号种子后执行
func (s *Store) RunWalkinDraw(seed string) State {
	s.mu.Lock()
	defer s.mu.Unlock()
	w := &s.state.Walkin
	w.DrawDone = true
	w.Seed = seed
	w.MyStatus = "admitted"
	s.log("补位抽取", "现场摇号种子「"+seed+"」抽取完成，录取 "+fmt.Sprintf("%d", w.Vacancy)+" 人")
	_ = s.save()
	return deepCopy(*s.state)
}

// Reset 重置演示数据
func (s *Store) Reset() State {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.state = seedState()
	_ = s.save()
	return deepCopy(*s.state)
}
