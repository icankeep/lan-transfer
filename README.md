# ⚡ LAN Transfer

> **English** | [中文](#中文文档)

Browser-based LAN file & text transfer — no app installation needed. Run it once on your desktop, then any device on the same network (Windows, macOS, iPhone, Android) can connect instantly via browser.

![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

## Features

| | |
|---|---|
| 📤 **File Transfer** | Drag-and-drop, click to browse, or paste screenshots (Ctrl+V), with real-time progress bar |
| 📥 **Download** | One-click download; non-ASCII filenames handled via RFC 5987 encoding |
| 🖼️ **Preview** | Inline image thumbnails with lightbox viewer; PDFs open in the browser natively |
| 📋 **Text Sharing** | Share clipboard text / URLs across devices with a one-click Copy button |
| ⚡ **Real-time Sync** | WebSocket-powered — any upload or deletion instantly appears on all connected clients |
| 📷 **QR Code** | Scan with your phone camera to connect immediately, no typing needed |
| 📱 **Mobile-ready** | Responsive layout, ≥44px touch targets, tested on iOS Safari |
| 🖥️ **System Tray** | Windows EXE runs silently in the background with a tray icon |
| 📦 **Zero Install** | Standalone Windows EXE — no Python or runtime required |

## Quick Start

**Requirements:** Python 3.10+

```bash
git clone https://github.com/icankeep/lan-transfer.git
cd lan-transfer
pip install -r requirements.txt
python -m server.main
```

Open `http://localhost:8765`. Your LAN IP and QR code are shown in the header.

### Windows EXE

Download `LanTransfer.exe` from [Releases](../../releases) — double-click to run. A system tray icon appears; right-click to open the browser or quit.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `LAN_TRANSFER_PORT` | `8765` | Server port |
| `LAN_TRANSFER_MAX_SIZE` | `524288000` (500 MB) | Max upload size in bytes |

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/files/upload` | Upload files (multipart) |
| `GET` | `/api/files` | List files (`?sort=newest\|oldest\|name\|size`) |
| `GET` | `/api/files/{id}/download` | Download file |
| `GET` | `/api/files/{id}/preview` | Inline preview (images & PDFs) |
| `DELETE` | `/api/files/{id}` | Delete file |
| `POST` | `/api/text` | Share text snippet |
| `GET` | `/api/text` | List snippets |
| `DELETE` | `/api/text/{id}` | Delete snippet |
| `GET` | `/api/info` | Server IP, port, base64 QR PNG |
| `WS` | `/ws` | Real-time event stream |

Interactive docs available at `http://localhost:8765/docs` when the server is running.

---

## 中文文档

> 基于浏览器的局域网文件传输工具，无需安装任何 App。在桌面机器上启动一次，同局域网内的任意设备（Windows、macOS、iPhone、Android）即可通过浏览器直接访问。

---

## 目录

- [功能特性](#功能特性)
- [快速开始](#快速开始)
- [使用说明](#使用说明)
- [配置项](#配置项)
- [编译 Windows EXE](#编译-windows-exe)
- [开机自启](#开机自启)
- [WSL2 网络说明](#wsl2-网络说明)
- [技术实现](#技术实现)
- [项目结构](#项目结构)
- [API 文档](#api-文档)
- [依赖清单](#依赖清单)
- [License](#license)

---

## 功能特性

| 功能 | 说明 |
|------|------|
| 📤 文件上传 | 拖拽、点击选择、粘贴截图（Ctrl+V）三种方式，带实时进度条 |
| 📥 文件下载 | 点击即下载，支持中文等非 ASCII 文件名（RFC 5987 编码） |
| 🖼️ 文件预览 | 图片缩略图 + 灯箱查看器；PDF 在浏览器原生查看器中打开 |
| 📋 文字分享 | 跨设备共享剪贴板文本/链接，一键复制 |
| ⚡ 实时同步 | 基于 WebSocket，任一设备的操作即时同步到所有在线客户端 |
| 📷 QR 码连接 | 服务端生成二维码，手机扫码直接打开，无需手动输入 IP |
| 📱 移动端适配 | 响应式布局，触控目标 ≥44px，兼容 iOS Safari |
| 🖥️ 系统托盘 | Windows EXE 版带托盘图标，后台静默运行，右键快速访问 |
| 📦 零依赖运行 | Windows 独立 EXE，无需安装 Python 或任何运行时 |

---

## 快速开始

### 方式一：源码运行

**环境要求：** Python 3.10+

```bash
git clone https://github.com/icankeep/lan-transfer.git
cd lan-transfer
pip install -r requirements.txt
python -m server.main
```

启动后控制台输出：

```
  LAN Transfer running at:
  Local:   http://localhost:8765
  Network: http://192.168.1.x:8765

  Scan QR code at http://192.168.1.x:8765 to connect from mobile
```

浏览器打开 `http://localhost:8765`，页面头部显示局域网 IP 和 QR 码。

### 方式二：Windows EXE

从 [Releases](../../releases) 下载 `LanTransfer.exe`，双击运行即可。

- 无需安装 Python 或任何依赖
- 启动后系统托盘出现图标
- 右键托盘图标 → **Open** 打开浏览器，**Quit** 退出

---

## 使用说明

### 文件传输

1. 在任意设备浏览器打开 `http://<局域网IP>:8765`（或扫描 QR 码）
2. 上传文件：
   - **拖拽**文件到投放区
   - **点击**投放区选择文件
   - **Ctrl+V / Cmd+V** 粘贴截图
3. 上传进度实时显示，完成后自动出现在文件网格
4. 文件操作按钮：`⬇` 下载 · `👁` 预览 · `🗑` 删除
5. 所有在线设备同步更新，无需刷新页面

### 文字分享

1. 切换到 **Text** 标签页
2. 输入或粘贴文字，点击 **Share**（或 Ctrl+Enter 快捷发送）
3. 所有在线设备实时看到新内容，点击 **Copy** 一键复制到剪贴板

> 注意：由于局域网为 HTTP 非 HTTPS 环境，复制功能自动降级使用 `execCommand('copy')` 兼容方案，各平台均可正常使用。

### QR 码

点击页面右上角 **QR Code** 按钮，弹出可扫描的二维码弹窗，手机摄像头扫描后直接进入传输页面。

### 文件排序

文件列表支持四种排序方式：最新 / 最旧 / 文件名 / 文件大小，通过下拉菜单切换。

---

## 配置项

通过环境变量调整行为，无需修改代码：

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `LAN_TRANSFER_PORT` | `8765` | 监听端口 |
| `LAN_TRANSFER_MAX_SIZE` | `524288000`（500 MB）| 单文件最大上传大小（字节） |

示例：

```bash
LAN_TRANSFER_PORT=9000 LAN_TRANSFER_MAX_SIZE=1073741824 python -m server.main
```

---

## 编译 Windows EXE

在 Windows 机器上（或 WSL 内可访问 Windows Python 时）执行：

```bash
# 安装编译依赖
pip install pyinstaller pystray

# 编译（约 1 分钟）
pyinstaller lan_transfer.spec --clean --noconfirm

# 输出文件
dist/LanTransfer.exe
```

编译特性：
- `console=False`：无黑色命令行窗口，完全后台运行
- 运行日志写入系统临时目录 `<tempdir>/lan-transfer/server.log`
- 错误日志写入系统临时目录 `<tempdir>/lan-transfer/error.log`
- 上传文件存储在系统临时目录 `<tempdir>/lan-transfer/uploads/`
- `static/` 目录完整打包进 exe，单文件分发

---

## 开机自启

### 方法一：启动文件夹（简单）

将 `LanTransfer.exe` 复制到 Windows 启动文件夹：

```
%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\
```

快速打开：按 `Win+R`，输入 `shell:startup`。

### 方法二：任务计划程序（推荐）

以管理员权限运行：

```cmd
schtasks /create /tn "LanTransfer" /tr "C:\path\to\LanTransfer.exe" /sc onlogon /rl highest /f
```

优点：可以高权限运行，避免防火墙弹窗。

---

## WSL2 网络说明

WSL2 默认使用独立虚拟网卡，IP 与宿主机不同，局域网其他设备无法直接访问 WSL 内的服务。解决方案：

### 方案 A：镜像网络模式（推荐，WSL 2.0+）

编辑 `C:\Users\<用户名>\.wslconfig`：

```ini
[wsl2]
networkingMode=mirrored
```

重启 WSL：`wsl --shutdown`，之后 WSL 与 Windows 共享同一 IP。

### 方案 B：端口转发（无需重启）

以管理员身份在 PowerShell 执行：

```powershell
# 获取 WSL IP
$wslIp = (wsl hostname -I).Trim()

# 添加端口转发
netsh interface portproxy add v4tov4 listenport=8765 listenaddress=0.0.0.0 connectport=8765 connectaddress=$wslIp

# 添加防火墙入站规则
netsh advfirewall firewall add rule name="LAN Transfer" dir=in action=allow protocol=TCP localport=8765
```

---

## 技术实现

### 架构概览

```
Browser (any device)
    │  HTTP (upload/download/REST)
    │  WebSocket (real-time events)
    ▼
FastAPI (Python, async)
    ├── /api/files   ── file_service  ── <tempdir>/lan-transfer/uploads/{uuid}/filename
    ├── /api/text    ── text_service  ── in-memory store
    ├── /api/info    ── network utils ── LAN IP + QR generation
    ├── /ws          ── broadcast     ── WebSocket fan-out
    └── /static      ── StaticFiles   ── HTML/CSS/JS
```

### 后端

| 技术点 | 实现方式 |
|--------|----------|
| **异步 HTTP 服务** | FastAPI + Uvicorn（ASGI），全程异步非阻塞 |
| **文件存储** | 每个文件独立目录 `<tempdir>/lan-transfer/uploads/{uuid}/原始文件名`，跨平台兼容，避免冲突，保留原始名 |
| **分块写入** | `aiofiles` 异步 1 MB 分块写入，全程不载入内存，支持大文件 |
| **实时广播** | `asyncio.Lock` 保护的 WebSocket 连接池，每次变更 fan-out 到所有客户端 |
| **文字存储** | 带 `asyncio.Lock` 的内存字典，服务运行期间持久，重启清空 |
| **QR 码生成** | `qrcode` 库生成 PIL Image，转 base64 PNG 由 `/api/info` 返回 |
| **IP 检测** | UDP socket 连接 `8.8.8.8:80` 获取出口 IP，不发送实际流量 |
| **非 ASCII 文件名** | `Content-Disposition` 头使用 RFC 5987 `filename*=UTF-8''...` 编码 |

### 前端

| 技术点 | 实现方式 |
|--------|----------|
| **无构建步骤** | 纯 Vanilla JS + CSS，无框架，无 npm，直接 `<script>` 引用 |
| **上传进度** | XHR（非 fetch）的 `upload.onprogress` 事件，fetch API 不支持上传进度 |
| **拖拽上传** | `dragover` / `drop` 事件，阻止默认行为后读取 `dataTransfer.files` |
| **粘贴上传** | `document.paste` 事件，从 `clipboardData.items` 提取 `kind==='file'` 项 |
| **iOS 兼容** | `<input type="file">` 在 click 事件同步触发（异步触发 iOS Safari 会阻止）|
| **WS 重连** | 指数退避重连（1s → 2s → 4s → … → 30s），重连后主动 REST 拉取最新状态 |
| **后台恢复** | 监听 `visibilitychange` 事件，标签页切回前台时强制重连 WebSocket |
| **剪贴板复制** | 优先 `navigator.clipboard.writeText()`，HTTP 环境降级为 `execCommand('copy')` |

### 打包（PyInstaller）

- `console=False` 隐藏控制台窗口；stdout/stderr 重定向到系统临时目录下的 `server.log` 文件
- `uvicorn.run(app, ...)` 传入 app 对象而非字符串，避免 frozen 环境模块查找失败
- `log_config=None` 禁用 uvicorn 默认日志格式化器，避免无 TTY 时崩溃
- `static/` 通过 `--add-data` 打包进 bundle，运行时路径通过 `sys._MEIPASS` 获取
- 系统托盘通过 `pystray` + `Pillow` 实现，服务在 daemon 线程中运行

---

## 项目结构

```
lan-transfer/
├── server/
│   ├── main.py                 # FastAPI app 实例、路由注册、静态文件挂载
│   ├── config.py               # 端口、上传目录、文件大小限制
│   ├── routers/
│   │   ├── files.py            # 文件 CRUD 端点（上传/下载/预览/删除/列表）
│   │   ├── text.py             # 文字片段 CRUD 端点
│   │   └── ws.py               # WebSocket 端点
│   ├── services/
│   │   ├── file_service.py     # 异步分块文件 I/O、元数据管理
│   │   ├── text_service.py     # 带锁的内存文字存储
│   │   └── broadcast.py        # WebSocket 连接管理器，事件广播
│   └── utils/
│       ├── network.py          # 局域网 IP 探测、QR 码生成
│       └── mime.py             # MIME 类型推断、图标映射、可预览判断
├── static/
│   ├── index.html              # 单页应用骨架
│   ├── css/
│   │   ├── main.css            # 全局布局、排版、Header、Tab、Toast、Modal
│   │   ├── components.css      # 投放区、进度条、文件卡片、文字列表、QR 弹窗
│   │   └── mobile.css          # 响应式断点覆盖，触控目标尺寸保障
│   └── js/
│       ├── app.js              # 初始化、Tab 切换、WS 事件分发、工具函数
│       ├── upload.js           # 拖拽/选择/粘贴上传，XHR 进度条
│       ├── file-list.js        # 文件网格渲染、删除、图片预览/灯箱
│       ├── text-share.js       # 文字片段 UI，剪贴板复制兼容方案
│       └── websocket.js        # WS 客户端，指数退避重连，visibilitychange 处理
├── app_entry.py                # PyInstaller 入口 + pystray 系统托盘
├── lan_transfer.spec           # PyInstaller 打包配置
└── requirements.txt            # Python 依赖
```

运行时数据存储在系统临时目录 `<tempdir>/lan-transfer/`（跨平台：Windows `%TEMP%`、macOS/Linux `/tmp`）：

```
<tempdir>/lan-transfer/
├── uploads/                    # 上传文件存储
├── server.log                  # 运行日志（PyInstaller 构建）
└── error.log                   # 错误日志（PyInstaller 构建）
```

---

## API 文档

服务启动后可访问自动生成的交互式文档：`http://localhost:8765/docs`

| 方法 | 路径 | 说明 |
|------|------|------|
| `POST` | `/api/files/upload` | 上传一个或多个文件（multipart/form-data） |
| `GET` | `/api/files` | 获取文件列表（`?sort=newest\|oldest\|name\|size`） |
| `GET` | `/api/files/{id}/download` | 下载文件（`Content-Disposition: attachment`） |
| `GET` | `/api/files/{id}/preview` | 内联预览（图片/PDF，`Content-Disposition: inline`） |
| `DELETE` | `/api/files/{id}` | 删除文件 |
| `POST` | `/api/text` | 新增文字片段（`{"content": "..."}`) |
| `GET` | `/api/text` | 获取所有文字片段（按创建时间倒序） |
| `DELETE` | `/api/text/{id}` | 删除文字片段 |
| `GET` | `/api/info` | 获取服务器 IP、端口、base64 编码的 QR 码 PNG |
| `WS` | `/ws` | WebSocket 实时事件流 |

**WebSocket 事件类型：**

```json
{ "type": "file_added",   "data": { ...file_meta } }
{ "type": "file_deleted", "data": { "id": "..." } }
{ "type": "text_added",   "data": { ...text_item } }
{ "type": "text_deleted", "data": { "id": "..." } }
```

---

## 依赖清单

```
fastapi==0.115.0          # Web 框架
uvicorn[standard]==0.30.0 # ASGI 服务器（含 uvloop、websockets）
python-multipart==0.0.12  # multipart/form-data 解析（文件上传）
aiofiles==24.1.0          # 异步文件 I/O
qrcode[pil]==8.0          # QR 码生成（依赖 Pillow）
```

安装：

```bash
pip install -r requirements.txt
```

---

## License

MIT © icankeep
