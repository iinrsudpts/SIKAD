import {build} from 'esbuild'
import fs from 'node:fs'
fs.mkdirSync('dist',{recursive:true})
for(let [entry,name] of [['ui.jsx','app'],['worker.mjs','_worker']])await build({entryPoints:[entry],outfile:'dist/'+name+'.js',format:'esm',bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
fs.copyFileSync('style.css','dist/style.css')
fs.writeFileSync('dist/index.html','<!doctype html><html lang="id"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIKAD • RSUD dr. Achmad Diponegoro</title><link rel="stylesheet" href="/style.css"><body><div id="app"></div><script type="module" src="/app.js"></script></body></html>')
await build({entryPoints:['panduan.jsx'],outfile:'dist/panduan.js',format:'esm',bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
fs.writeFileSync('dist/panduan.html',fs.readFileSync('dist/index.html','utf8').replace('/app.js','/panduan.js').replace('SIKAD •','Panduan SIKAD •'))
fs.cpSync('public','dist',{recursive:true})
const head='<meta name="theme-color" content="#075f57"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="SIKAD">'
fs.writeFileSync('dist/index.html',fs.readFileSync('dist/index.html','utf8').replace('<title>',head+'<title>'))
fs.writeFileSync('dist/sw.js',fs.readFileSync('public/sw.js','utf8').replace('__REVISION__',Date.now().toString(36)))
