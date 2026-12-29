# Motion reels

Reel vertical (1080x1920, 30 fps) feito por código: modelo 3D em Three.js, tipografia em canvas e trilha sintetizada em Python. Nenhuma imagem, vídeo ou voz vem de gerador de IA.

- `config.js`: textos e cores (é só isto que muda na maioria dos vídeos)
- `main.js`: cenas, câmera e tempos (120 bpm, cortes na batida)
- `watch.js`: modelo 3D do cronômetro
- `som.py`: trilha e efeitos

```bash
npm install
bash build.sh
python3 som.py
node render.js frames 0,60,250 teste   # conferir quadros soltos
node render.js all quadros             # render completo (precisa de Playwright)
ffmpeg -framerate 30 -i quadros/%04d.jpg -i trilha.wav -af loudnorm=I=-14:TP=-1.2 \
  -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -t 18.5 reel.mp4
```
