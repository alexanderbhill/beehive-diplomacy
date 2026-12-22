// Offline verification. No test requests leave the process.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import preview,{attachAtlas} from './atlas.mjs';
import {files,routes} from './catalog.mjs';
const origin='https://beehive-diplomacy.alexander-079.workers.dev';
const env={ASSETS:{async fetch(request){
  const path=new URL(request.url).pathname;
  assert.ok(files.includes(path),path);
  return new Response(await fs.readFile(new URL('./public'+path,import.meta.url)));
}}};
const mock=attachAtlas({fetch(req){return Response.json({path:new URL(req.url).pathname,method:req.method})}});
async function test(url,site=preview,method='GET'){return site.fetch(new Request(origin+url,{method}),env,{})}
for(const path of files){
  const response=await test(path);assert.equal(response.status,200,path);
  assert.ok((await response.arrayBuffer()).byteLength>0,path);
}
for(const page of Object.keys(routes)){
  const response=await test(page);
  assert.equal(response.status,200,page);
  const html=await response.text();
  assert.ok(html.includes('content="'+origin+page+'"'),page);
  assert.ok(html.includes('id="map-section"'),page);
  assert.ok(!html.includes('data-editor-api="enabled"'));
  assert.ok(html.includes(page==='/eat'?'/eat.js':'/app.js'));
  assert.equal(html.match(/<meta property="og:title"/g).length,1);
  for(const hit of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
    if(hit[1].startsWith('/#')||hit[1]==='/eat/'||hit[1]==='/')continue;
    assert.ok(files.includes(hit[1]),hit[1]);
  }
}
assert.equal((await test('/eat/')).status,200);
assert.equal((await test('/invalid')).status,404);
assert.equal((await test('/api/feedback',preview,'POST')).status,503);
assert.ok((await (await test('/',mock)).text()).includes('data-editor-api="enabled"'));
assert.deepEqual(await (await test('/api/feedback',mock,'POST')).json(),{path:'/api/feedback',method:'POST'});
assert.equal(await (await test('/world',mock,'HEAD')).text(),'');
console.log('Passed '+Object.keys(routes).length+' route checks and '+files.length+' file checks. Feedback forwarding verified with a local stand-in.');

