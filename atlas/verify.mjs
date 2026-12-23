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


// --- Revision checks (offline; no production requests) ---
import fsSync from 'node:fs';
async function testHost(url,host,site=mock,method='GET'){return site.fetch(new Request('https://'+host+url,{method}),env,{})}
for(const host of ['beehive.alexanderbhill.com','beehive-diplomacy.alexander-079.workers.dev','localhost']){
  const html=await (await testHost('/',host)).text();
  assert.ok(html.includes('data-editor-api="enabled"'),host+' enables feedback');
  assert.deepEqual(await (await testHost('/api/feedback',host,mock,'POST')).json(),{path:'/api/feedback',method:'POST'},host+' forwards feedback');
}
{
  const html=await (await testHost('/','preview.example.com')).text();
  assert.ok(!html.includes('data-editor-api="enabled"'),'unknown host stays in preview mode');
}
const indexHtml=fsSync.readFileSync(new URL('./public/index.html',import.meta.url),'utf8');
const eatHtml=fsSync.readFileSync(new URL('./public/eat/index.html',import.meta.url),'utf8');
const appJs=fsSync.readFileSync(new URL('./public/app.js',import.meta.url),'utf8');
const eatJs=fsSync.readFileSync(new URL('./public/eat.js',import.meta.url),'utf8');
for(const [name,html] of [['index',indexHtml],['eat',eatHtml]]){
  assert.ok(!/Get involved|get-involved/.test(html),name+': no Get involved');
  assert.ok(!/Written by Alexander Hill/.test(html),name+': no Written by');
  assert.ok(html.includes('A project by Alexander Hill'),name+': project byline');
  assert.ok(!/utah-time|Mountain time/.test(html),name+': no clock');
  assert.ok(!/landmarks/.test(html),name+': no landmark skyline');
  assert.ok(html.includes('src="/logo.webp"')&&html.includes('href="/favicon.png"')&&!html.includes('favicon.svg'),name+': bee-globe logo + png favicon');
}
const featured=[...appJs.matchAll(/\["(North America|South America|Europe|Africa|Asia|Oceania)","([a-z-]+)"/g)];
assert.equal(featured.length,6,'six featured stories');
assert.deepEqual(new Set(featured.map(m=>m[1])),new Set(['North America','South America','Europe','Africa','Asia','Oceania']),'one featured story per inhabited continent');
assert.ok(appJs.includes('Show on map')&&appJs.includes('Choose a place on the map'),'featured integrated into map panel');
assert.ok(eatHtml.includes('id="hex-plate"')&&eatHtml.includes('id="cravings"'),'food hero plate + cravings');
assert.ok(eatJs.includes('SYNONYMS')&&eatJs.includes('renderPlate'),'food synonyms + plate renderer');
assert.ok(indexHtml.includes('src="/art/utah.webp"')&&indexHtml.includes('Delicate Arch'),'original splash panorama restored');
console.log('Revision checks passed: production feedback host, featured continents, removals, terminology hooks, splash panorama, bee-globe logo.');

// --- New stories (100 total; #8 Somali and #9 Sundance skipped by editor) ---
{
  const dataFiles=['core','stories-gov-trade-defense','stories-faith-edu','stories-heritage','stories-civic-people'];
  const sandbox={}; const BD={stories:[]}; sandbox.BD=BD;
  for(const f of dataFiles){
    const code=fsSync.readFileSync(new URL('./public/data/'+f+'.js',import.meta.url),'utf8');
    new Function('globalThis','BD',code)(sandbox,BD);
  }
  assert.equal(BD.stories.length,100,'100 stories');
  assert.equal(BD.sites.length,66,'66 Utah places');
  assert.equal(Object.keys(BD.countries).length,84,'84 country records');
  const ids=new Set(BD.stories.map(s=>s.id));
  for(const id of ['spice-kitchen','krishna-temple','phalaropes','moran-eye','middle-east-center','wat-buddhikaram','telescope-array','tibetan-hall','utah-tech','mongolia','pratt-chile','fijian-ward','bonneville','abravanel'])
    assert.ok(ids.has(id),'new story '+id);
  assert.ok(![...ids].some(id=>/somali|sundance/.test(id)),'skipped stories absent');
  const hill=BD.stories.find(s=>s.id==='hill-afb');
  assert.ok(hill.countries.includes('360')&&hill.body.join(' ').includes('Indonesia'),'Hill F-16 merge');
  const mlm=BD.stories.find(s=>s.id==='mlm');
  assert.ok(mlm.countries.includes('454')&&mlm.body.join(' ').includes('Mtalimanja'),'Nu Skin Malawi merge');
  for(const s of BD.stories){
    assert.ok(BD.sites.some(x=>x.id===s.site),s.id+' site exists');
    for(const c of s.countries) assert.ok(BD.countries[c],s.id+' country '+c);
  }
  console.log('New-story checks passed: 100 stories, 66 places, 84 countries, merges present, skips absent.');
}
