import fs from 'node:fs';
import path from 'node:path';
const output=path.resolve('public/knowledge-assets');
if(output!==path.resolve(import.meta.dirname,'../public/knowledge-assets'))throw Error('Unexpected build directory');
fs.rmSync(output,{recursive:true,force:true});
import {build} from 'esbuild';
await build({entryPoints:['src/knowledge/app.js'],bundle:true,splitting:true,format:'esm',outdir:'public/knowledge-assets',entryNames:'app',chunkNames:'chunks/[name]-[hash]',assetNames:'assets/[name]-[hash]',loader:{'.png':'file'},minify:true,sourcemap:false,target:['es2022'],legalComments:'eof'});
