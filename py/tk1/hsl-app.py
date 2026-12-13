#!/usr/bin/env python3
"""
HSL 数式でマス目の色を指定するシンプルな Tkinter アプリ
Ubuntu 上で uv 利用想定（標準ライブラリのみ）
"""

import tkinter as tk
from tkinter import ttk, messagebox
import colorsys
import math
import random

class HSLGridApp:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("HSL マス目カラー（eval数式）")
        
        # 起動時最大化（Linux/Ubuntu）
        # self.root.state("zoomed")
        self.root.attributes ( "-zoomed" , True )
        
        # デフォルト値
        self.n = 20
        self.formula = "(x * 360, 1.0, 0.5)"  # x,y は 0〜1 正規化
        
        self._build_ui()
        self.root.after(100, self.redraw)  # 初期描画
        
        # リサイズ時に再描画
        self.canvas.bind("<Configure>", lambda e: self.redraw())

    def _build_ui(self):
        # 上部コントロール
        ctrl = ttk.Frame(self.root, padding=8)
        ctrl.pack(side=tk.TOP, fill=tk.X)
        
        ttk.Label(ctrl, text="マス目の数 N:").pack(side=tk.LEFT)
        self.n_var = tk.StringVar(value=str(self.n))
        n_entry = ttk.Entry(ctrl, textvariable=self.n_var, width=6)
        n_entry.pack(side=tk.LEFT, padx=(4, 12))
        n_entry.bind("<Return>", lambda e: self.apply())
        
        ttk.Label(ctrl, text="色数式 (H,S,L)  ※ x,y は0〜1, n も使える:").pack(side=tk.LEFT)
        self.formula_var = tk.StringVar(value=self.formula)
        formula_entry = ttk.Entry(ctrl, textvariable=self.formula_var, width=50)
        formula_entry.pack(side=tk.LEFT, padx=4, fill=tk.X, expand=True)
        formula_entry.bind("<Return>", lambda e: self.apply())
        
        ttk.Button(ctrl, text="適用", command=self.apply).pack(side=tk.LEFT, padx=8)
        
        # ヒント
        hint = ttk.Label(
            self.root,
            text="例: (x*360, 1.0, 0.5)  /  (x*360, y, 0.5)  /  ((x+y)*180 % 360, 0.8, 0.6)  /  (math.sin(x*math.pi)*180+180, 1, y)",
            foreground="#555"
        )
        hint.pack(side=tk.TOP, anchor=tk.W, padx=10)
        
        # キャンバス
        self.canvas = tk.Canvas(self.root, bg="#222", highlightthickness=0)
        self.canvas.pack(side=tk.TOP, fill=tk.BOTH, expand=True)

    def apply(self):
        try:
            n = int(self.n_var.get().strip())
            if n < 1 or n > 200:
                raise ValueError("N は 1〜200 にしてください")
            self.n = n
            self.formula = self.formula_var.get().strip()
            # 試しに評価してみる
            self._eval_color(0.0, 0.0)
            self.redraw()
        except Exception as e:
            messagebox.showerror("エラー", f"数式または N が不正です:\n{e}")

    def _eval_color(self, x: float, y: float) -> tuple[float, float, float]:
        """数式を評価して (H, S, L) を返す"""
        # 安全めの環境（必要最低限 + math）
        safe_globals = {
            "__builtins__": {},
            "math": math,
            "abs": abs, "min": min, "max": max, "round": round,
            "sin": math.sin, "cos": math.cos, "tan": math.tan,
            "pi": math.pi, "sqrt": math.sqrt,
            "r" : random
        }
        local = {"x": x, "y": y, "n": self.n}
        result = eval(self.formula, safe_globals, local)
        
        if isinstance(result, (list, tuple)) and len(result) == 3:
            h, s, l = result
        else:
            raise ValueError("数式は (H, S, L) の3要素を返してください")
        
        # 正規化
        h = float(h) % 360
        s = max(0.0, min(1.0, float(s)))
        l = max(0.0, min(1.0, float(l)))
        return h, s, l

    def hsl_to_hex(self, h: float, s: float, l: float) -> str:
        """HSL → #RRGGBB"""
        r, g, b = colorsys.hls_to_rgb(h / 360.0, l, s)  # colorsys は HLS 注意
        return f"#{int(r*255):02x}{int(g*255):02x}{int(b*255):02x}"

    def redraw(self):
        self.canvas.delete("all")
        w = self.canvas.winfo_width()
        h = self.canvas.winfo_height()
        if w < 10 or h < 10:
            return
        
        n = self.n
        cell_w = w / n
        cell_h = h / n
        
        for i in range(n):
            for j in range(n):
                # x, y を 0〜1 に正規化（中心寄りでも端でもOK）
                x = (i + 0.5) / n
                y = (j + 0.5) / n
                try:
                    hh, ss, ll = self._eval_color(x, y)
                    color = self.hsl_to_hex(hh, ss, ll)
                except Exception:
                    color = "#888888"  # エラー時はグレー
                
                x0 = i * cell_w
                y0 = j * cell_h
                x1 = x0 + cell_w + 1  # 隙間なく塗るため少しオーバー
                y1 = y0 + cell_h + 1
                self.canvas.create_rectangle(x0, y0, x1, y1, fill=color, outline="")

if __name__ == "__main__":
    root = tk.Tk()
    # テーマを少し現代的に（任意）
    try:
        style = ttk.Style()
        style.theme_use("clam")
    except Exception:
        pass
    app = HSLGridApp(root)
    root.mainloop()