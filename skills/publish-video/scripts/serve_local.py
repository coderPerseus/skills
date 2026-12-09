#!/usr/bin/env python3
"""给 Chrome 兜底流程用：把视频目录挂到 http://127.0.0.1:8765/ ，带 CORS 和
Private-Network 头，让页面里的 JS 能 fetch 本地视频再注入 shadow DOM 里的 file input（视频号）。
用法: python3 -I serve_local.py <视频所在目录>   （用完 Ctrl-C 或 kill 掉）"""
import http.server, sys, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        super().end_headers()
    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()
os.chdir(sys.argv[1])
http.server.ThreadingHTTPServer(("127.0.0.1", 8765), H).serve_forever()
