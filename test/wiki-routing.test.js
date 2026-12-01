import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const env={ASSETS:{fetch:async request=>{
  const pathname=new URL(request.url).pathname;
  if(pathname==='/index.html')return Response.redirect(new URL('/',request.url),307);
  const name=pathname==='/wiki.html'?'Wiki':pathname==='/'?'Product':pathname;
  return new Response('<title>'+name+'</title>',{headers:{'Content-Type':'text/html'}});
}}};

test('wiki hostname gets the new home and existing product routes retain the shell',async()=>{
  const wiki=await worker.fetch(new Request('https://wiki.alie.app/'),env);
  assert.equal(wiki.status,200);
  assert.match(await wiki.text(),/<title>Wiki<\/title>/);
  const product=await worker.fetch(new Request('https://wiki.alie.app/product.html'),env);
  assert.equal(product.status,200);
  assert.match(await product.text(),/<title>Product<\/title>/);
  const oldHost=await worker.fetch(new Request('https://product-manager.uzzielt.workers.dev/'),env);
  assert.match(await oldHost.text(),/<title>Product<\/title>/);
});

test('internal wiki pages require the existing sign-in',async()=>{
  const locked={...env,APP_PASSCODE:'test-only-passcode'};
  for(const page of ['/', '/wiki.html', '/product-work.html', '/knowledge.html', '/product.html']){
    const response=await worker.fetch(new Request('https://wiki.alie.app'+page),locked);
    assert.equal(response.status,302,page);
    assert.equal(response.headers.get('Location'),'https://wiki.alie.app/login.html');
  }
});
