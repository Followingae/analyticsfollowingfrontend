// MetalForge "Ridge" stat card (effects/ridge-violet), ported from the generated React/WebGPU view to a plain web component.
// Shader is MetalForge's, trimmed to the violet ridge shape with filter "none"; the card fills the element.
// <ridge-card front="#hex" mid="#hex" base="#hex"> ...overlay content... </ridge-card>
(()=>{
const WGSL = `
struct U { size: vec2<f32>, time: f32, pad0: f32, c1: vec4<f32>, c2: vec4<f32>, c3: vec4<f32>, bg: vec4<f32>, };
@group(0) @binding(0) var<uniform> u: U;
const GREFX: f32 = 150.0; const GREFY: f32 = 192.0; const GK: f32 = 2.104;
const GPAR1: f32 = 10.0; const GPAR2: f32 = 16.0; const GPAR3: f32 = 22.0;
const GGAIN: f32 = 0.26; const GSEED: f32 = 17.0; const GAW2: f32 = 0.62; const GAW3: f32 = 0.38; const GAMP_SWELL: f32 = 22.0;
const GQN1: f32 = 0.9; const GQN2: f32 = 1.8; const GQW0: f32 = 0.36633; const GQW1: f32 = 0.24434; const GQW2: f32 = 0.07249;
fn gCoverage(d: f32, sigma: f32) -> f32 { let s = max(sigma, 0.0001); return 1.0 - smoothstep(-GK * s, GK * s, d); }
fn gOver(dst: vec3<f32>, src: vec3<f32>, a: f32) -> vec3<f32> { return mix(dst, src, clamp(a, 0.0, 1.0)); }
fn gAnimWeight(i: i32) -> f32 { var w = 1.0; if (i == 1) { w = GAW2; } else if (i == 2) { w = GAW3; } return w; }
fn gAnimOffset(i: i32, tt: f32) -> vec2<f32> {
  let w = gAnimWeight(i); let rate = 1.0 - 0.22 * f32(i); let ph = f32(i) * 0.9;
  return vec2<f32>(0.45 * GAMP_SWELL * w * sin(tt * 0.38 * rate + ph + 1.7), GAMP_SWELL * w * sin(tt * 0.75 * rate + ph));
}
fn gLightDir(tt: f32) -> vec2<f32> { return vec2<f32>(0.0, 1.0) + vec2<f32>(sin(tt * 0.31), sin(tt * 0.23)) * 0.175; }
fn gHash(l: vec2<f32>, ch: f32) -> f32 { let v = vec3<f32>(l, ch + GSEED); return fract(sin(dot(v, vec3<f32>(127.1, 311.7, 74.7))) * 43758.5453123); }
fn gValueNoise(p: vec2<f32>, ch: f32) -> f32 {
  let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i, ch), gHash(i + vec2<f32>(1.0, 0.0), ch), w.x), mix(gHash(i + vec2<f32>(0.0, 1.0), ch), gHash(i + vec2<f32>(1.0, 1.0), ch), w.x), w.y) * 2.0 - 1.0;
}
fn gFractal(p: vec2<f32>, ch: f32) -> f32 { var s = 0.0; var a = 1.0; var fr = 1.0;
  for (var i = 0; i < 3; i = i + 1) { s = s + gValueNoise(p * fr, ch + f32(i) * 37.0) * a; fr = fr * 2.0; a = a * 0.5; }
  return clamp(0.5 + GGAIN * s, 0.0, 1.0); }
fn gOverlay(b: f32, l: f32) -> f32 { if (b < 0.5) { return 2.0 * b * l; } return 1.0 - 2.0 * (1.0 - b) * (1.0 - l); }
fn seg(x: f32, p0: vec2<f32>, p1: vec2<f32>, p2: vec2<f32>, p3: vec2<f32>) -> f32 {
  let xa = p3.x - 3.0 * p2.x + 3.0 * p1.x - p0.x; let xb = 3.0 * p2.x - 6.0 * p1.x + 3.0 * p0.x; let xc = 3.0 * p1.x - 3.0 * p0.x;
  var t = clamp((x - p0.x) / max(p3.x - p0.x, 0.0001), 0.0, 1.0);
  for (var i = 0; i < 4; i = i + 1) { let f = ((xa * t + xb) * t + xc) * t + p0.x - x; let df = (3.0 * xa * t + 2.0 * xb) * t + xc; t = clamp(t - f / max(df, 0.0001), 0.0, 1.0); }
  let ya = p3.y - 3.0 * p2.y + 3.0 * p1.y - p0.y; let yb = 3.0 * p2.y - 6.0 * p1.y + 3.0 * p0.y; let yc = 3.0 * p1.y - 3.0 * p0.y;
  return ((ya * t + yb) * t + yc) * t + p0.y;
}
fn r1(x: f32) -> f32 { let c = clamp(x, -70.0, 370.0);
  if (c < 96.0) { return seg(c, vec2<f32>(-70.0, 330.0), vec2<f32>(-10.0, 240.0), vec2<f32>(60.0, 150.0), vec2<f32>(96.0, 150.0)); }
  if (c < 190.0) { return seg(c, vec2<f32>(96.0, 150.0), vec2<f32>(132.0, 150.0), vec2<f32>(152.0, 262.0), vec2<f32>(190.0, 262.0)); }
  if (c < 282.0) { return seg(c, vec2<f32>(190.0, 262.0), vec2<f32>(226.0, 262.0), vec2<f32>(250.0, 196.0), vec2<f32>(282.0, 196.0)); }
  return seg(c, vec2<f32>(282.0, 196.0), vec2<f32>(316.0, 196.0), vec2<f32>(344.0, 270.0), vec2<f32>(370.0, 330.0)); }
fn r2(x: f32) -> f32 { let c = clamp(x, -70.0, 370.0);
  if (c < 98.0) { return seg(c, vec2<f32>(-70.0, 356.0), vec2<f32>(0.0, 286.0), vec2<f32>(62.0, 212.0), vec2<f32>(98.0, 212.0)); }
  if (c < 192.0) { return seg(c, vec2<f32>(98.0, 212.0), vec2<f32>(134.0, 212.0), vec2<f32>(154.0, 300.0), vec2<f32>(192.0, 300.0)); }
  if (c < 284.0) { return seg(c, vec2<f32>(192.0, 300.0), vec2<f32>(228.0, 300.0), vec2<f32>(252.0, 254.0), vec2<f32>(284.0, 254.0)); }
  return seg(c, vec2<f32>(284.0, 254.0), vec2<f32>(318.0, 254.0), vec2<f32>(346.0, 300.0), vec2<f32>(370.0, 356.0)); }
fn r3(x: f32) -> f32 { let c = clamp(x, -70.0, 370.0);
  if (c < 100.0) { return seg(c, vec2<f32>(-70.0, 386.0), vec2<f32>(10.0, 340.0), vec2<f32>(66.0, 296.0), vec2<f32>(100.0, 296.0)); }
  if (c < 194.0) { return seg(c, vec2<f32>(100.0, 296.0), vec2<f32>(136.0, 296.0), vec2<f32>(156.0, 344.0), vec2<f32>(194.0, 344.0)); }
  if (c < 288.0) { return seg(c, vec2<f32>(194.0, 344.0), vec2<f32>(230.0, 344.0), vec2<f32>(256.0, 312.0), vec2<f32>(288.0, 312.0)); }
  return seg(c, vec2<f32>(288.0, 312.0), vec2<f32>(320.0, 312.0), vec2<f32>(348.0, 346.0), vec2<f32>(370.0, 386.0)); }
fn ridgeY(l: i32, x: f32) -> f32 { if (l == 0) { return r1(x); } if (l == 1) { return r2(x); } return r3(x); }
fn at(l: i32, x: f32, py: f32, sigma: f32, sy: f32, tt: f32) -> f32 { let o = gAnimOffset(l, tt); return gCoverage((ridgeY(l, x + o.x) + o.y - py) * sy, sigma); }
fn cov(p: vec2<f32>, l: i32, sigma: f32, sx: f32, sy: f32, tt: f32) -> f32 {
  let n1 = GQN1 * sigma / max(sx, 0.0001); let n2 = GQN2 * sigma / max(sx, 0.0001);
  return GQW0 * at(l, p.x, p.y, sigma, sy, tt) + GQW1 * (at(l, p.x + n1, p.y, sigma, sy, tt) + at(l, p.x - n1, p.y, sigma, sy, tt)) + GQW2 * (at(l, p.x + n2, p.y, sigma, sy, tt) + at(l, p.x - n2, p.y, sigma, sy, tt));
}
struct VOut { @builtin(position) pos: vec4<f32>, @location(0) uv: vec2<f32>, };
@vertex fn vs_main(@builtin(vertex_index) i: u32) -> VOut {
  var p = array<vec2<f32>, 3>(vec2<f32>(-1.0, -1.0), vec2<f32>(3.0, -1.0), vec2<f32>(-1.0, 3.0));
  var o: VOut; o.pos = vec4<f32>(p[i], 0.0, 1.0); let uv = (p[i] + vec2<f32>(1.0)) * 0.5; o.uv = vec2<f32>(uv.x, 1.0 - uv.y); return o;
}
@fragment fn fs_main(in: VOut) -> @location(0) vec4<f32> {
  let res = u.size; let tt = u.time; let halfExt = 0.5 * res;
  let sx = max(halfExt.x / GREFX, 0.0001); let sy = max(halfExt.y / GREFY, 0.0001); let gs = max(min(sx, sy), 0.0001);
  let ldir = gLightDir(tt); let inten = 1.0 + 0.0875 * sin(tt * 0.8);
  let dp = in.uv * vec2<f32>(2.0 * GREFX, 2.0 * GREFY);
  var col = u.bg.rgb;
  col = gOver(col, u.c1.rgb, cov(dp - (ldir - vec2<f32>(0.0, 1.0)) * GPAR1, 0, 40.0 * gs, sx, sy, tt) * inten);
  col = gOver(col, u.c2.rgb, cov(dp - (ldir - vec2<f32>(0.0, 1.0)) * GPAR2, 1, 26.0 * gs, sx, sy, tt) * inten);
  col = gOver(col, u.c3.rgb, cov(dp - (ldir - vec2<f32>(0.0, 1.0)) * GPAR3, 2, 20.0 * gs, sx, sy, tt) * inten);
  let q = in.uv * res - halfExt; let np = q / gs * 0.85; let gp = fract(sin(floor(tt * 5.6) * 12.9898) * 43758.5453) * 97.0;
  let mixed = vec3<f32>(gOverlay(col.r, gFractal(np, gp)), gOverlay(col.g, gFractal(np, 101.0 + gp)), gOverlay(col.b, gFractal(np, 211.0 + gp)));
  col = mix(col, mixed, clamp(0.2 * gFractal(np, 307.0 + gp), 0.0, 1.0));
  return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
}`;
const hex=h=>{h=(h||'#000').replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).concat(1)};
class RidgeCard extends HTMLElement{
  connectedCallback(){ if(this._c)return;
    const sh=this.attachShadow({mode:'open'});
    sh.innerHTML=`<style>:host{position:relative;display:block;border-radius:var(--r,28px);overflow:hidden;background:radial-gradient(120% 140% at 20% 110%,${this.getAttribute('front')||'#c4b5fd'} 0%,${this.getAttribute('mid')||'#7c3aed'} 45%,${this.getAttribute('base')||'#2e1065'} 100%)}canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.c{position:relative;height:100%}</style><canvas></canvas><div class="c"><slot></slot></div>`;
    this._c=sh.querySelector('canvas'); this._start().catch(()=>{});
  }
  disconnectedCallback(){this._dead=true;cancelAnimationFrame(this._f);}
  async _start(){const gpu=navigator.gpu;if(!gpu)return;const ad=await gpu.requestAdapter();if(!ad)return;const dev=await ad.requestDevice();
    const ctx=this._c.getContext('webgpu');const fmt=gpu.getPreferredCanvasFormat();ctx.configure({device:dev,format:fmt,alphaMode:'premultiplied'});
    const m=dev.createShaderModule({code:WGSL});
    const pl=await dev.createRenderPipelineAsync({layout:'auto',vertex:{module:m,entryPoint:'vs_main'},fragment:{module:m,entryPoint:'fs_main',targets:[{format:fmt}]},primitive:{topology:'triangle-list'}});
    const un=new Float32Array(4+16);un.set(hex(this.getAttribute('front')||'#9c74ff'),4);un.set(hex(this.getAttribute('mid')||'#3a16a8'),8);un.set(hex(this.getAttribute('base')||'#050208'),12);un.set(hex(this.getAttribute('sheet')||'#ffffff'),16);
    const buf=dev.createBuffer({size:un.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    const bg=dev.createBindGroup({layout:pl.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:buf}}]});
    const t0=performance.now();const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw=()=>{if(this._dead)return;const r=this._c.getBoundingClientRect(),s=Math.min(devicePixelRatio||1,2);
      const w=Math.max(1,Math.round(r.width*s)),h=Math.max(1,Math.round(r.height*s));if(this._c.width!==w||this._c.height!==h){this._c.width=w;this._c.height=h;}
      un[0]=w;un[1]=h;un[2]=still?2:(performance.now()-t0)/1000;dev.queue.writeBuffer(buf,0,un);
      const enc=dev.createCommandEncoder();const pass=enc.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:{r:0,g:0,b:0,a:1}}]});
      pass.setPipeline(pl);pass.setBindGroup(0,bg);pass.draw(3);pass.end();dev.queue.submit([enc.finish()]);this._f=requestAnimationFrame(draw);};
    draw();}
}
customElements.define('ridge-card',RidgeCard);
})();
