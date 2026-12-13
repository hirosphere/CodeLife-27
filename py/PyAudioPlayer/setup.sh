clear

# システム依存
sudo apt update
sudo apt install -y python3-tk portaudio19-dev libsndfile1 ffmpeg

# Python パッケージ
pip3 install numpy scipy soundfile sounddevice librosa

# 1. 仮想環境（名前は .venv など）を作成
python3 -m venv .venv

# 2. 仮想環境をアクティベート（有効化）
source .venv/bin/activate

