import {build} from 'esbuild'
import fs from 'node:fs'
fs.mkdirSync('dist',{recursive:true})
for(let [entry,name] of [['ui.jsx','app'],['worker.mjs','_worker']])await build({entryPoints:[entry],outfile:'dist/'+name+'.js',format:'esm',bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
fs.copyFileSync('style.css','dist/style.css')
fs.writeFileSync('dist/index.html','<!doctype html><html lang="id"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIKAD • RSUD dr. Achmad Diponegoro</title><link rel="stylesheet" href="/style.css"><body><div id="app"></div><script type="module" src="/app.js"></script></body></html>')
await build({entryPoints:['panduan.jsx'],outfile:'dist/panduan.js',format:'esm',bundle:true,minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}})
fs.writeFileSync('dist/panduan.html',fs.readFileSync('dist/index.html','utf8').replace('/app.js','/panduan.js').replace('SIKAD •','Panduan SIKAD •'))
