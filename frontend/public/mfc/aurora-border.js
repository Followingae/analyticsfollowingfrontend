"use strict";(()=>{var J=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,Q=`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uScale;
uniform vec4 uGeo;
uniform vec4 uLine;
uniform vec4 uClock;
uniform vec4 uLook;
uniform vec4 uGlowA;
uniform vec4 uSky;
uniform vec3 uLineC;
uniform vec3 uShine;
uniform vec3 uTint;
uniform vec4 uRest;
uniform vec3 uA0;
uniform vec3 uA1;
uniform vec3 uA2;
out vec4 fragColor;

const float PI = 3.14159265358979;

float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float perim(vec2 p, vec2 b, float r) {
  float ex = b.x - r;
  float ey = b.y - r;
  float q = PI * 0.5 * r;
  if (abs(p.x) <= ex) {
    if (p.y < 0.0) return p.x >= 0.0 ? p.x : 4.0 * ex + 4.0 * ey + 4.0 * q + p.x;
    return ex + 2.0 * q + 2.0 * ey + (ex - p.x);
  }
  if (abs(p.y) <= ey) {
    if (p.x > 0.0) return ex + q + (p.y + ey);
    return 3.0 * ex + 3.0 * q + 2.0 * ey + (ey - p.y);
  }
  vec2 c = vec2(p.x > 0.0 ? ex : -ex, p.y > 0.0 ? ey : -ey);
  float th = atan(p.y - c.y, p.x - c.x);
  if (p.x > 0.0 && p.y < 0.0) return ex + r * (th + PI * 0.5);
  if (p.x > 0.0) return ex + q + 2.0 * ey + r * th;
  if (p.y > 0.0) return 3.0 * ex + 2.0 * q + 2.0 * ey + r * (th - PI * 0.5);
  return 3.0 * ex + 3.0 * q + 4.0 * ey + r * (th + PI);
}

float wrapp(float a, float P) { return a - P * floor(a / P); }

float hash2(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }

float pnoise(vec2 x, float period) {
  vec2 i = floor(x);
  vec2 u = fract(x);
  u = u * u * (3.0 - 2.0 * u);
  float i0 = wrapp(i.x, period);
  float i1 = wrapp(i.x + 1.0, period);
  float a = hash2(vec2(i0, i.y));
  float b = hash2(vec2(i1, i.y));
  float c = hash2(vec2(i0, i.y + 1.0));
  float d = hash2(vec2(i1, i.y + 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float pfbm(vec2 x, float period) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * pnoise(x, period);
    x = vec2(x.x * 2.0, x.y * 2.0 + 17.1);
    period *= 2.0;
    a *= 0.5;
  }
  return v / 0.9375;
}

float fbm(vec2 x) { return pfbm(x, 1.0e6); }

float fall(float d, float len) {
  float x = d / max(len, 0.001);
  return 0.6 * exp(-x * x) + 0.4 * exp(-2.5 * x);
}

void main() {
  vec2 position = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;
  vec2 p = position - uGeo.xy * 0.5;
  vec2 b = uGeo.xy * 0.5 - uGeo.z;
  float r = min(uGeo.w, min(b.x, b.y));
  float d = roundRect(p, b, r);
  float P = 4.0 * (b.x - r) + 4.0 * (b.y - r) + 2.0 * PI * r;
  float u = perim(p, b, r) / P;
  float t2 = uClock.x * uSky.y;
  float level = uClock.y;

  float rib = pfbm(vec2(wrapp(u * 7.0 - t2 * 0.35, 7.0), t2 * 0.25), 7.0);
  float h = smoothstep(0.42, 0.78, rib) * uSky.w + 0.08;
  float curtain = 0.0;
  float depth = max(uSky.z, 1.0);
  float top = p.y + b.y;
  if (d < 0.0) {
    float sway = 14.0 * sin(top / 40.0 + t2 * 0.7 + p.x / 90.0) + 22.0 * (fbm(vec2(top / 70.0 + p.x / 150.0, t2 * 0.25)) - 0.5);
    float x = p.x + sway;
    float cols = fbm(vec2(x / 46.0, t2 * 0.16));
    float fine = fbm(vec2(x / 9.0, t2 * 0.3 + 3.0));
    float streak = 0.45 + 0.75 * fine * fine;
    float reach = depth * (0.6 + 0.8 * cols);
    float drop = exp(-top / reach) * smoothstep(0.0, 5.0, top);
    float glowTop = 1.0 + 1.6 * exp(-top / 7.0);
    curtain = smoothstep(0.3, 0.72, cols) * streak * drop * glowTop * uSky.x * (1.0 - smoothstep(-2.0, 0.0, d));
    h += 0.6 * smoothstep(0.45, 0.8, cols) * exp(-abs(d) / 3.0) * step(top, 3.0);
  }
  float depthT = clamp(top / (depth * 1.3), 0.0, 1.0);
  vec3 cc = depthT < 0.5 ? mix(uA0, uA1, depthT * 2.0) : mix(uA1, uA2, depthT * 2.0 - 1.0);
  float ca = clamp(curtain, 0.0, 1.0);

  float m = 0.45 + 0.55 * clamp(h, 0.0, 1.0);
  float hc = clamp(h, 0.0, 1.0);
  float hm = min(h, 1.5);
  float lineD = abs(d + uLine.x * 0.5);
  float hw = uLine.x * 0.5 * (1.0 + uLine.w * hm);
  float fe = max(uLine.z, uLine.y);
  float edge = 1.0 - smoothstep(uLine.x * 0.5 - fe, uLine.x * 0.5 + fe, lineD);
  float cov = (1.0 - smoothstep(hw - fe, hw + fe, lineD)) * m;
  vec3 lc = mix(uLineC, uShine, hc * uLook.y);
  float la = clamp(cov * mix(uLook.x, 1.0, hc) * level, 0.0, 1.0);
  float dOut = max(d, 0.0);
  float dIn = max(-d - uLine.x, 0.0);
  float g = d > 0.0 ? uGlowA.x * fall(dOut, 7.5) : uGlowA.y * fall(dIn, 4.5) + uGlowA.z * exp(-dIn / 13.0);
  g *= m * (1.0 + uLook.z * hc);
  g += uGlowA.w * hm * exp(-lineD / 2.6);
  g = clamp(g * level, 0.0, 1.0);

  vec4 o = vec4(uLineC * uTint * g, g);
  vec4 e = vec4(cc * ca, ca) * level;
  o = e + o * (1.0 - e.a);
  float ra = uRest.a * edge * (1.0 - level);
  o = vec4(uRest.rgb * ra, ra) + o * (1.0 - ra);
  fragColor = vec4(lc * la, la) + o * (1.0 - la);
}`,m={cornerRadius:32,lineWidth:.85,lineSoftness:.4,swell:1.4,glowLift:.25,curtainDepth:46,flow:1,ribbons:1,fadeIn:.4,fadeOut:.3,lineOpacity:.6,lineOpacityDark:1,curtainStrength:.425,curtainStrengthDark:.5,outerGlow:.08,outerGlowDark:.3,innerGlow:.04,innerGlowDark:.1,wash:.015,washDark:.105,flare:.2,flareDark:.5,shineMix:0,shineMixDark:1,restAlpha:.08,restAlphaDark:.07,line:"#1a1915",lineDark:"#9c9a93",shine:"#4a4842",shineDark:"#e8e6e0",curtainTop:"#1a1915",curtainTopDark:"#8d8a81",curtainMid:"#2e2d29",curtainMidDark:"#5e5b53",curtainLow:"#4a4842",curtainLowDark:"#3c3b35",glow:"#ffffff",glowDark:"#ffffff",rest:"#000000",restDark:"#ffffff"},H=(a,t)=>{let i=Math.pow(t.fadeIn>0?Math.min(Math.max(a/t.fadeIn,0),1):1,.8);return i*i*(3-2*i)},Z=(a,t)=>{let i=t.fadeOut>0?Math.min(Math.max(a/t.fadeOut,0),1):1;return(1-i)*(1-i)},b=a=>{let t=parseInt(String(a).slice(1),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]};function D(a,t={},i={}){let n={...m,...t},s=!!(i.dark&&i.dark()),r=document.createElement("canvas");r.setAttribute("aria-hidden","true"),Object.assign(r.style,{position:"absolute",left:"-32px",top:"-32px",pointerEvents:"none",zIndex:"3"}),(i.mount||a).appendChild(r);let e=r.getContext("webgl2",{premultipliedAlpha:!0,alpha:!0,antialias:!1,preserveDrawingBuffer:!!i.preserve});if(!e)return{set(){},setOn(){},setDark(){},redraw(){},dispose(){r.remove()},debug:{}};let G=(o,c)=>{let h=e.createShader(o);if(e.shaderSource(h,c),e.compileShader(h),!e.getShaderParameter(h,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(h)||"shader failed");return h},d=e.createProgram();if(e.attachShader(d,G(e.VERTEX_SHADER,J)),e.attachShader(d,G(e.FRAGMENT_SHADER,Q)),e.linkProgram(d),!e.getProgramParameter(d,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(d)||"link failed");e.useProgram(d);let j=e.createVertexArray();e.bindVertexArray(j);let Y=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,Y),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let O=e.getAttribLocation(d,"aPos");e.enableVertexAttribArray(O),e.vertexAttribPointer(O,2,e.FLOAT,!1,0,0);let l={};for(let o of["uRes","uScale","uGeo","uLine","uClock","uLook","uGlowA","uSky","uLineC","uShine","uTint","uRest","uA0","uA1","uA2"])l[o]=e.getUniformLocation(d,o);let K=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,p=()=>performance.now()/1e3,w=i.isOn!==!1,_=p(),v=null,E=0,y=w,x=null,S=!0,g=0,A={w:0,h:0,scale:1},u=o=>n[s&&`${o}Dark`in m?`${o}Dark`:o],X=()=>{let o=a.offsetWidth,c=a.offsetHeight;if(!o||!c)return!1;let W=(a.getBoundingClientRect().width/o||1)*(window.devicePixelRatio||1),L=o+64,R=c+64,M=Math.max(1,Math.round(L*W)),$=Math.max(1,Math.round(R*W));return(r.width!==M||r.height!==$)&&(r.width=M,r.height=$),r.style.width=`${L}px`,r.style.height=`${R}px`,A={w:L,h:R,scale:M/L},!0},P=o=>v!=null?E*Z(p()-v,n):H(o,n),k=(o,c)=>{if(!X())return;e.viewport(0,0,r.width,r.height),e.uniform2f(l.uRes,r.width,r.height),e.uniform1f(l.uScale,A.scale),e.uniform4f(l.uGeo,A.w,A.h,32,n.cornerRadius),e.uniform4f(l.uLine,n.lineWidth,1/Math.max(A.scale,1),n.lineSoftness,n.swell),e.uniform4f(l.uClock,o,c,0,0),e.uniform4f(l.uLook,u("lineOpacity"),u("shineMix"),n.glowLift,0),e.uniform4f(l.uGlowA,u("outerGlow"),u("innerGlow"),u("wash"),u("flare")),e.uniform4f(l.uSky,u("curtainStrength"),n.flow,n.curtainDepth,n.ribbons),e.uniform3fv(l.uLineC,b(u("line"))),e.uniform3fv(l.uShine,b(u("shine"))),e.uniform3fv(l.uTint,b(u("glow")));let h=u("restAlpha");e.uniform4fv(l.uRest,[...b(u("rest")).map(U=>U*h),h]),e.uniform3fv(l.uA0,b(u("curtainTop"))),e.uniform3fv(l.uA1,b(u("curtainMid"))),e.uniform3fv(l.uA2,b(u("curtainLow"))),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)},F=()=>{r.style.mixBlendMode=s?"plus-lighter":"normal"};F();let q=()=>{if(g=0,x)return k(x.t,x.level);if(K)return k(2,w?1:0);let o=p()-_;if(!y)return k(o,0);if(k(o,P(o)),v!=null&&p()-v>n.fadeOut+.05){y=!1,k(o,0);return}S&&!document.hidden&&(g=requestAnimationFrame(q))},f=()=>{g||(g=requestAnimationFrame(q))},B=typeof IntersectionObserver=="function"?new IntersectionObserver(o=>{S=o.some(c=>c.isIntersecting),S&&f()}):null;B?.observe(a);let N=typeof ResizeObserver=="function"?new ResizeObserver(()=>f()):null;N?.observe(a);let z=()=>!document.hidden&&f();return document.addEventListener("visibilitychange",z),f(),{canvas:r,set(o){Object.assign(n,o),f()},setOn(o){if(o!==w){if(w=o,o)_=p(),v=null,y=!0;else{let c=p()-_;E=y?P(c):0,v=p()}f()}},replay(){w=!0,_=p(),v=null,y=!0,f()},setDark(o){s=!!o,F(),f()},redraw:f,dispose(){cancelAnimationFrame(g),B?.disconnect(),N?.disconnect(),document.removeEventListener("visibilitychange",z),e.getExtension("WEBGL_lose_context")?.loseContext(),r.remove()},debug:{at(o,c){x={t:o,level:c??H(o,n)},cancelAnimationFrame(g),g=0,k(x.t,x.level)},thaw(){x=null,f()},state:()=>({isOn:w,running:y,dark:s,...A})}}}var ee=Object.keys(m),T=new Map(ee.map(a=>[a.toLowerCase(),a])),C=(a,t)=>{if(t==null)return;if(typeof m[a]=="number"){let r=Number(t);return Number.isFinite(r)?r:void 0}let n=String(t).trim(),s=n.startsWith("#")?n:`#${n}`;return/^#[0-9a-f]{6}$/i.test(s)?s.toLowerCase():void 0},te=new Set(["false","0","off","no"]);function oe(){let t=(getComputedStyle(document.documentElement).colorScheme||"").split(/\s+/);return t.includes("dark")&&!t.includes("light")?!0:t.includes("light")&&!t.includes("dark")?!1:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches}var I=class extends HTMLElement{static get observedAttributes(){return[...T.keys(),"on","appearance"]}constructor(){super(),this._values={},this._engine=null,this._root=this.attachShadow({mode:"open"}),this._root.innerHTML="<style>:host{display:block;position:relative}</style><slot></slot>"}get settings(){return{...m,...this._values}}get on(){return!te.has(String(this.getAttribute("on")??"true").toLowerCase())}set on(t){this.setAttribute("on",t?"true":"false")}get engine(){return this._engine}set(t){for(let[i,n]of Object.entries(t||{})){if(!(i in m))continue;let s=C(i,n);s!==void 0&&(this._values[i]=s)}this._engine?.set(this.settings)}replay(){this.on=!0,this._engine?.replay()}_dark(){let t=(this.getAttribute("appearance")||"auto").toLowerCase();return t==="dark"?!0:t==="light"?!1:oe()}connectedCallback(){for(let[i,n]of T){let s=C(n,this.getAttribute(i));s!==void 0&&(this._values[n]=s)}if(this._engine)return;this._engine=D(this,this.settings,{dark:()=>this._dark(),isOn:this.on,mount:this._root});let t=()=>this._engine?.setDark(this._dark());this._mq=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null,this._mq?.addEventListener?.("change",t),this._mo=new MutationObserver(t),this._mo.observe(document.documentElement,{attributes:!0,attributeFilter:["class","style","data-theme"]}),this._follow=t}disconnectedCallback(){this._mq?.removeEventListener?.("change",this._follow),this._mo?.disconnect(),this._engine?.dispose(),this._engine=null}attributeChangedCallback(t,i,n){if(!this._engine)return;if(t==="on")return this._engine.setOn(this.on);if(t==="appearance")return this._engine.setDark(this._dark());let s=T.get(t);if(!s)return;let r=C(s,n);r===void 0?delete this._values[s]:this._values[s]=r,this._engine.set(this.settings)}};function V(){customElements.get("aurora-border")||customElements.define("aurora-border",I)}globalThis.MFAuroraBorder={DEFAULTS:m,define:V,createAuroraBorder:D};V();})();

;Object.assign(MFAuroraBorder.DEFAULTS,{"cornerRadius":18,"curtainStrength":0.55,"line":"#0d0f12","shine":"#7fa600","curtainTop":"#d7f25c","curtainMid":"#e9f7a8","curtainLow":"#ffffff"});
