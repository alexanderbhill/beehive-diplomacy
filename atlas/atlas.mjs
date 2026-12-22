// Cloudflare Workers ES module. The optional existing Worker keeps its other routes.
import {files,routes} from './catalog.mjs';
const assetNames=new Set(files);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const originalHost='beehive-diplomacy.alexander-079.workers.dev';
export function attachAtlas(existing) {
  return {
    ...existing,
    async fetch(request,env,ctx){
      const url=new URL(request.url);
      const route=url.pathname.replace(/\/+$/,'')||'/';
      const content=Object.hasOwn(routes,route)?routes[route]:null;
      const reading=request.method==='GET'||request.method==='HEAD';
      if(reading && content) {
        const page=new URL(route==='/eat'?'/eat/index.html':'/index.html',url);
        const source=await env.ASSETS.fetch(new Request(page.href));
        if(!source.ok)return new Response('Atlas template unavailable.',{status:503});
        const title=escape(content[0]+' — Beehive Diplomacy'), desc=escape(content[1]);
        let html=(await source.text())
          .replace(/<title>.*?<\/title>/,()=>'<title>'+title+'</title>')
          .replace(/<meta (?:property="og:[^"]+"|name="(?:description|twitter:[^"]+)")[^>]*>/g,'')
          .replace('</head>',()=>`<meta name="description" content="${desc}">
<meta property="og:type" content="${route.startsWith('/story/')?'article':'website'}">
<meta property="og:site_name" content="Beehive Diplomacy">
<meta property="og:url" content="${escape(url.origin+route)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${url.origin}/og-image.png">
<meta property="og:image:alt" content="An illustrated globe above the Wasatch Range and Delicate Arch">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${url.origin}/og-image.png">
</head>`);
        // Only enable submissions on the designated host with a real backend.
        if(existing && url.hostname===originalHost)html=html.replace('<html lang="en"','<html data-editor-api="enabled" lang="en"');
        return new Response(request.method==='HEAD'?null:html,{headers:{
          'content-type':'text/html; charset=utf-8','x-robots-tag':'noindex, nofollow',
          'cache-control':'public, max-age=300','x-content-type-options':'nosniff',
          'referrer-policy':'strict-origin-when-cross-origin'
        }});
      }
      if(reading && assetNames.has(url.pathname))return env.ASSETS.fetch(request);
      if(existing?.fetch)return existing.fetch(request,env,ctx);
      if(route==='/api/feedback')return Response.json({error:'No feedback service is connected to this preview.'},{status:503});
      return new Response('Page not found',{status:404});
    }
  };
}
export default attachAtlas(null);

