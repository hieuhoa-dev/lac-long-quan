// Gộp mọi thứ (JS, CSS, phông chữ) vào một tệp dist/index.html chạy được khi không có mạng.
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (f) => path.join(root, f);
const js = (await build({ entryPoints: [at('src/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false, charset: 'utf8' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const css = (await build({ entryPoints: [at('style.css')], bundle: true, minify: true, loader: { '.woff2': 'dataurl' }, write: false, charset: 'utf8' })).outputFiles[0].text;
let html = readFileSync(at('index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`).replace(/<script type="module"[^>]*><\/script>/, () => `<script>/* papercraft kit: MIT, Copyright (c) 2026 Shikhar */\n${js}</script>`);
mkdirSync(at('dist'), { recursive: true }); writeFileSync(at('dist/index.html'), html); console.log('dist/index.html', (html.length / 1024).toFixed(0), 'KB');
