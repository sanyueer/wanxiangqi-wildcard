# 王者万象棋 S1 外卡赛 · Go 后端

用 Go 标准库（`net/http` + `encoding/json` + 文件读写）实现的外卡赛后端服务，把小程序里原本"模拟后端"的 `miniprogram/utils/store.js` 用真正的 HTTP 服务替换掉。

**零第三方依赖**：不需要 `go get` 任何包，`go run` 即可启动。

---

## 一、运行

需要 **Go 1.22+**（用了标准库新版路由写法）。

```bash
cd server
go run .            # 启动，默认监听 :8080，数据存到 data.json
```

或编译成可执行文件再运行：

```bash
go build -o wxq-server.exe .
./wxq-server.exe -addr :8080 -data data.json
```

首次启动会自动生成 `data.json`（内置种子数据，对应 mock.js 的"第 2 轮进行中"快照）。想恢复初始状态，删掉 `data.json` 重启，或调用 `POST /api/reset`。

启动后浏览器打开 `http://localhost:8080/api/state` 即可看到完整 JSON 状态。

---

## 二、目录结构

```
server/
├── go.mod        # 模块定义（无第三方依赖）
├── main.go       # 入口：注册路由、启动服务、CORS 中间件
├── model.go      # 数据模型：struct 定义 + json tag
├── seed.go       # 初始数据（对应 mock.js）
├── store.go      # 存储层：JSON 落盘 + 并发锁 + 业务方法（对应 store.js）
├── handlers.go   # HTTP 处理器：每个接口一个 handler
└── data.json     # 运行时数据（自动生成）
```

---

## 三、API 文档

统一约定：成功返回 `{"ok":true,"data":...}`，失败返回 `{"ok":false,"message":"..."}`（HTTP 400）。

| 方法 | 路径 | 说明 | 请求体 |
|------|------|------|--------|
| GET  | `/api/state` | 完整状态快照 | — |
| POST | `/api/reset` | 重置演示数据 | — |
| POST | `/api/signup` | 报名提交 | `{phone,name,idNo,wechat,qq}` |
| POST | `/api/draw` | 查看抽签结果 | — |
| POST | `/api/entry/confirm` | 入场确认（校验定位） | `{distanceKm}` |
| POST | `/api/entry/reset` | 撤销入场确认 | — |
| POST | `/api/walkin` | 现场补位报名 | — |
| POST | `/api/table/checkin` | 到桌签到 | — |
| POST | `/api/referee/login` | 裁判登录 | `{phone}` |
| GET  | `/api/referee/search?kw=` | 检索选手 | — |
| POST | `/api/referee/entry` | 入场补录 | `{regNo,reason}` |
| POST | `/api/referee/present` | 到桌代录 | `{tableNo,name}` |
| POST | `/api/referee/score` | 录分提交 | `{tableNo,ranking:[{name,rank}]}` |
| POST | `/api/admin/walkin-draw` | 补位抽取 | `{seed}` |
| GET  | `/api/logs` | 操作日志 | — |

### curl 示例

```bash
# 查看状态
curl http://localhost:8080/api/state

# 入场确认（距离 0.3km，在 5km 内 → 成功）
curl -X POST http://localhost:8080/api/entry/confirm -d '{"distanceKm":0.3}'

# 超范围（7.8km → 拒绝）
curl -X POST http://localhost:8080/api/entry/confirm -d '{"distanceKm":7.8}'

# 到桌签到
curl -X POST http://localhost:8080/api/table/checkin

# 裁判录分：T-03 第 1 名青冥客、第 2 名无双·星轨……
curl -X POST http://localhost:8080/api/referee/score \
  -d '{"tableNo":"T-03","ranking":[{"name":"青冥客","rank":1},{"name":"无双·星轨","rank":2},{"name":"棋盘上的猫","rank":3},{"name":"长夜未明","rank":4}]}'

# 补位抽取
curl -X POST http://localhost:8080/api/admin/walkin-draw -d '{"seed":"8-2-5"}'
```

---

## 四、如何接到小程序前端

小程序页面目前 `require('../../utils/store.js')` 直接读本地 mock。改成真实后端时：

1. 把 `store.js` 里每个方法改造成 `wx.request` 调用（URL 换成 `http://localhost:8080/api/...`）。
2. 示例（报名提交）：

```js
// 原来的写法
// store.submitSignup({ phone, name, idNo, wechat, qq });

// 接 Go 后端后的写法
wx.request({
  url: 'http://localhost:8080/api/signup',
  method: 'POST',
  data: { phone, name, idNo, wechat, qq },
  success(res) { console.log(res.data); }   // {ok:true, data:{...state}}
});
```

3. 页面数据来源从 `store.get()` 换成 `GET /api/state` 的返回。

> 注意：
> - **开发者工具**里已关闭域名校验（`project.config.json` 的 `urlCheck:false`），`http://localhost:8080` 可直接访问。
> - **真机预览**需要用局域网 IP（如 `http://192.168.x.x:8080`），且正式发布必须配置 HTTPS 合法域名。

---

## 五、与 store.js 的对应关系

| 前端 store.js 方法 | Go store.go 方法 | 接口 |
|--------------------|------------------|------|
| `submitSignup()` | `SubmitSignup()` | POST /api/signup |
| `getDrawResult()` | `GetDrawResult()` | POST /api/draw |
| `confirmEntry()` | `ConfirmEntry()` | POST /api/entry/confirm |
| `resetEntry()` | `ResetEntry()` | POST /api/entry/reset |
| `submitWalkin()` | `SubmitWalkin()` | POST /api/walkin |
| `checkinTable()` | `CheckinTable()` | POST /api/table/checkin |
| `refereeLogin()` | `RefereeLogin()` | POST /api/referee/login |
| `searchPlayer()` | `SearchPlayer()` | GET /api/referee/search |
| `manualEntryConfirm()` | `ManualEntryConfirm()` | POST /api/referee/entry |
| `markPresent()` | `MarkPresent()` | POST /api/referee/present |
| `submitScore()` | `SubmitScore()` | POST /api/referee/score |
| `runWalkinDraw()` | `RunWalkinDraw()` | POST /api/admin/walkin-draw |
| `get()` / 本地缓存 | `Snapshot()` / JSON 文件 | GET /api/state |

---

## 六、Go 学习要点（对照代码看）

1. **struct + json tag**（`model.go`）：字段后的 `` `json:"name"` `` 决定 JSON 键名，`encoding/json` 自动完成序列化/反序列化。
2. **并发安全**（`store.go`）：HTTP 每个请求是一个 goroutine，用 `sync.RWMutex` 保护共享的 `state`；写用 `Lock`，读用 `RLock`。
3. **持久化**（`store.go` 的 `save/load`）：`json.MarshalIndent` 写缩进 JSON，`os.ReadFile/WriteFile` 读写磁盘——这就是最简单的"数据库"。
4. **HTTP 服务**（`main.go` + `handlers.go`）：`http.ServeMux` 路由（`GET /api/state` 这种"方法+路径"写法是 Go 1.22 新特性），handler 签名固定为 `func(w http.ResponseWriter, r *http.Request)`。
5. **中间件**（`main.go` 的 `withCORS`）：把一个 `http.Handler` 包一层返回新的 `http.Handler`，是 Go Web 最常见的横切关注点写法。
6. **错误处理**：Go 没有异常，靠返回 `(值, error)` 逐层向上传递，`ConfirmEntry`/`SubmitScore` 里的 `fmt.Errorf` 就是例子。

---

## 七、下一步

- 把 `store.js` 换成 `wx.request`，让小程序真正连上这个 Go 后端。
- 用 `database/sql` + SQLite/MySQL 替换 JSON 文件存储。
- 加鉴权（登录态 token）、参数校验（报名字段规则）、分页等生产级能力。
