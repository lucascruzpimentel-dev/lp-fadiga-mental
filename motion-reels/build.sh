set -e; cd "$(dirname "$0")"
npx esbuild main.js --bundle --minify --outfile=bundle.js --log-level=warning
node -e "
const f=require('fs'),b=(p,m)=>'data:'+m+';base64,'+f.readFileSync(p).toString('base64');
const I='node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',S='node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2';
f.writeFileSync('index.html','<!doctype html><meta charset=utf8><style>@font-face{font-family:Inter;font-weight:100 900;src:url('+b(I,'font/woff2')+')}@font-face{font-family:InstSerif;font-style:italic;src:url('+b(S,'font/woff2')+')}body{margin:0;background:#000}canvas{height:100vh}</style><canvas id=c></canvas><script>window.ASSETS={logo:\"'+b('logo.webp','image/webp')+'\",icone:\"'+b('icone.webp','image/webp')+'\"}</script><script src=bundle.js></script>')"
