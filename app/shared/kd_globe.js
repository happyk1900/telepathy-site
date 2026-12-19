/* K-DRIVE · Quả cầu Trái Đất (kiểu C). WebGL1, 2 bản đồ 2048x1024.
   Dùng: KDGlobe.mount(canvas, {day:'trai-dat.webp', night:'trai-dem.webp', now:()=>new Date()})
   Trả về {stop(), start(), draw()}. Không WebGL -> trả về null (app tự hiện ảnh phẳng). */
(function(w){
var VS='attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
var FS='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;uniform sampler2D t;uniform sampler2D t2;uniform float a;uniform vec3 Lu;uniform vec3 Le;'+
'void main(){float r2=dot(v,v);if(r2>1.0){gl_FragColor=vec4(0.);return;}'+
'float z=sqrt(1.0-r2);vec3 n=vec3(v.x,v.y,z);float tl=0.30;float c=cos(tl),s=sin(tl);'+
'vec3 w=vec3(n.x,n.y*c+n.z*s,-n.y*s+n.z*c);'+
'float lat=asin(clamp(w.y,-1.,1.));float lon=atan(w.x,w.z)+a;'+
'vec2 uv=vec2(fract(lon/6.2831853+0.5),0.5-lat/3.1415926);'+
'vec3 dc=texture2D(t,uv).rgb;vec3 nc=texture2D(t2,uv).rgb;'+
'float st=0.5235988;float dla=abs(fract(lat/st+0.5)-0.5)*st;float dlo=abs(fract(lon/st+0.5)-0.5)*st*cos(lat);'+
'float gl=max(1.0-smoothstep(0.0030,0.0085,dla),1.0-smoothstep(0.0030,0.0085,dlo));'+
'float eq=1.0-smoothstep(0.0036,0.0095,abs(lat));gl=max(gl,eq);float gz=gl*smoothstep(0.0,0.35,z);'+
'vec3 L=normalize(Lu);float nd=dot(vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon)),normalize(Le));'+
'float day=smoothstep(-0.10,0.24,nd);'+
'vec3 lit=mix(dc,vec3(0.86,1.0,0.98),gz*0.34)*(0.86+0.34*max(nd,0.0));'+
'vec3 nite=mix(nc,vec3(0.7,0.85,1.0),gz*0.12)*1.12;'+
'float tw=exp(-pow(nd/0.13,2.0));vec3 col=mix(nite,lit,day);col+=vec3(1.0,0.55,0.25)*tw*0.16*day;'+
'float f=pow(1.0-z,2.4);col=mix(col,vec3(0.55,0.98,0.95),f*mix(0.22,0.9,day));'+
'float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.0),28.0);col+=vec3(1.,1.,.9)*sp*0.32*day;'+
'float al=smoothstep(1.0,0.985,sqrt(r2));gl_FragColor=vec4(col*al,al);}';
function mount(cv,o){
 var gl=null;try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true})}catch(e){}if(!gl)return null;
 var dpr=Math.min(window.devicePixelRatio||1,2),cw=Math.round(cv.getBoundingClientRect().width*dpr);if(cw>=200){cv.width=cv.height=Math.min(cw,768)}
 var nowF=o.now||function(){return new Date()},gate=o.gate||function(){return true};
 function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x}
 var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 var pl=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(pl);gl.vertexAttribPointer(pl,2,gl.FLOAT,false,0,0);
 var uA=gl.getUniformLocation(pr,'a'),uLu=gl.getUniformLocation(pr,'Lu'),uLe=gl.getUniformLocation(pr,'Le');
 var Lx=-0.78,Ly=0.22,Lz=0.50,Ln=Math.sqrt(Lx*Lx+Ly*Ly+Lz*Lz);Lx/=Ln;Ly/=Ln;Lz/=Ln;
 var reduce=w.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 var ang=106.7*Math.PI/180,last=0,run=false,raf=0,got=0,ok=false;
 function sun(){var d=nowF(),utc=d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600,
  sl=(12-utc)*Math.PI/12,doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5),
  dec=-23.44*Math.PI/180*Math.cos(2*Math.PI*(doy+10)/365);
  return [Math.cos(dec)*Math.sin(sl),Math.sin(dec),Math.cos(dec)*Math.cos(sl)]}
 var SUN=null,sunAt=-1e9;
 function draw(){if(!ok)return;var tn=performance.now();if(tn-sunAt>20000){SUN=sun();sunAt=tn}var e=SUN;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uA,ang);gl.uniform3f(uLu,Lx,Ly,Lz);gl.uniform3f(uLe,e[0],e[1],e[2]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 var FPS=o.fps||30,gap=1000/FPS-2;
 function loop(t){if(!run)return;if(!gate()){run=false;last=0;return}raf=requestAnimationFrame(loop);if(last&&t-last<(o.gap?o.gap()-2:gap))return;var dt=last?Math.min(t-last,100):16;last=t;ang=(ang+dt/1000*0.16)%6.2831853;draw()}
 function start(){if(reduce||run||!ok||!gate())return;run=true;last=0;raf=requestAnimationFrame(loop)}
 function stop(){run=false;if(raf){cancelAnimationFrame(raf);raf=0}}
 function tex(im,unit,name){var T=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,T);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.uniform1i(gl.getUniformLocation(pr,name),unit)}
 var i1=new Image(),i2=new Image();
 function ready(){if(++got<2)return;tex(i1,0,'t');tex(i2,1,'t2');ok=true;draw();start()}
 i1.onload=ready;i2.onload=ready;i1.onerror=i2.onerror=function(){if(o.onfail)o.onfail()};i1.src=o.day;i2.src=o.night;
 document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else start()});
 return {start:start,stop:stop,draw:draw};
}
w.KDGlobe={mount:mount};
})(window);
