"""Sangam AI — Persistent Windows Always-On-Top Floating Toggle (Tkinter).

Stays floating on top of Zoom, Google Meet, or any desktop window even after
the main browser tab is closed. Turning it ON opens the compact Sangam AI
companion window; turning it OFF closes the companion window while keeping
this lightweight toggle ready on your desktop.
"""

from pathlib import Path
import os
import shutil
import subprocess
import sys
import tkinter as tk
import urllib.request

APP_DIR = Path(__file__).resolve().parent
SERVER_URL = "http://127.0.0.1:4173"
COMPANION_URL = f"{SERVER_URL}/?companion=1"


def is_server_alive() -> bool:
    try:
        with urllib.request.urlopen(SERVER_URL, timeout=0.6) as resp:
            return resp.status == 200
    except Exception:
        return False


def ensure_server_running():
    if is_server_alive():
        return None
    creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    return subprocess.Popen(
        [sys.executable, str(APP_DIR / "server.py"), "--port", "4173"],
        cwd=str(APP_DIR),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=creationflags,
    )


def find_browser_exe():
    candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return shutil.which("chrome") or shutil.which("msedge")


class SangamDesktopPill:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Sangam AI Toggle")
        self.root.overrideredirect(True)
        self.root.attributes("-topmost", True)
        self.root.configure(bg="#0B192C")

        self.active = False
        self.companion_proc = None
        self.server_proc = None
        self._drag_x = 0
        self._drag_y = 0

        # Position bottom-right above taskbar
        screen_w = self.root.winfo_screenwidth()
        screen_h = self.root.winfo_screenheight()
        width, height = 248, 44
        x = max(16, screen_w - width - 24)
        y = max(16, screen_h - height - 64)
        self.root.geometry(f"{width}x{height}+{x}+{y}")

        # Outer border frame
        self.frame = tk.Frame(
            self.root,
            bg="#0F172A",
            highlightbackground="#22D3EE",
            highlightthickness=1,
            bd=0,
        )
        self.frame.pack(fill="both", expand=True)

        # Status dot
        self.dot = tk.Canvas(self.frame, width=12, height=12, bg="#0F172A", highlightthickness=0)
        self.dot_id = self.dot.create_oval(2, 2, 10, 10, fill="#64748B", outline="")
        self.dot.pack(side="left", padx=(10, 6), pady=12)

        # Label (drag handle)
        self.label = tk.Label(
            self.frame,
            text="Sangam AI · Off",
            fg="#F8FAFC",
            bg="#0F172A",
            font=("Segoe UI", 9, "bold"),
            cursor="fleur",
        )
        self.label.pack(side="left", padx=(0, 8))

        # Close desktop widget button
        self.close_btn = tk.Button(
            self.frame,
            text="✕",
            command=self.quit_app,
            bg="#0F172A",
            fg="#94A3B8",
            activebackground="#1E293B",
            activeforeground="#FFFFFF",
            bd=0,
            font=("Segoe UI", 9),
            cursor="hand2",
            padx=6,
        )
        self.close_btn.pack(side="right", padx=(2, 6))

        # Toggle ON/OFF button
        self.toggle_btn = tk.Button(
            self.frame,
            text="Turn On",
            command=self.toggle,
            bg="#1E293B",
            fg="#F8FAFC",
            activebackground="#0284C7",
            activeforeground="#FFFFFF",
            bd=0,
            font=("Segoe UI", 8, "bold"),
            cursor="hand2",
            padx=10,
            pady=4,
        )
        self.toggle_btn.pack(side="right", padx=2, pady=6)

        # Drag bindings
        for widget in (self.frame, self.label, self.dot):
            widget.bind("<ButtonPress-1>", self._start_drag)
            widget.bind("<B1-Motion>", self._on_drag)

        # Keep topmost periodically
        self._keep_topmost()

    def _keep_topmost(self):
        try:
            self.root.attributes("-topmost", True)
        except Exception:
            pass
        self.root.after(2000, self._keep_topmost)

    def _start_drag(self, event):
        self._drag_x = event.x_root - self.root.winfo_x()
        self._drag_y = event.y_root - self.root.winfo_y()

    def _on_drag(self, event):
        x = event.x_root - self._drag_x
        y = event.y_root - self._drag_y
        self.root.geometry(f"+{x}+{y}")

    def toggle(self):
        if not self.active:
            self.turn_on()
        else:
            self.turn_off()

    def turn_on(self):
        self.server_proc = ensure_server_running()
        browser = find_browser_exe()
        user_data_dir = APP_DIR / ".companion-profile"
        user_data_dir.mkdir(exist_ok=True)

        if browser:
            self.companion_proc = subprocess.Popen(
                [
                    browser,
                    f"--app={COMPANION_URL}",
                    f"--user-data-dir={user_data_dir}",
                    "--window-size=440,700",
                ],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            import webbrowser
            webbrowser.open(COMPANION_URL)

        self.active = True
        self.dot.itemconfig(self.dot_id, fill="#22D3EE")
        self.label.config(text="Sangam AI · Live")
        self.toggle_btn.config(text="Turn Off", bg="#0284C7", fg="#FFFFFF")

    def turn_off(self):
        if self.companion_proc and self.companion_proc.poll() is None:
            try:
                self.companion_proc.terminate()
            except Exception:
                pass
        self.companion_proc = None
        self.active = False
        self.dot.itemconfig(self.dot_id, fill="#64748B")
        self.label.config(text="Sangam AI · Off")
        self.toggle_btn.config(text="Turn On", bg="#1E293B", fg="#F8FAFC")

    def quit_app(self):
        self.turn_off()
        self.root.destroy()

    def run(self):
        self.root.mainloop()


if __name__ == "__main__":
    SangamDesktopPill().run()
