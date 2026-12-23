// Cloudflare Workers ES module. The optional existing Worker keeps its other routes.
import {files,routes} from './catalog.mjs';
import {handleAdmin,siteTheme} from './admin.mjs';
const assetNames=new Set(files);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Hosts with the real feedback backend attached (entry-atlas.mjs passes
// /api/feedback to src/worker.js, which enforces same-origin + honeypot).
// Production is beehive.alexanderbhill.com; the workers.dev host and local
// wrangler previews keep working. Any other host stays in copy-a-note mode.
const editorHosts=new Set(['beehive.alexanderbhill.com','beehive-diplomacy.alexander-079.workers.dev','localhost','127.0.0.1']);
export function attachAtlas(existing) {
  return {
    ...existing,
    async fetch(request,env,ctx){
      const url=new URL(request.url);
      // Admin/content/track/photo routes first; /api/feedback is NOT captured.
      const p=url.pathname;
      if(p==='/admin'||p==='/admin/'||p==='/api/content'||p==='/api/track'||p.startsWith('/api/photo/')||p.startsWith('/api/admin/')){
        const adminResponse=await handleAdmin(request,env,url);
        if(adminResponse)return adminResponse;
      }
      // Direct .html hits get the same treatment as their routes, so the
      // admin-set theme (and meta rewriting) applies there too.
      const route=(url.pathname==='/index.html'?'/':url.pathname==='/eat/index.html'?'/eat':url.pathname.replace(/\/+$/,'')||'/');
      const content=Object.hasOwn(routes,route)?routes[route]:null;
      const reading=request.method==='GET'||request.method==='HEAD';
      if(reading && content) {
        const page=new URL(route==='/eat'?'/eat/index.html':'/index.html',url);
        const source=await env.ASSETS.fetch(new Request(page.href));
        if(!source.ok)return new Response('Page unavailable.',{status:503});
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
<meta property="og:image:alt" content="A globe with routes from Utah above the Great Salt Lake, Promontory, Hill Air Force Base, the State Capitol, Temple Square, Utah universities, and Park City">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${url.origin}/og-image.png">
</head>`);
        // Admin-set site theme: inject data-theme into <html> server-side so
        // the first paint is already Day/Night (no flash, no client fetch).
        // 'auto' injects nothing and prefers-color-scheme governs as before.
        const theme=await siteTheme(env);
        if(theme==='light'||theme==='dark'){
          html=html.replace('<html lang="en"',`<html data-theme="${theme}" lang="en"`)
            .replace(/<meta name="theme-color"[^>]*>/g,'')
            .replace('</head>',()=>`<meta name="theme-color" content="${theme==='dark'?'#101c26':'#fcfaf4'}">\n</head>`);
        }
        // Only enable submissions on the designated host with a real backend.
        if(existing && editorHosts.has(url.hostname))html=html.replace('<html ','<html data-editor-api="enabled" ');
        return new Response(request.method==='HEAD'?null:html,{headers:{
          'content-type':'text/html; charset=utf-8','x-robots-tag':'noindex, nofollow',
          // 60s (was 300) so an admin theme change reaches visitors within
          // about a minute despite CDN/browser HTML caching.
          'cache-control':'public, max-age=60','x-content-type-options':'nosniff',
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

