# Cena 3D da página inicial
Fonte: `home3d.js` e `letras.json`. Para gerar o `/home3d.js` publicado:

    npm i three esbuild
    npx esbuild src3d/home3d.js --bundle --minify --format=esm --outfile=home3d.js
