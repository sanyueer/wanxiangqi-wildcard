// main.go —— 程序入口：初始化存储、注册路由、启动 HTTP 服务
// 概念：main 函数是 Go 程序的启动点。这里用标准库 net/http 起一个服务，
// 用 http.ServeMux 做路由（Go 1.22+ 支持 "方法 路径" 这种写法）。

package main

import (
	"flag"
	"log"
	"net/http"
)

func main() {
	// 命令行参数：监听地址、数据文件路径（例如 -addr :9090 -data ./data.json）
	addr := flag.String("addr", ":8080", "监听地址")
	dataFile := flag.String("data", "data.json", "数据文件路径")
	flag.Parse()

	// 初始化存储：首次运行会用内置种子生成 data.json
	store, err := NewStore(*dataFile)
	if err != nil {
		log.Fatalf("初始化数据失败: %v", err)
	}
	srv := &Server{store: store}

	mux := http.NewServeMux()

	// 状态与重置
	mux.HandleFunc("GET /api/state", srv.handleState)
	mux.HandleFunc("POST /api/reset", srv.handleReset)

	// 选手端
	mux.HandleFunc("POST /api/signup", srv.handleSignup)
	mux.HandleFunc("POST /api/draw", srv.handleDraw)
	mux.HandleFunc("POST /api/entry/confirm", srv.handleEntryConfirm)
	mux.HandleFunc("POST /api/entry/reset", srv.handleEntryReset)
	mux.HandleFunc("POST /api/walkin", srv.handleWalkin)
	mux.HandleFunc("POST /api/table/checkin", srv.handleTableCheckin)

	// 裁判端
	mux.HandleFunc("POST /api/referee/login", srv.handleRefereeLogin)
	mux.HandleFunc("GET /api/referee/search", srv.handleRefereeSearch)
	mux.HandleFunc("POST /api/referee/entry", srv.handleManualEntry)
	mux.HandleFunc("POST /api/referee/present", srv.handleMarkPresent)
	mux.HandleFunc("POST /api/referee/score", srv.handleScore)

	// 运营后台
	mux.HandleFunc("POST /api/admin/walkin-draw", srv.handleWalkinDraw)
	mux.HandleFunc("GET /api/logs", srv.handleLogs)

	// 根路径：返回服务说明
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{
			"service": "王者万象棋 S1 外卡赛 Go 后端",
			"docs":    "见 server/README.md",
		})
	})

	log.Printf("王者万象棋外卡赛 Go 后端已启动，监听 http://localhost%s", *addr)
	if err := http.ListenAndServe(*addr, withCORS(mux)); err != nil {
		log.Fatal(err)
	}
}

// withCORS 简单的跨域中间件（方便用浏览器/其他前端调试；小程序 wx.request 不受 CORS 限制）
func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
