// handlers.go —— HTTP 处理器
// 概念：每个 handler 对应一个接口，负责"解析请求 → 调 store → 返回 JSON"。
// 这是标准的 Go Web 服务写法：http.ResponseWriter 写响应，*http.Request 读请求。

package main

import (
	"encoding/json"
	"net/http"
)

// Server 持有存储层，所有 handler 挂在它上面（便于注入依赖、也便于测试）
type Server struct {
	store *Store
}

// ApiResp 统一响应结构
type ApiResp struct {
	OK      bool        `json:"ok"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
}

// writeJSON 统一输出 JSON 响应
func writeJSON(w http.ResponseWriter, status int, v interface{}) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// readJSON 解析 JSON 请求体
func readJSON(r *http.Request, v interface{}) error {
	return json.NewDecoder(r.Body).Decode(v)
}

// badRequest 统一返回 400 错误
func badRequest(w http.ResponseWriter, msg string) {
	writeJSON(w, http.StatusBadRequest, ApiResp{OK: false, Message: msg})
}

// ================= 状态与重置 =================

// GET /api/state 完整状态快照
func (s *Server) handleState(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, s.store.Snapshot())
}

// POST /api/reset 重置演示数据
func (s *Server) handleReset(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Message: "已重置", Data: s.store.Reset()})
}

// ================= 选手端 =================

// POST /api/signup 报名提交
func (s *Server) handleSignup(w http.ResponseWriter, r *http.Request) {
	var req SignupRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.SubmitSignup(req)})
}

// POST /api/draw 查看抽签结果
func (s *Server) handleDraw(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.GetDrawResult()})
}

// POST /api/entry/confirm 入场确认（校验定位距离）
func (s *Server) handleEntryConfirm(w http.ResponseWriter, r *http.Request) {
	var req EntryConfirmRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	state, err := s.store.ConfirmEntry(req.DistanceKm)
	if err != nil {
		badRequest(w, err.Error()); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: state})
}

// POST /api/entry/reset 撤销入场确认（重新演示）
func (s *Server) handleEntryReset(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.ResetEntry()})
}

// POST /api/walkin 现场补位报名
func (s *Server) handleWalkin(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.SubmitWalkin()})
}

// POST /api/table/checkin 到桌签到（二级签到）
func (s *Server) handleTableCheckin(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.CheckinTable()})
}

// ================= 裁判端 =================

// POST /api/referee/login 裁判登录
func (s *Server) handleRefereeLogin(w http.ResponseWriter, r *http.Request) {
	var req RefereeLoginRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.RefereeLogin(req.Phone)})
}

// GET /api/referee/search?kw=xxx 检索选手
func (s *Server) handleRefereeSearch(w http.ResponseWriter, r *http.Request) {
	kw := r.URL.Query().Get("kw")
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.SearchPlayer(kw)})
}

// POST /api/referee/entry 入场补录
func (s *Server) handleManualEntry(w http.ResponseWriter, r *http.Request) {
	var req ManualEntryRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.ManualEntryConfirm(req.RegNo, req.Reason)})
}

// POST /api/referee/present 到桌代录
func (s *Server) handleMarkPresent(w http.ResponseWriter, r *http.Request) {
	var req MarkPresentRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.MarkPresent(req.TableNo, req.Name)})
}

// POST /api/referee/score 录分提交
func (s *Server) handleScore(w http.ResponseWriter, r *http.Request) {
	var req ScoreRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	state, err := s.store.SubmitScore(req.TableNo, req.Ranking)
	if err != nil {
		badRequest(w, err.Error()); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: state})
}

// ================= 运营后台 =================

// POST /api/admin/walkin-draw 补位抽取
func (s *Server) handleWalkinDraw(w http.ResponseWriter, r *http.Request) {
	var req WalkinDrawRequest
	if err := readJSON(r, &req); err != nil {
		badRequest(w, "请求体解析失败"); return
	}
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.RunWalkinDraw(req.Seed)})
}

// GET /api/logs 操作日志
func (s *Server) handleLogs(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, ApiResp{OK: true, Data: s.store.GetLogs()})
}
