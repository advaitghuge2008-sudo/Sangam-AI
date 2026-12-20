"""Local development & companion server for Sangam AI."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import json
import os
import subprocess
import sys
import webbrowser


ROOT_DIR = Path(__file__).resolve().parent


class SangamHandler(SimpleHTTPRequestHandler):
    """Serve static assets and desktop companion launcher endpoint."""

    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_POST(self):
        if self.path == "/api/launch-desktop-bot":
            try:
                script = ROOT_DIR / "desktop_companion.pyw"
                py_exe = sys.executable
                pythonw = Path(py_exe).with_name("pythonw.exe")
                launcher = str(pythonw) if pythonw.exists() else py_exe
                subprocess.Popen(
                    [launcher, str(script)],
                    cwd=str(ROOT_DIR),
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
                body = json.dumps({"ok": True, "message": "Floating desktop toggle launched on Windows."}).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            except Exception as exc:
                body = json.dumps({"ok": False, "error": str(exc)}).encode("utf-8")
                self.send_response(500)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            return

        self.send_error(404, "Endpoint not found")


def main():
    parser = argparse.ArgumentParser(description="Run Sangam AI local web server.")
    parser.add_argument("--port", type=int, default=4173, help="Port to listen on (default: 4173)")
    parser.add_argument("--open", action="store_true", help="Open browser automatically")
    args = parser.parse_args()

    os.chdir(ROOT_DIR)

    server = ThreadingHTTPServer(("127.0.0.1", args.port), SangamHandler)
    url = f"http://127.0.0.1:{args.port}"
    print(f"Sangam AI running at {url}")
    sys.stdout.flush()

    if args.open:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Sangam AI server.")
        server.server_close()


if __name__ == "__main__":
    main()
