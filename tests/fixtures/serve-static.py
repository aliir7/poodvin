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

    def end_headers(self):
        for key, value in headers:
            self.send_header(key, value)
        super().end_headers()

ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv)>1 else 3102), Handler).serve_forever()
