// 首页那粒 3D USDT 币：自己写的 WebGL，没有用别的程序库。可以用手拨，点一下会翻。
(()=>{'use strict';
const cv=document.querySelector('#coin');if(!cv)return;
const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS=`attribute vec3 p;attribute vec3 n;attribute float k;uniform mat4 M;uniform mat4 P;varying vec3 vn;varying float vk;varying vec3 vp;varying vec3 vl;
void main(){vec4 w=M*vec4(p,1.);vp=w.xyz;vn=mat3(M)*n;vk=k;vl=p;gl_Position=P*w;}`;
const FS=`precision highp float;varying vec3 vn;varying float vk;varying vec3 vp;varying vec3 vl;uniform sampler2D A;uniform sampler2D B;uniform mat4 M;
vec3 env(vec3 r){
  float top=smoothstep(.2,.95,r.y);
  float key=smoothstep(.72,.99,dot(r,normalize(vec3(-.5,.55,.67))));
  float rimL=smoothstep(.8,.99,dot(r,normalize(vec3(.85,.1,.3))));
  float low=smoothstep(-.1,-.9,r.y);
  float mid=1.-abs(r.y);return vec3(.05,.05,.04)+vec3(.5,.38,.18)*mid*mid*.5+vec3(1.,.97,.9)*(top*.55+key*2.6)+vec3(1.,.9,.7)*rimL*1.1+vec3(.6,.42,.16)*low*.35;
}
vec4 tx(vec2 u){return vk<.5?texture2D(A,u):texture2D(B,u);}
float hgt(vec2 u){vec4 c=tx(u);return smoothstep(.5,.92,min(c.r,min(c.g,c.b)))*c.a;}
void main(){
  vec3 N=normalize(vn),V=normalize(vec3(0.,0.,4.6)-vp),col;
  vec3 GOLD=vec3(1.,.77,.34);
  if(vk<1.5){
    float sx=vk<.5?1.:-1.,r=length(vl.xy);vec2 d=r>0.?vl.xy/r:vec2(0.);
    vec3 no=vec3(0.,0.,sx);float gem=0.,h=0.;vec3 alb=vec3(0.);
    if(r>.84){float b=clamp((r-.92)/.08,-1.,1.);no=normalize(vec3(d*b*.9,sx));}
    else if(r>.78){float a=atan(vl.y,vl.x);float bd=sin(a*36.);no=normalize(vec3(d*((r-.81)/.03)*.6+vec2(-d.y,d.x)*bd*.5,sx));}
    else{
      vec2 u=vec2(sx*vl.x,vl.y)/.66*.5+.5;
      if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 c=tx(u);gem=smoothstep(.35,.65,c.a);alb=c.rgb;
        float e=.006;h=hgt(u);
        float hx=hgt(u+vec2(e,0.))-hgt(u-vec2(e,0.));
        float hy=hgt(u+vec2(0.,e))-hgt(u-vec2(0.,e));
        float ax=tx(u+vec2(e,0.)).a-tx(u-vec2(e,0.)).a;
        float ay=tx(u+vec2(0.,e)).a-tx(u-vec2(0.,e)).a;
        no=normalize(vec3(-sx*(hx*1.4+ax*1.1),-(hy*1.4+ay*1.1),sx));}
      if(gem<.5){float g=sin(r*150.);no=normalize(no+vec3(d*g*.10,0.));}
    }
    N=normalize(mat3(M)*no);vec3 R=reflect(-V,N);
    vec3 metal=GOLD*env(R);
    vec3 L=normalize(vec3(-.5,.6,.7));float fr=pow(1.-max(dot(N,V),0.),4.);
    vec3 enamel=alb*(.22+.95*max(dot(N,L),0.))+env(R)*(.05+.5*fr);
    vec3 silver=vec3(.97,.98,.96)*(env(R)*.85+.28);
    col=mix(metal,mix(enamel,silver,h),gem);
  }else{
    float a=atan(vl.y,vl.x);vec3 t=mat3(M)*vec3(-sin(a),cos(a),0.);
    N=normalize(N+t*sin(a*150.)*.55);col=GOLD*env(reflect(-V,N))*.95;
  }
  col=col/(1.+col*.42);gl_FragColor=vec4(pow(col,vec3(.4545)),1.);
}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw 0}catch(e){console.warn('coin',e);return}
gl.useProgram(pr);
// 形状：两面圆片 + 一圈边
const N=128,H=.085,v=[],tri=(...a)=>v.push(...a);
for(let i=0;i<N;i++){const a=i/N*6.2831853,b=(i+1)/N*6.2831853,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  tri(0,0,H,0,0,1,0, ca,sa,H,0,0,1,0, cb,sb,H,0,0,1,0);
  tri(0,0,-H,0,0,-1,1, cb,sb,-H,0,0,-1,1, ca,sa,-H,0,0,-1,1);
  tri(ca,sa,H,ca,sa,0,2, ca,sa,-H,ca,sa,0,2, cb,sb,H,cb,sb,0,2, cb,sb,H,cb,sb,0,2, ca,sa,-H,ca,sa,0,2, cb,sb,-H,cb,sb,0,2)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
[['p',3,0],['n',3,12],['k',1,24]].forEach(([n,s,o])=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,28,o)});
const U=n=>gl.getUniformLocation(pr,n);
const tex=(unit,src)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
// 背面：照正面的宝石形状，中间写 RM
const back=img=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(img,0,0,256,256);g.globalCompositeOperation='source-in';g.fillStyle='#26a17b';g.fillRect(0,0,256,256);g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.font='900 92px "DIN Alternate","Avenir Next","Helvetica Neue",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('RM',128,118);return c};
gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return [t/a,0,0,0, 0,t,0,0, 0,0,(r+n)/(n-r),-1, 0,0,2*r*n/(n-r),0]};
const mul=(a,b)=>{const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o};
const rotY=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]},rotX=a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]},rotZ=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]};
let ang=cv.dataset.ang?+cv.dataset.ang:calm?.45:-2.2,vel=calm?0:9,tx=0,ty=0,sc=calm?1:0,ready=false,seen=true,last=0,t0=0,W=0,Hh=0;
function size(){const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&(w!==W||h!==Hh)){W=cv.width=w;Hh=cv.height=h;gl.viewport(0,0,w,h)}}
function draw(t){size();if(!W)return;const s=sc*(1+.0*t);let M=mul(rotX(-.16+ty+Math.sin(t*.0007)*.05),mul(rotZ(.06),rotY(ang)));M=mul([s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1],M);
  const T=[1,0,0,0,0,1,0,0,0,0,1,0,0,Math.sin(t*.0011)*.03,-4.6,1];gl.uniformMatrix4fv(U('P'),false,new Float32Array(mul(persp(.52,W/Hh,.5,20),T)));gl.uniformMatrix4fv(U('M'),false,new Float32Array(M));
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,v.length/7)}
function loop(t){if(!ready)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!t0)t0=t;
  if(!calm){vel+=(.55-vel)*Math.min(1,dt*1.6);ang+=vel*dt;sc+=(1-sc)*Math.min(1,dt*5)}
  draw(t);if(!cv.classList.contains('on'))cv.classList.add('on');if(seen&&!document.hidden&&!calm)requestAnimationFrame(loop)}
const wake=()=>{if(ready&&seen&&!document.hidden){last=0;requestAnimationFrame(loop)}};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()}).observe(cv);document.addEventListener('visibilitychange',wake);addEventListener('resize',()=>{if(calm&&ready)draw(0)});
// 用手拨
let dn=null;cv.addEventListener('pointerdown',e=>{dn={x:e.clientX,m:0,t:performance.now()};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!dn)return;const d=e.clientX-dn.x;dn.x=e.clientX;dn.m+=Math.abs(d);if(!calm){ang+=d*.012;vel=d*.9}});
const up=()=>{if(!dn)return;if(dn.m<6&&!calm){vel=17;dispatchEvent(new CustomEvent('coinflip'))}dn=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>dn=null);
cv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!calm)vel=17;dispatchEvent(new CustomEvent('coinflip'))}});
addEventListener('coinkick',()=>{if(!calm&&vel<6)vel=7});
const img=new Image();img.onload=()=>{try{tex(0,img);tex(1,back(img));gl.uniform1i(U('A'),0);gl.uniform1i(U('B'),1);ready=true;wake();if(calm)draw(0),cv.classList.add('on')}catch(e){console.warn('coin',e)}};img.src='./img/usdt.png';
})();
