#!/usr/bin/env python3


"""
簡易オーディオプレイヤー (Ubuntu / Python3)
機能: 再生レート調整・逆再生・パラメトリックEQ

Grok https://x.com/i/grok?conversation=de940f2c-c9aa-4ca6-a1bb-dedd3e58180d
"""

import threading
import tkinter as tk
from tkinter import filedialog, ttk, messagebox
import numpy as np
import soundfile as sf
import sounddevice as sd
from scipy import signal
import librosa


def peaking_eq(data, sr, freq, gain_db, q):
    """RBJ クックブック準拠のピークEQ（バイカッド）を適用"""
    if abs(gain_db) < 0.01:
        return data

    A = 10 ** (gain_db / 40.0)
    w0 = 2 * np.pi * freq / sr
    alpha = np.sin(w0) / (2 * q)

    b0 = 1 + alpha * A
    b1 = -2 * np.cos(w0)
    b2 = 1 - alpha * A
    a0 = 1 + alpha / A
    a1 = -2 * np.cos(w0)
    a2 = 1 - alpha / A

    b = np.array([b0, b1, b2]) / a0
    a = np.array([1.0, a1 / a0, a2 / a0])

    if data.ndim == 1:
        return signal.lfilter(b, a, data)
    else:
        # ステレオ対応
        out = np.zeros_like(data)
        for ch in range(data.shape[1]):
            out[:, ch] = signal.lfilter(b, a, data[:, ch])
        return out


class SimpleAudioPlayer:
    def __init__(self, root):
        self.root = root
        self.root.title("簡易オーディオプレイヤー")
        self.root.geometry("520x480")
        self.root.resizable(False, False)

        self.filepath = None
        self.original_data = None
        self.sr = None
        self.is_playing = False
        self.play_thread = None

        self._build_ui()

    def _build_ui(self):
        # ファイル選択
        frm_file = ttk.LabelFrame(self.root, text="ファイル", padding=8)
        frm_file.pack(fill="x", padx=10, pady=6)

        self.lbl_file = ttk.Label(frm_file, text="未選択", width=50)
        self.lbl_file.pack(side="left", padx=4)

        ttk.Button(frm_file, text="開く", command=self.open_file).pack(side="right")

        # 再生コントロール
        frm_ctrl = ttk.LabelFrame(self.root, text="再生コントロール", padding=8)
        frm_ctrl.pack(fill="x", padx=10, pady=6)

        ttk.Button(frm_ctrl, text="▶ 再生", command=self.play).pack(side="left", padx=4)
        ttk.Button(frm_ctrl, text="■ 停止", command=self.stop).pack(side="left", padx=4)

        self.var_reverse = tk.BooleanVar(value=False)
        ttk.Checkbutton(frm_ctrl, text="逆再生", variable=self.var_reverse).pack(side="left", padx=12)

        # 再生レート
        frm_rate = ttk.LabelFrame(self.root, text="再生レート", padding=8)
        frm_rate.pack(fill="x", padx=10, pady=6)

        self.var_rate = tk.DoubleVar(value=1.0)
        self.lbl_rate = ttk.Label(frm_rate, text="1.00x")
        self.lbl_rate.pack(side="right")

        scale_rate = ttk.Scale(
            frm_rate, from_=0.5, to=2.0, variable=self.var_rate,
            orient="horizontal", command=self._on_rate_change
        )
        scale_rate.pack(fill="x", padx=4)

        # パラメトリックEQ
        frm_eq = ttk.LabelFrame(self.root, text="パラメトリックEQ（3バンド）", padding=8)
        frm_eq.pack(fill="both", expand=True, padx=10, pady=6)

        # バンド定義: (名前, 初期周波数, 初期ゲイン, 初期Q)
        self.bands = [
            {"name": "低域", "freq": 100.0, "gain": 0.0, "q": 1.0},
            {"name": "中域", "freq": 1000.0, "gain": 0.0, "q": 1.0},
            {"name": "高域", "freq": 8000.0, "gain": 0.0, "q": 1.0},
        ]

        self.eq_vars = []
        for i, band in enumerate(self.bands):
            row = ttk.Frame(frm_eq)
            row.pack(fill="x", pady=4)

            ttk.Label(row, text=band["name"], width=6).pack(side="left")

            # Gain
            ttk.Label(row, text="Gain(dB)").pack(side="left", padx=(8, 2))
            var_g = tk.DoubleVar(value=band["gain"])
            ttk.Scale(row, from_=-12, to=12, variable=var_g, orient="horizontal", length=100).pack(side="left")
            ttk.Label(row, textvariable=var_g, width=5).pack(side="left")

            # Freq
            ttk.Label(row, text="Freq").pack(side="left", padx=(8, 2))
            var_f = tk.DoubleVar(value=band["freq"])
            ttk.Entry(row, textvariable=var_f, width=7).pack(side="left")

            # Q
            ttk.Label(row, text="Q").pack(side="left", padx=(8, 2))
            var_q = tk.DoubleVar(value=band["q"])
            ttk.Entry(row, textvariable=var_q, width=5).pack(side="left")

            self.eq_vars.append({"gain": var_g, "freq": var_f, "q": var_q})

        # ステータス
        self.lbl_status = ttk.Label(self.root, text="準備完了", relief="sunken", anchor="w")
        self.lbl_status.pack(fill="x", side="bottom", padx=10, pady=6)

    def _on_rate_change(self, val):
        self.lbl_rate.config(text=f"{float(val):.2f}x")

    def open_file(self):
        path = filedialog.askopenfilename(
            filetypes=[
                ("Audio files", "*.wav *.flac *.ogg *.mp3 *.m4a *.aac"),
                ("All files", "*.*"),
            ]
        )
        if not path:
            return

        try:
            # librosa は ffmpeg があればほぼ何でも読める
            data, sr = librosa.load(path, sr=None, mono=False)
            if data.ndim == 1:
                data = data[:, np.newaxis]  # (samples, 1)
            else:
                data = data.T  # librosa は (ch, samples) → (samples, ch)

            self.filepath = path
            self.original_data = data.astype(np.float32)
            self.sr = sr
            self.lbl_file.config(text=path.split("/")[-1])
            self.lbl_status.config(text=f"読み込み完了: {sr} Hz, {data.shape[0]/sr:.1f} 秒")
        except Exception as e:
            messagebox.showerror("エラー", f"ファイルを開けませんでした:\n{e}")

    def _process_audio(self):
        """エフェクトを適用した音声データを返す"""
        data = self.original_data.copy()
        sr = self.sr

        # 逆再生
        if self.var_reverse.get():
            data = np.flip(data, axis=0)

        # 再生レート（リサンプリング → ピッチも変わる）
        rate = self.var_rate.get()
        if abs(rate - 1.0) > 0.01:
            new_len = int(data.shape[0] / rate)
            if data.ndim == 1:
                data = signal.resample(data, new_len)
            else:
                data = np.stack(
                    [signal.resample(data[:, ch], new_len) for ch in range(data.shape[1])],
                    axis=1,
                )

        # パラメトリックEQ
        for vars_ in self.eq_vars:
            try:
                gain = float(vars_["gain"].get())
                freq = float(vars_["freq"].get())
                q = max(0.1, float(vars_["q"].get()))
                if abs(gain) > 0.05 and 20 < freq < sr / 2:
                    data = peaking_eq(data, sr, freq, gain, q)
            except ValueError:
                pass

        # クリッピング防止
        peak = np.max(np.abs(data))
        if peak > 0.99:
            data *= 0.99 / peak

        return data

    def play(self):
        if self.original_data is None:
            messagebox.showwarning("警告", "先にファイルを開いてください")
            return

        self.stop()  # 既存再生を止める

        try:
            processed = self._process_audio()
        except Exception as e:
            messagebox.showerror("処理エラー", str(e))
            return

        def _play():
            self.is_playing = True
            self.lbl_status.config(text="再生中...")
            try:
                sd.play(processed, self.sr, blocking=True)
            except Exception as e:
                self.root.after(0, lambda: messagebox.showerror("再生エラー", str(e)))
            finally:
                self.is_playing = False
                self.root.after(0, lambda: self.lbl_status.config(text="停止"))

        self.play_thread = threading.Thread(target=_play, daemon=True)
        self.play_thread.start()

    def stop(self):
        sd.stop()
        self.is_playing = False
        self.lbl_status.config(text="停止")


def main():
    root = tk.Tk()
    style = ttk.Style()
    try:
        style.theme_use("clam")
    except Exception:
        pass
    app = SimpleAudioPlayer(root)
    root.mainloop()


if __name__ == "__main__":
    main()

