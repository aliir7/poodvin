"""Local test fixture: serve out/ with the exported wildcard security headers.

Only binds loopback. Not a production web server.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys

out = Path(__file__).resolve().parents[2] / "out"
config = (out / "_headers").read_text(encoding="utf-8").splitlines()
assert config[0] == "/*", "Expected one wildcard header rule"
headers = [line.strip().split(": ", 1) for line in config[1:] if line.strip()]

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(out), **kwargs)

    def send_error(self, code, message=None, explain=None):
        fallback = out / "404.html"
        if code == 404 and fallback.is_file():
            data = fallback.read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(data)
        else:
            super().send_error(code, message, explain)

    def end_headers(self):
        for key, value in headers:
            self.send_header(key, value)
        super().end_headers()

ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv)>1 else 3102), Handler).serve_forever()
