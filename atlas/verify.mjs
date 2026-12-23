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
  assert.ok(page==='/eat'||html.includes('id="map-section"'),page);
  assert.ok(!html.includes('data-editor-api="enabled"'));
  assert.ok(html.includes(page==='/eat'?'/eat.js':'/app.js'));
  assert.equal(html.match(/<meta property="og:title"/g).length,1);
  for(const hit of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
    if(hit[1].startsWith('/#')||hit[1]==='/eat/'||hit[1]==='/')continue;
    assert.ok(files.includes(hit[1].split('?')[0]),hit[1]);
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
  assert.ok(html.includes('src="/logo.webp"')&&html.includes('href="/favicon.png?v=2"')&&!html.includes('favicon.svg'),name+': bee-globe logo + png favicon');
}
const featured=[...appJs.matchAll(/\["(asia-campus|choir|morocco|phalaropes|pacific)",/g)].map(m=>m[1]);
assert.deepEqual(featured,['asia-campus','choir','morocco','phalaropes','pacific'],'five chosen featured stories in order');
assert.ok(!/One from each continent|continent-tag|data-continent/.test(appJs+indexHtml),'no continent featured framing');
assert.ok(appJs.includes('Show on map'),'featured integrated into map panel');
assert.ok(eatHtml.includes('The World Table')&&eatHtml.includes('Passport not required'),'world table splash + passport line on food page');
assert.ok(!/hex-plate|Food map|food map/.test(eatHtml+eatJs),'no food map / hex plate');
assert.ok(eatJs.includes('SYNONYMS'),'food synonyms kept');
assert.ok(indexHtml.includes('src="/art/utah.webp"')&&indexHtml.includes('Delicate Arch'),'original splash panorama restored');
assert.ok(!/About this atlas|id="method"|#method/.test(indexHtml+eatHtml),'about section removed');
assert.ok(!/Salt Lake City, Utah/.test(indexHtml+eatHtml),'no Salt Lake City, Utah under byline');
assert.ok(!/id="theme"|bd-theme/.test(indexHtml+eatHtml+appJs+eatJs),'no visitor theme toggle / stored preference');
assert.ok(!/data-theme/.test(indexHtml+eatHtml),'theme injected by worker only, not baked into HTML');
assert.ok(indexHtml.includes('Find a new corner of the world without a plane ticket.')&&!indexHtml.includes('Passport not required'),'home food tagline, no passport line');
assert.ok(indexHtml.indexOf('id="supper"')<indexHtml.indexOf('id="moments"'),'through the years under food section');
console.log('Revision checks passed: feedback host, five featured, World Table, removals, splash panorama, bee-globe logo.');

// --- Round 3: world-default map, accordions, admin mode ---
assert.ok(appJs.includes('mode: "world"')&&indexHtml.includes('class="mode-world"'),'world is default map');
assert.ok(!/One kitchen per continent/.test(eatHtml+eatJs),'kitchen-per-continent line removed');
assert.ok(eatJs.includes('aria-expanded'),'county/country accordions');
assert.ok(appJs.includes('/api/content')&&eatJs.includes('/api/content'),'public overrides merge');
assert.ok(appJs.includes('/api/track')&&eatJs.includes('/api/track'),'analytics beacon');
for(const f of ['/admin.html','/admin.js','/admin.css'])assert.ok(files.includes(f),'admin asset '+f);
{
  const adminRes=await test('/admin',mock);
  assert.equal(adminRes.status,200,'/admin serves');
  assert.ok((await adminRes.text()).includes('admin.js'),'/admin loads admin.js');
  const content=await (await test('/api/content',mock)).json();
  assert.deepEqual(content,{theme:'auto',featured:null,stories:{},eats:{},addedStories:[],addedEats:[],sites:[],countries:[]},'/api/content default without KV (theme auto)');
  assert.equal((await test('/api/admin/me',mock)).status,401,'admin me unauthenticated');
  assert.equal((await test('/api/admin/analytics',mock)).status,401,'analytics unauthenticated');
  assert.equal((await test('/api/admin/feedback',mock)).status,401,'inbox unauthenticated');
}
assert.ok(appJs.includes('overrides.sites')&&appJs.includes('overrides.countries')&&appJs.includes('o.pillar')&&appJs.includes('o.countries'),'topic/place/countries overrides merge');
assert.ok(eatJs.includes('o.continent')&&eatJs.includes('o.county'),'restaurant field overrides merge');
// Admin-set site theme: worker injects data-theme; Auto injects nothing.
for(const [theme,needle] of [['dark','<html data-theme="dark" lang="en"'],['light','<html data-theme="light" lang="en"']]){
  const kvEnv={...env,FEEDBACK:{async get(){return JSON.stringify({theme})}}};
  for(const page of ['/','/eat','/index.html','/eat/index.html']){
    const html=await (await preview.fetch(new Request(origin+page),kvEnv,{})).text();
    assert.ok(html.includes(needle),page+' forced '+theme+' theme injected');
    assert.ok(html.includes('<meta name="theme-color" content="'+(theme==='dark'?'#101c26':'#fcfaf4')+'">'),page+' theme-color matches forced '+theme);
  }
}
{
  const kvEnv={...env,FEEDBACK:{async get(){return JSON.stringify({theme:'auto'})}}};
  const html=await (await preview.fetch(new Request(origin+'/'),kvEnv,{})).text();
  assert.ok(!html.includes('data-theme='),'auto theme injects nothing (OS governs)');
}
console.log('Round 3 checks passed: world default, accordions, admin route + APIs gated, topic/place/countries editable, site theme injection.');

// --- New stories (102 total; #8 Somali and #9 Sundance skipped by editor) ---
{
  const dataFiles=['core','stories-gov-trade-defense','stories-faith-edu','stories-heritage','stories-civic-people','stories-world-table'];
  const sandbox={}; const BD={stories:[]}; sandbox.BD=BD;
  for(const f of dataFiles){
    const code=fsSync.readFileSync(new URL('./public/data/'+f+'.js',import.meta.url),'utf8');
    new Function('globalThis','BD',code)(sandbox,BD);
  }
  assert.equal(BD.stories.length,102,'102 stories');
  assert.equal(BD.sites.length,68,'68 Utah places');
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
  for(const id of ['peace-gardens','cultural-celebration-center']) assert.ok(ids.has(id),'purple tile story '+id);
  for(const p of Object.values(BD.pillars)) assert.ok(!/\s|&/.test(p.name),'one-word topic '+p.name);
  assert.equal(BD.stories.find(s=>s.id==='language-map').pillar,'defense','linguist in Security');
  assert.ok(!/Iceland/.test(BD.stories.find(s=>s.id==='krishna-temple').body.join(' ')),'krishna story has no Icelandic tangent');
  const eatsCode=fsSync.readFileSync(new URL('./public/data/eats.js',import.meta.url),'utf8');
  assert.ok(!/Around the world/.test(eatsCode),'no purple around-the-world food tiles');
  console.log('New-story checks passed: 102 stories, 68 places, 84 countries, merges present, skips absent, one-word topics.');
}
