/* A spherical projection with an independent, elevated great-circle path layer.
   The atlas texture combines Natural Earth 1:50m shaded relief and borders. */
(() => {
  let canvas=document.querySelector('#earth');
  const el=document.querySelector('#routes'), ctx=el.getContext('2d');
  const wrap=canvas.parentElement, motion=document.querySelector('#motion'), center=document.querySelector('#recenter'), tip=wrap.querySelector('.route-tip');
  const {sin,cos,PI,sqrt,abs,hypot,round,max,min}=Math, D=PI/180;
  const slc=[-111.89,40.76], prefers=matchMedia('(prefers-reduced-motion: reduce)');
  let drag,lon=-87,lat=25,time=0,width,r,origin,dpr,visible=true,paused=prefers.matches,auto=true,hot=null,frame=0,stamp=0;
  let paths=[
    [137.97,36.24,'sister-cities','Matsumoto, Japan',.35],
    [-175.2,-21.1,'pacific','Tonga',.31],
    [13.4,52.5,'halvorsen','Berlin, Germany',.37],
    [-99.1,19.4,'centro','Mexico City, Mexico',.11],
    [-77,-12,'sister-cities','Peru',.2],
    [-21.9,64.1,'icelanders','Iceland',.20],
    [-7.6,33.6,'morocco','Morocco',.20],
    [-157.86,21.3,'cannon','Hawaiʻi',.14],
    [2.35,48.85,'olympics','Paris, France',.14],
  ].map(([x,y,story,label,h],i)=>{
    const line=d3.geoInterpolate(slc,[x,y]);
    return {story,label,i,nodes:Array.from({length:97},(_,n)=>{
      const t=n/96, [a,b]=line(t).map(x=>x*D), k=1+sin(PI*t)*h;
      return [sin(a)*cos(b)*k,sin(b)*k,cos(a)*cos(b)*k];
    })};
  });
  // Admin-hidden stories lose their arc too (best-effort; failure keeps all arcs).
  fetch('/api/content').then(r=>r.ok?r.json():null).then(c=>{
    if(!c||!c.stories)return;
    const kept=paths.filter(p=>!(c.stories[p.story]&&c.stories[p.story].hidden));
    if(kept.length&&kept.length<paths.length){paths=kept;paths.forEach((p,i)=>p.i=i);routeIndex=0;hot=null;}
  }).catch(()=>{});
  // The sphere is ray-cast from an orthographic camera. Texture and arcs share a pose.
  function gpu(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<atlas.width)return;
    const prog=gl.createProgram();
    function shader(type,src){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog,sh);
    }
    shader(gl.VERTEX_SHADER,'attribute vec2 a; varying vec2 p; void main(){p=a;gl_Position=vec4(a,0.,1.);}');
    shader(gl.FRAGMENT_SHADER,[
      'precision highp float; varying vec2 p; uniform sampler2D atlas; uniform vec2 rot;',
      'void main(){float rr=dot(p,p); if(rr>1.)discard;',
      'float z=sqrt(1.-rr), c=cos(rot.y), s=sin(rot.y);',
      'float x=fract(.5+(atan(p.x,z*c-p.y*s)+rot.x)/6.2831853);',
      'float y=.5-asin(clamp(p.y*c+z*s,-1.,1.))/3.14159265;',
      'vec3 base=texture2D(atlas,vec2(x,y)).rgb;',
      'float lit=max(0., dot(vec3(p,z),normalize(vec3(-.52,.65,.9))));',
      'vec3 col=base*(.63+.52*lit)+vec3(.01,.034,.046)*(1.-lit);',
      'float rim=pow(1.-z,3.); col=mix(col,vec3(.91,.78,.48),.42*rim);',
      'float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.54);',
      'gl_FragColor=vec4(col+(grain-.5)*.067,1.-smoothstep(.993,1.,rr));}'].join('\n'));
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const rot=gl.getUniformLocation(prog,'rot');gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const f of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,f,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    return (x,y)=>{
      gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(rot,x,y);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
  }
  // On devices without WebGL, cache each parallel's sample coordinates between drags.
  function software(){
    const c=document.createElement('canvas');c.width=atlas.width;c.height=atlas.height;
    const b=c.getContext('2d');b.drawImage(atlas,0,0);
    const tex=b.getImageData(0,0,c.width,c.height).data, out=canvas.getContext('2d');
    let prev,cols,blob,light,size;
    return (lng,phi)=>{
      const m=canvas.width,n=m*m;
      if(prev!==phi||size!==m){
        prev=phi;size=m;blob=out.createImageData(m,m);cols=new Int32Array(n);light=new Float32Array(n);
        const s=sin(phi),v=cos(phi);
        for(let i=0;i<n;i++){
          const x=(i%m+.5)/m*2-1,y=1-(Math.floor(i/m)+.5)/m*2,z=sqrt(1-x*x-y*y);
          if(isNaN(z)) continue;
          cols[i]=Math.floor((.5-Math.asin(y*v+z*s)/PI)*c.height)*c.width+Math.floor((.5+Math.atan2(x,z*v-y*s)/(2*PI))*c.width);
          light[i]=.65+.52*max(0,(-.52*x+.65*y+.9*z)/1.23);blob.data[i*4+3]=255;
        }
      }
      const k=round(lng*c.width/(2*PI)),data=blob.data;
      for(let i=0;i<n;i++)if(light[i]){
        const loc=cols[i], u=loc%c.width, j=4*(loc-u+(u+k%c.width+c.width)%c.width);
        data[4*i]=tex[j]*light[i];data[4*i+1]=tex[j+1]*light[i];data[4*i+2]=tex[j+2]*light[i];
      }
      out.putImageData(blob,0,0);
    };
  }
  let planet,sw=false,previousLon,previousLat;
  const atlas=new Image();atlas.src='/art/atlas.webp';
  atlas.onload=()=>{
    try{planet=gpu()}catch{}
    if(!planet){
      if(!canvas.getContext("2d")){const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;}
      sw=true;planet=software()
    }
    size();canvas.classList.add('loaded');wrap.classList.add('ready');
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();wrap.classList.remove('ready');planet=null});
    canvas.addEventListener('webglcontextrestored',()=>atlas.onload());
  };
  function size(){
    width=wrap.clientWidth;if(!width)return;
    r=width/3;origin=width/2;dpr=min(2,Math.max(1.4,devicePixelRatio));
    canvas.width=canvas.height=min(sw?550:1450,round(r*2*dpr));el.width=el.height=round(width*dpr);
    ctx.setTransform(dpr,0,0,dpr,origin*dpr,origin*dpr);previousLon=null;draw();
  }
  function dot(x,y,r,fill,stroke,l=1){
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
  }
  const plane=new Path2D('M14 0Q13 -2 8 -2L3 -2 -5 -12 -8 -12 -4 -2 -10 -1.5 -13 -5 -15 -5 -13 0 -15 5 -13 5 -10 1.5 -4 2 -8 12 -5 12 3 2 8 2Q13 2 14 0Z');
  function draw(){
    if(!width||!planet)return;
    const a=(lon+(auto?sin(time*.154)*10:0))*D, b=lat*D;
    if(a!==previousLon||b!==previousLat){planet(a,b);previousLon=a;previousLat=b}
    const sa=sin(a),ca=cos(a),sb=sin(b),cb=cos(b);
    const scale=max(.73,min(1.26,r/245));ctx.clearRect(-origin,-origin,width,width);
    dot(0,0,r+.25,null,'#183b49',1.1);
    dot(0,0,r+4,null,'#ac80469e',.95);
    for(let i=0;i<144;i++){
      let x=cos(i*PI/72),y=sin(i*PI/72),len=i%6?2:6;
      ctx.beginPath();ctx.moveTo(x*(r+4),y*(r+4));ctx.lineTo(x*(r+4+len),y*(r+4+len));
      ctx.strokeStyle='#98744b99';ctx.lineWidth=.8;ctx.stroke();
    }
    const forced=document.documentElement.dataset.theme;
    const night=forced?forced==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
    for(const p of paths){
      const samples=p.nodes.map(([u,v,w])=>{
        const x=u*ca-w*sa,t=w*ca+u*sa,y=t*sb-v*cb,z=v*sb+t*cb;
        return [x*r,y*r,z>0||x*x+y*y>1];
      });p.screen=samples;
      const selected=hot===p;
      ctx.beginPath();let last=false;
      for(const [x,y,show] of samples){
        if(show){if(!last)ctx.moveTo(x,y);else ctx.lineTo(x,y)}last=show;
      }
      ctx.strokeStyle='rgba(80,44,13,.56)';ctx.lineWidth=selected?4:2.35*scale;ctx.stroke();
      ctx.strokeStyle=selected?'#fff9db':p.i%3===1?'#ffe2a3':'#ffb343';ctx.lineWidth=selected?3:1.45*scale;ctx.stroke();
      const [x,y,show]=samples[96];
      if(show)dot(x,y,selected?5.8:3.4*scale,'#feaf31','#fff4d4',1.2);
      const f=((time/(10+p.i*.87)+(.48+p.i*.28))%1)*95, i=Math.floor(f);
      const [x0,y0,on]=samples[i],[x1,y1]=samples[i+1];
      if(!on)continue;const cx=x0+(x1-x0)*(f-i),cy=y0+(y1-y0)*(f-i);
      if(p.i===0||p.i===2||selected){
        ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.atan2(y1-y0,x1-x0));ctx.scale(scale*.85,scale*.85);
        ctx.fillStyle=night?'#ffcc78':'#fff3ce';ctx.strokeStyle='#132f3d';ctx.lineWidth=1.2;ctx.lineJoin='round';ctx.stroke(plane);ctx.fill(plane);ctx.restore();
      }else dot(cx,cy,2*scale,'#fff8d2');
    }
    const [sx,sy,on]=paths[0].screen[0];
    if(on){
      dot(sx,sy,12*scale+2*sin(time*2.8),'#ffc43e55','#fff0b5cc',1.2);
      dot(sx,sy,6.4*scale,'#ee7829','#fff7d4',2);
      dot(sx,sy,2*scale,'#461b0e');
      ctx.save();ctx.translate(sx-13*scale,sy+17*scale);ctx.scale(scale,scale);
      ctx.beginPath();ctx.moveTo(7,-10);ctx.lineTo(-2,0);ctx.lineTo(-16,0);ctx.strokeStyle='#f9dfa0';ctx.lineWidth=1.5;ctx.stroke();
      ctx.beginPath();ctx.roundRect(-77,-13,64,26,3);ctx.fillStyle='#102d3d';ctx.fill();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff6d9';ctx.font='bold 13px Inter, sans-serif';ctx.fillText('U T A H',-45,0);ctx.restore();
    }
  }
  let routeIndex=-1;
  function chooseRoute(){
    routeIndex=(routeIndex+1)%paths.length;
    const p=paths[routeIndex];hot=p;
    tip.textContent=p.label+' · Press Enter to read';
    tip.style.left="50%";tip.style.top="39%";tip.hidden=false;
    draw();
  }
  el.addEventListener("blur",()=>{routeIndex=-1;hot=null;tip.hidden=true;draw()});
  function tick(now){
    frame=0;if(!visible||paused||document.hidden)return;
    if(now-stamp>(sw?61:31)){
      if(!drag&&!hot)time+=min(.07,(now-stamp)/1000);stamp=now;draw()
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);
    motion.title=paused?'Play animation':'Pause animation';motion.setAttribute('aria-label',motion.title);motion.classList.toggle('stopped',paused);
    document.querySelector('.cover').classList.toggle('still',paused);draw();frame=requestAnimationFrame(tick);
  }
  function reset(){auto=true;time=0;lon=-87;lat=25;hot=null;tip.hidden=true;draw()}
  function local(e){const box=el.getBoundingClientRect();return [e.clientX-box.left-origin,e.clientY-box.top-origin]}
  function nearest(e){
    const [x,y]=local(e);let best=null,d=e.pointerType==='touch'?17:9;
    for(const p of paths)for(const [xx,yy,on] of (p.screen||[]).slice(8))if(on&&hypot(xx-x,yy-y)<d){d=hypot(xx-x,yy-y);best=p}
    return best;
  }
  function hold(){if(auto)lon+=sin(time*.154)*10;auto=false;hot=null;tip.hidden=true}
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,lon:lon+(auto?sin(time*.154)*10:0),lat,moved:false};
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&hypot(dx,dy)<5)return;
      drag.moved=true;hold();lon=drag.lon-dx*70/r;lat=max(-70,min(75,drag.lat+dy*55/r));draw();
    }else if(e.pointerType!=='touch'){
      hot=nearest(e);el.style.cursor=hot?'pointer':'grab';tip.hidden=!hot;
      if(hot){const [x,y]=local(e);tip.textContent=hot.label+' · Read story';tip.style.left=(x+origin)+'px';tip.style.top=(y+origin)+'px'}
      if(paused)draw();
    }
  });
  el.addEventListener('pointerup',e=>{const hit=drag&&!drag.moved&&nearest(e);drag=null;if(hit){hot=null;tip.hidden=true;window.dispatchEvent(new CustomEvent('read-route',{detail:hit.story}))}});
  el.addEventListener('pointerleave',()=>{hot=null;tip.hidden=true;if(paused)draw()});
  el.addEventListener('pointercancel',()=>drag=null);
  el.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==="r"){chooseRoute();e.preventDefault();return}
    if(e.key==="Enter"&&hot){e.preventDefault();window.dispatchEvent(new CustomEvent("read-route",{detail:hot.story}));return}
    if(e.key==='Home'){reset();e.preventDefault();return}
    if(e.key===' '){motion.click();e.preventDefault();return}
    const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];
    if(delta){e.preventDefault();hold();lon+=delta[0];lat=max(-70,min(75,lat+delta[1]));draw()}
  });
  motion.onclick=()=>{paused=!paused;sync()};center.onclick=reset;
  prefers.addEventListener('change',()=>{paused=prefers.matches;sync()});
  new ResizeObserver(size).observe(wrap);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(wrap);
  document.addEventListener('visibilitychange',sync);sync();
})();
