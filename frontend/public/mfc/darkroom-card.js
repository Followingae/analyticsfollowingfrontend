"use strict";(()=>{var oe=["ink","frost","paint","rain"];var ke=[{key:"transition",group:"Transition",label:"Transition",type:"select",options:oe,def:"ink"},{key:"appearance",group:"Card",label:"Appearance",type:"select",options:["auto","light","dark"],def:"auto"},{key:"width",group:"Card",label:"Width",type:"range",min:200,max:560,step:2,def:340},{key:"frame",group:"Card",label:"Frame",type:"range",min:0,max:24,step:1,def:10},{key:"radius",group:"Card",label:"Corner",type:"range",min:0,max:48,step:1,def:22},{key:"grain",group:"Card",label:"Film grain",type:"range",min:0,max:.3,step:.01,def:.06},{key:"halo",group:"Card",label:"Glow behind",type:"range",min:0,max:1,step:.01,def:.55},{key:"buttons",group:"Card",label:"Arrows",type:"toggle",def:!0},{key:"buttonSize",group:"Card",label:"Arrow size",type:"range",min:28,max:56,step:1,def:40,when:n=>n.buttons},{key:"clickCard",group:"Card",label:"Click the photo",type:"toggle",def:!0},{key:"frameColor",group:"Colours",label:"Frame",type:"color",def:"#ffffff"},{key:"buttonColor",group:"Colours",label:"Arrow key",type:"color",def:"#ffffff",when:n=>n.buttons},{key:"arrowColor",group:"Colours",label:"Arrow",type:"color",def:"#1a1915",when:n=>n.buttons},{key:"frameColorDark",group:"Dark mode",label:"Frame",type:"color",def:"#232326"},{key:"buttonColorDark",group:"Dark mode",label:"Arrow key",type:"color",def:"#2c2c30",when:n=>n.buttons},{key:"arrowColorDark",group:"Dark mode",label:"Arrow",type:"color",def:"#f2f1ee",when:n=>n.buttons},{key:"inkTime",group:"Ink",label:"Duration",type:"range",min:.3,max:2.5,step:.05,def:.8,mode:"ink"},{key:"inkWobble",group:"Ink",label:"Lobes",type:"range",min:0,max:.8,step:.01,def:.34,mode:"ink"},{key:"inkScale",group:"Ink",label:"Lobe size",type:"range",min:1,max:8,step:.1,def:2.6,mode:"ink"},{key:"inkRim",group:"Ink",label:"Wet rim",type:"range",min:0,max:1,step:.01,def:.42,mode:"ink"},{key:"inkRimWidth",group:"Ink",label:"Rim width",type:"range",min:.005,max:.12,step:.005,def:.035,mode:"ink"},{key:"inkSpatter",group:"Ink",label:"Droplets",type:"range",min:0,max:1,step:.01,def:.5,mode:"ink"},{key:"inkPush",group:"Ink",label:"Push",type:"range",min:0,max:.06,step:.002,def:.018,mode:"ink"},{key:"inkSoft",group:"Ink",label:"Edge softness",type:"range",min:0,max:.03,step:.001,def:.002,mode:"ink"},{key:"inkColor",group:"Ink",label:"Rim colour",type:"color",def:"#2a2618",mode:"ink"},{key:"frostTime",group:"Frost",label:"Duration",type:"range",min:.6,max:4,step:.05,def:1.6,mode:"frost"},{key:"frostBlur",group:"Frost",label:"Blur",type:"range",min:0,max:2,step:.01,def:1,mode:"frost"},{key:"frostWhite",group:"Frost",label:"Fog",type:"range",min:0,max:1,step:.01,def:.75,mode:"frost"},{key:"frostCrystals",group:"Frost",label:"Crystals",type:"range",min:0,max:1.5,step:.01,def:.8,mode:"frost"},{key:"frostSoft",group:"Frost",label:"Edge softness",type:"range",min:.02,max:.6,step:.01,def:.22,mode:"frost"},{key:"frostWet",group:"Frost",label:"Wet edge",type:"range",min:0,max:1,step:.01,def:.5,mode:"frost"},{key:"frostColor",group:"Frost",label:"Fog colour",type:"color",def:"#eef3f6",mode:"frost"},{key:"paintTime",group:"Paint",label:"Duration",type:"range",min:.8,max:5,step:.05,def:2.1,mode:"paint"},{key:"paintSpread",group:"Paint",label:"Spread",type:"range",min:0,max:3,step:.05,def:1,mode:"paint"},{key:"paintLength",group:"Paint",label:"Stroke length",type:"range",min:.4,max:2.2,step:.01,def:1.05,mode:"paint"},{key:"paintWidth",group:"Paint",label:"Stroke width",type:"range",min:.12,max:.8,step:.01,def:.34,mode:"paint"},{key:"paintBrush",group:"Paint",label:"Brush size",type:"range",min:.5,max:2,step:.01,def:1,mode:"paint"},{key:"paintImpasto",group:"Paint",label:"Thick paint",type:"range",min:0,max:1.5,step:.01,def:.7,mode:"paint"},{key:"paintBristles",group:"Paint",label:"Bristles",type:"range",min:0,max:1.5,step:.01,def:.6,mode:"paint"},{key:"paintWash",group:"Paint",label:"Wash first",type:"range",min:0,max:1,step:.01,def:.85,mode:"paint"},{key:"paintCanvas",group:"Paint",label:"Canvas",type:"color",def:"#efe8da",mode:"paint"},{key:"rainTime",group:"Rain",label:"Duration",type:"range",min:.8,max:4,step:.05,def:1.8,mode:"rain"},{key:"rainSize",group:"Rain",label:"Drop size",type:"range",min:.05,max:.25,step:.005,def:.11,mode:"rain"},{key:"rainSpread",group:"Rain",label:"Spread",type:"range",min:0,max:3,step:.05,def:1.1,mode:"rain"},{key:"rainRefract",group:"Rain",label:"Lens",type:"range",min:0,max:2.5,step:.01,def:.55,mode:"rain"},{key:"rainRim",group:"Rain",label:"Dark edge",type:"range",min:0,max:1.5,step:.01,def:.7,mode:"rain"},{key:"rainShine",group:"Rain",label:"Shine",type:"range",min:0,max:2,step:.01,def:.9,mode:"rain"},{key:"rainSlide",group:"Rain",label:"Slide",type:"range",min:0,max:1.5,step:.01,def:.35,mode:"rain"},{key:"rainMerge",group:"Rain",label:"Merge",type:"range",min:.02,max:1,step:.01,def:.4,mode:"rain"},{key:"rainShineColor",group:"Rain",label:"Shine colour",type:"color",def:"#ffffff",mode:"rain"},{key:"rainRimColor",group:"Rain",label:"Edge colour",type:"color",def:"#0d1418",mode:"rain"}],I={};for(let n of ke)I[n.key]=n.def;var be={frameColor:"#232326",buttonColor:"#2c2c30",arrowColor:"#f2f1ee"},Se=`#version 300 es
in vec2 aPos; out vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,U=`#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D uFrom, uTo;
uniform vec4 uFromXf, uToXf;
uniform float uP, uT, uAspect, uSeed, uMaxR, uGrain;
uniform vec2 uOrigin;
uniform float uK[8];
uniform vec3 uC[5];
vec3 fromAt(vec2 uv){ return texture(uFrom, clamp(uv, 0.0, 1.0) * uFromXf.xy + uFromXf.zw).rgb; }
vec3 toAt(vec2 uv){ return texture(uTo, clamp(uv, 0.0, 1.0) * uToXf.xy + uToXf.zw).rgb; }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 grad(vec2 i){ float a = hash(i) * 6.2831853; return vec2(cos(a), sin(a)); }
float gnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(grad(i), f), b = dot(grad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(grad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), d = dot(grad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.5;
}
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * gnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
vec3 grainOf(vec3 c){ float g = hash(gl_FragCoord.xy + uSeed * 17.0) - 0.5; return c + g * uGrain; }
vec2 aspectQ(vec2 uv){ return (uv - uOrigin) * vec2(uAspect, 1.0); }
`,Ce=U+`
void main(){ outColor = vec4(grainOf(toAt(vUv)), 1.0); }`,Pe=U+`
void main(){ outColor = vec4(grainOf(mix(fromAt(vUv), toAt(vUv), uP)), 1.0); }`,Le={ink:U+`
void main(){
  vec2 q = aspectQ(vUv);
  float d = length(q);
  vec2 dir = d > 1e-5 ? q / d : vec2(0.0);
  float wob = uK[0], sc = uK[1];
  float R = uP * uMaxR * (1.0 + wob * 0.95) + uP * 0.02;
  float r = max(R, 0.012);
  vec2 qq = q / r;
  vec2 s = qq * 0.85 + uSeed;
  vec2 w = vec2(fbm(s), fbm(s + vec2(5.2, 1.3)));
  float dn = length(qq + wob * 1.1 * w);
  float sd = (dn - 1.0) * r + wob * 0.022 * gnoise(q * sc * 7.0 + uSeed * 2.3) * smoothstep(0.0, 0.1, R);
  float spat = 0.0;
  if (uK[5] > 0.0) {
    float zone = smoothstep(0.0, 0.012, sd) * (1.0 - smoothstep(0.02, 0.02 + 0.22 * r, sd));
    float dots = gnoise(q * 38.0 + uSeed * 3.1);
    spat = smoothstep(0.66 - 0.2 * uK[5], 0.72 - 0.2 * uK[5], dots) * zone;
  }
  float aa = uK[6] + fwidth(sd) * 0.8;
  float m = max(max(1.0 - smoothstep(-aa, aa, sd), spat), smoothstep(0.93, 1.0, uP));
  float band = exp(-pow(max(-sd, 0.0) / max(uK[4], 1e-4), 1.6));
  vec2 push = dir * uK[7] * exp(-pow(sd / max(uK[4] * 2.5, 1e-4), 2.0)) * (1.0 - uP);
  vec3 a = fromAt(vUv - push * vec2(1.0 / uAspect, 1.0));
  vec3 b = toAt(vUv + push * 0.5 * vec2(1.0 / uAspect, 1.0));
  b = mix(b, b * uC[0] * 2.2, uK[3] * band * m * (1.0 - uP * uP));
  vec3 c = mix(a, b, m);
  outColor = vec4(grainOf(c), 1.0);
}`,frost:U+`
void main(){
  vec2 q = aspectQ(vUv);
  float d = length(q) / max(uMaxR, 1e-3);
  float n = fbm(q * 3.2 + uSeed) * 0.22;
  float soft = uK[4];
  float pin = clamp(uP / 0.58, 0.0, 1.0);
  float pout = clamp((uP - 0.42) / 0.58, 0.0, 1.0);
  float span = 1.45 + soft;
  float rIn = pin * span - soft * 0.5;
  float rOut = pout * span - soft * 0.5;
  float fogIn = 1.0 - smoothstep(rIn - soft * 0.5, rIn + soft * 0.5, max(d + n, 0.0));
  float clear = 1.0 - smoothstep(rOut - soft * 0.5, rOut + soft * 0.5, max(d + n * 1.3, 0.0));
  clear *= step(0.0001, pout);
  float F = fogIn * (1.0 - clear);
  float sw = smoothstep(0.9, 1.0, fogIn);
  float dens = 0.75 + 0.25 * fbm(q * 5.0 + uSeed * 0.7);
  vec2 bump = vec2(gnoise(q * 140.0 + uSeed), gnoise(q * 140.0 + uSeed + 9.0));
  float br = uK[0] * 0.03 * F;
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float ang = fi * 2.39996 + uSeed;
    float rr = sqrt((fi + 0.5) / 10.0) * br;
    vec2 o = (vec2(cos(ang), sin(ang)) * rr + bump * 0.006 * F) * vec2(1.0 / uAspect, 1.0);
    acc += mix(fromAt(vUv + o), toAt(vUv + o), sw);
  }
  vec3 img = acc / 10.0;
  vec3 c = mix(img, uC[0], uK[1] * F * dens * 0.8);
  float sparkle = smoothstep(0.55, 0.95, gnoise(q * 260.0 + uSeed * 4.0)) + 0.5 * smoothstep(0.6, 0.95, gnoise(q * 90.0 + uSeed * 2.0));
  c += uC[0] * sparkle * uK[2] * 0.22 * F * dens;
  float edge = clear * (1.0 - clear) * 4.0 * fogIn;
  float beads = smoothstep(0.35, 0.8, gnoise(q * 70.0 + uSeed * 5.0));
  c += vec3(0.16) * uK[5] * edge * beads;
  c -= vec3(0.04) * uK[5] * edge;
  outColor = vec4(grainOf(c), 1.0);
}`,paint:U+`
vec3 toL(vec2 uv, float lod){ return textureLod(uTo, clamp(uv, 0.0, 1.0) * uToXf.xy + uToXf.zw, lod).rgb; }
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 layer(vec3 col, vec2 P, float cell, float t0, float lod, float salt){
  vec2 b = floor(P / cell);
  vec2 inv = vec2(1.0 / uAspect, 1.0);
  vec2 O = uOrigin * vec2(uAspect, 1.0);
  float aa = fwidth(P.x) * 1.5;
  vec2 light = normalize(vec2(-0.6, 0.8));
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = b + vec2(float(i), float(j));
    float h1 = hash(id + salt), h2 = hash(id + salt + 1.3), h3 = hash(id + salt + 2.7), h4 = hash(id + salt + 4.1);
    vec2 cc = (id + 0.5 + (vec2(h1, h2) - 0.5) * 0.8) * cell;
    vec2 cuv = cc * inv;
    float dist = length(cc - O) / max(uMaxR, 1e-3);
    float ts = t0 + 0.38 * (dist * uK[0] + 0.12 * h3) / (uK[0] + 0.12);
    float u = clamp((uP - ts) / 0.1, 0.0, 1.0);
    if (u <= 0.0) continue;
    float ep = cell * 0.6;
    float L0 = lum(toL(cuv, lod));
    float Lx = lum(toL(cuv + vec2(ep, 0.0) * inv, lod));
    float Ly = lum(toL(cuv + vec2(0.0, ep) * inv, lod));
    vec2 gr = vec2(Lx - L0, Ly - L0);
    float ang = length(gr) > 0.015 ? atan(gr.y, gr.x) + 1.5708 : gnoise(cc * 3.0 + uSeed) * 3.14159;
    ang += (h4 - 0.5) * 0.5;
    vec2 ax = vec2(cos(ang), sin(ang));
    vec2 nx = vec2(-ax.y, ax.x);
    vec2 dp = P - cc;
    float al = dot(dp, ax), ac = dot(dp, nx);
    float len = cell * uK[1] * (0.75 + 0.5 * h1);
    float wid = cell * uK[2] * (0.75 + 0.5 * h2);
    float along = clamp(al / len, -1.0, 1.0);
    float we = wid * (0.55 + 0.45 * sqrt(max(1.0 - along * along, 0.0)));
    float head = mix(-len, len, u);
    float cov = (1.0 - smoothstep(we - aa, we + aa, abs(ac))) * (1.0 - smoothstep(len - aa, len + aa, abs(al))) * (1.0 - smoothstep(head - aa * 2.0, head + aa, al));
    if (cov <= 0.0) continue;
    vec3 sc = toL(cuv + dp * 0.35 * inv, lod * 0.6);
    float br = 0.5 + 0.5 * gnoise(vec2(ac / max(wid, 1e-4) * 7.0, al / max(len, 1e-4) * 0.8 + h1 * 13.0));
    sc *= 1.0 + uK[5] * 0.22 * (br - 0.5);
    float acn = ac / max(we, 1e-4);
    float facing = dot(nx, light);
    sc *= 1.0 - uK[4] * 0.16 * acn * facing;
    sc += vec3(0.07) * uK[4] * pow(max(1.0 - abs(acn - 0.4 * sign(facing)), 0.0), 6.0) * abs(facing);
    col = mix(col, sc, cov);
  }
  return col;
}
void main(){
  vec2 P = vUv * vec2(uAspect, 1.0);
  vec2 q = aspectQ(vUv);
  float d = length(q) / max(uMaxR, 1e-3);
  float wash = smoothstep(0.0, 0.18, uP * 1.3 - d * 0.45 + fbm(q * 4.0 + uSeed) * 0.08 - 0.07);
  vec3 col = mix(fromAt(vUv), mix(toL(vUv, 5.0), uC[0], 0.25), wash * uK[6]);
  float s = uK[3];
  col = layer(col, P, 0.15 * s, 0.0, 4.0, uSeed);
  col = layer(col, P, 0.075 * s, 0.2, 2.5, uSeed + 17.0);
  col = layer(col, P, 0.036 * s, 0.38, 1.0, uSeed + 41.0);
  col += uC[0] * (sin(P.x * 900.0) * sin(P.y * 900.0)) * 0.015 * smoothstep(0.1, 0.4, uP) * (1.0 - smoothstep(0.8, 1.0, uP));
  col = mix(col, toAt(vUv), smoothstep(0.84, 1.0, uP));
  outColor = vec4(grainOf(col), 1.0);
}`,rain:U+`
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float field(vec2 P){
  float cell = uK[0];
  vec2 b = floor(P / cell);
  vec2 O = uOrigin * vec2(uAspect, 1.0);
  float k = cell * uK[6] + 1e-4;
  float d = 1e3;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 id = b + vec2(float(i), float(j));
    float h1 = hash(id + uSeed), h2 = hash(id + uSeed + 1.9), h3 = hash(id + uSeed + 3.7), h4 = hash(id + uSeed + 5.3);
    vec2 cc = (id + 0.5 + (vec2(h1, h2) - 0.5) * 0.75) * cell;
    float dist = length(cc - O) / max(uMaxR, 1e-3);
    float ts = 0.55 * (dist * uK[1] + 0.2 * h3) / (uK[1] + 0.2);
    float u = clamp((uP - ts) / 0.35, 0.0, 1.0);
    if (u <= 0.0) continue;
    float grow = 1.0 - pow(1.0 - u, 3.0);
    float r = cell * mix(0.18 + 0.3 * h4, 1.08, smoothstep(0.35, 1.0, u)) * grow;
    cc.y -= cell * uK[5] * u * u * (0.3 + h4);
    d = smin(d, length(P - cc) - r, k);
  }
  return d;
}
void main(){
  vec2 P = vUv * vec2(uAspect, 1.0);
  float cell = uK[0];
  float d = field(P);
  float e = 0.0015;
  vec2 gr = vec2(field(P + vec2(e, 0.0)) - d, field(P + vec2(0.0, e)) - d) / e;
  float flatten = 1.0 - smoothstep(0.78, 1.0, uP);
  float depth = clamp(-d / (cell * 0.45), 0.0, 1.0);
  float z = sqrt(max(1.0 - (1.0 - depth) * (1.0 - depth), 0.0));
  vec2 n2 = gr / max(length(gr), 1e-4);
  vec2 off = -n2 * pow(1.0 - z, 1.6) * uK[2] * cell * 0.9 * flatten;
  vec3 water = toAt(vUv + off * vec2(1.0 / uAspect, 1.0));
  vec3 nrm = normalize(vec3(-n2 * (1.0 - z) * 1.6, z + 0.25));
  vec3 Ld = normalize(vec3(-0.5, 0.7, 0.6));
  float spec = pow(max(dot(reflect(-Ld, nrm), vec3(0.0, 0.0, 1.0)), 0.0), 30.0);
  float rimM = exp(-pow(d / (cell * 0.07), 2.0)) * step(d, 0.0);
  water = mix(water, water * (uC[1] * 2.5 + 0.2), uK[3] * 0.5 * rimM * flatten);
  water += uC[0] * spec * uK[4] * flatten;
  water += uC[0] * 0.25 * uK[4] * pow(max(dot(nrm.xy, vec2(0.5, -0.7)), 0.0), 3.0) * (1.0 - z) * flatten;
  float aa = fwidth(d) * 1.2 + 1e-4;
  float m = max(1.0 - smoothstep(-aa, aa, d), smoothstep(0.9, 1.0, uP));
  vec3 c = mix(fromAt(vUv), water, m);
  outColor = vec4(grainOf(c), 1.0);
}`},Fe={ink:["inkWobble","inkScale",null,"inkRim","inkRimWidth","inkSpatter","inkSoft","inkPush"],frost:["frostBlur","frostWhite","frostCrystals",null,"frostSoft","frostWet",null,null],paint:["paintSpread","paintLength","paintWidth","paintBrush","paintImpasto","paintBristles","paintWash",null],rain:["rainSize","rainSpread","rainRefract","rainRim","rainShine","rainSlide","rainMerge",null]},Me={ink:["inkColor"],frost:["frostColor"],paint:["paintCanvas"],rain:["rainShineColor","rainRimColor"]},Ue={ink:"inkTime",frost:"frostTime",paint:"paintTime",rain:"rainTime"},De={ink:n=>1-Math.pow(1-n,1.8),frost:n=>n*n*(3-2*n),paint:n=>n,rain:n=>n},Ie=Object.fromEntries(ke.map(n=>[n.key,n]));function ye(n){let f={};for(let c in n||{}){let r=Ie[c],i=n[c];if(!(!r||i==null)){if(r.type==="range"){let y=Number(i);Number.isFinite(y)&&(f[c]=Math.min(r.max,Math.max(r.min,y)))}else if(r.type==="toggle")f[c]=i===!0||i==="true"||i===""||i===1||i==="1";else if(r.type==="select")r.options.includes(String(i))&&(f[c]=String(i));else if(r.type==="color"){let y=String(i).startsWith("#")?String(i):"#"+i;/^#[0-9a-f]{6}$/i.test(y)&&(f[c]=y.toLowerCase())}}}return f}function Oe(n){let f=String(n||"#000").replace("#",""),c=parseInt(f.length===3?f.split("").map(r=>r+r).join(""):f.slice(0,6),16)||0;return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}var xe={prev:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6 8.5 12l6 6"/></svg>',next:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></svg>'},Ke=`
.mfdr{position:relative;display:grid;place-items:center;-webkit-tap-highlight-color:transparent;user-select:none}
.mfdr-halo{position:absolute;inset:-14%;pointer-events:none;filter:blur(56px) saturate(1.25);transform:translateZ(0)}
.mfdr-halo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .9s ease}
.mfdr-halo img.on{opacity:1}
.mfdr-card{position:relative;box-sizing:border-box;background:var(--mfdr-frame);box-shadow:0 1px 2px rgba(0,0,0,.05),0 18px 50px -22px rgba(0,0,0,.35)}
.mfdr-card canvas{position:absolute;display:block;cursor:pointer;touch-action:manipulation}
.mfdr-btn{all:unset;box-sizing:border-box;position:absolute;top:50%;display:grid;place-items:center;border-radius:999px;background:var(--mfdr-key);color:var(--mfdr-arrow);cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08),0 6px 16px -8px rgba(0,0,0,.35);transition:transform .26s cubic-bezier(.3,1.4,.5,1),opacity .2s;translate:0 -50%}
.mfdr-btn:hover{transform:scale(var(--mfdr-hover))}
.mfdr-btn:active{transform:scale(var(--mfdr-press))}
.mfdr-btn:focus-visible{outline:2px solid var(--mfdr-arrow);outline-offset:2px}
`;function ne(n,f,c){c=c||{};let r=Object.assign({},I,ye(f)),i=(c.photos||[]).filter(Boolean).map(String),y=()=>typeof globalThis<"u"&&globalThis.MF_DARKROOM_FILES||{},ie=t=>y()[t]||t,z=!1;if(!document.getElementById("mfdr-css")){let t=document.createElement("style");t.id="mfdr-css",t.textContent=Ke,document.head.appendChild(t)}let A=document.createElement("div");A.className="mfdr",A.tabIndex=0,A.setAttribute("role","group"),A.setAttribute("aria-roledescription","photo carousel");let D=document.createElement("div");D.className="mfdr-halo";let W=[document.createElement("img"),document.createElement("img")];W.forEach(t=>{t.alt="",t.decoding="async",D.appendChild(t)});let x=document.createElement("div");x.className="mfdr-card";let k=document.createElement("canvas"),v=document.createElement("button");v.className="mfdr-btn",v.type="button",v.setAttribute("aria-label","Previous photo"),v.innerHTML=xe.prev;let b=document.createElement("button");b.className="mfdr-btn",b.type="button",b.setAttribute("aria-label","Next photo"),b.innerHTML=xe.next,x.append(k,v,b),A.append(D,x),n.appendChild(A);let e=k.getContext("webgl2",{antialias:!1,alpha:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!!c.preserve});if(!e)return x.textContent="WebGL2 is not available",null;function G(t){let o=e.createProgram();for(let[a,l]of[[e.VERTEX_SHADER,Se],[e.FRAGMENT_SHADER,t]]){let u=e.createShader(a);e.shaderSource(u,l),e.compileShader(u),e.attachShader(o,u)}return e.bindAttribLocation(o,0,"aPos"),e.linkProgram(o),o}function Ee(t){if(!e.getProgramParameter(t,e.LINK_STATUS)){let u=e.getAttachedShaders(t).map(h=>e.getShaderInfoLog(h)).join(`
`)+e.getProgramInfoLog(t);throw new Error("darkroom shader: "+u)}let o={},a=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let l=0;l<a;l++){let u=e.getActiveUniform(t,l);o[u.name.replace(/\[0\]$/,"")]=e.getUniformLocation(t,u.name)}return{p:t,u:o}}let j={},se={still:G(Ce),fade:G(Pe)};for(let t of oe)se[t]=G(Le[t]);function le(t){return j[t]||(j[t]=Ee(se[t])),j[t]}let ce=e.createVertexArray();e.bindVertexArray(ce);let Te=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,Te),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let S=[];function fe(){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([200,200,200,255])),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),{t,w:1,h:1}}let O=0;function H(t){if(S[t])return S[t];let o=fe();S[t]=o;let a=new Image;return a.decoding="async",a.crossOrigin="anonymous",a.onload=()=>{e.bindTexture(e.TEXTURE_2D,o.t),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),o.w=a.naturalWidth,o.h=a.naturalHeight,o.ok=!0,O++,m||w(),c.onReady&&O===i.length&&c.onReady()},a.src=ie(i[t]),o}i.forEach((t,o)=>H(o));let we=[0,1].map(()=>{let t=e.createTexture(),o=e.createFramebuffer();return{t,fb:o,w:0,h:0,snap:!0}}),ue=0,d=c.start||0,Xe=null,m=null,_=null,C=0,E=1,T=1,Y=1,V=0;function de(t){if(t.snap)return[1,1,0,0];let o=E/T,a=t.w/t.h;if(a>o){let u=o/a;return[u,1,(1-u)/2,0]}let l=a/o;return[1,l,0,(1-l)/2]}function K(){let t=c.fluid===!1?0:n.clientWidth,o=r.frame,a=t>0?Math.max(120,Math.min(r.width,t)):r.width,l=a,u=Math.round((a-o*2)*4/3+o*2);x.style.width=l+"px",x.style.height=u+"px",x.style.borderRadius=r.radius+"px";let h=Math.max(0,r.radius-o);Object.assign(k.style,{left:o+"px",top:o+"px",width:l-o*2+"px",height:u-o*2+"px",borderRadius:h+"px"});let p=r.buttonSize;for(let[s,F]of[[v,"left"],[b,"right"]])s.style.display=r.buttons?"grid":"none",s.style.width=s.style.height=p+"px",s.style.left=s.style.right="",s.style[F]=o+Math.round(p*.4)+"px",s.style.setProperty("--mfdr-hover",String(1+Math.min(.06,3/p))),s.style.setProperty("--mfdr-press",String(1+Math.min(.14,7/p))),s.querySelector("svg").setAttribute("width",Math.round(p*.45)),s.querySelector("svg").setAttribute("height",Math.round(p*.45));D.style.opacity=String(r.halo),D.style.display=r.halo>0?"":"none",Re(),Y=Math.min(2,window.devicePixelRatio||1),E=Math.max(1,Math.round((l-o*2)*Y)),T=Math.max(1,Math.round((u-o*2)*Y)),(k.width!==E||k.height!==T)&&(k.width=E,k.height=T)}function B(t){return z&&t in be?r[t+"Dark"]!=null?r[t+"Dark"]:be[t]:r[t]}function Re(){x.style.setProperty("--mfdr-frame",B("frameColor")),x.style.setProperty("--mfdr-key",B("buttonColor")),x.style.setProperty("--mfdr-arrow",B("arrowColor"))}function Q(t){if(!i.length)return;let o=W[V^1],a=W[V];o.src=ie(i[t]),o.classList.add("on"),a.classList.remove("on"),V^=1}function $(t,o,a,l,u,h,p){let s=t.u;e.useProgram(t.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,l.t),e.uniform1i(s.uFrom,0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,u.t),e.uniform1i(s.uTo,1),s.uFromXf&&e.uniform4fv(s.uFromXf,de(l)),e.uniform4fv(s.uToXf,de(u));let F=E/T;if(s.uP&&e.uniform1f(s.uP,a),s.uT&&e.uniform1f(s.uT,o),s.uAspect&&e.uniform1f(s.uAspect,F),s.uSeed&&e.uniform1f(s.uSeed,p),s.uGrain&&e.uniform1f(s.uGrain,r.grain),s.uOrigin&&e.uniform2f(s.uOrigin,h[0],h[1]),s.uMaxR){let M=0;for(let[q,g]of[[0,0],[1,0],[0,1],[1,1]])M=Math.max(M,Math.hypot((q-h[0])*F,g-h[1]));e.uniform1f(s.uMaxR,M)}}function me(t){let o=S[d]||fe(),a=le("still");$(a,0,1,o,o,[.5,.5],d+1),Z(t)}function pe(t,o,a){let l=t.mode,u=le(l);if(l==="fade"){let g=Math.min(1,o/.45);return $(u,o,g*g*(3-2*g),t.from,t.to,t.origin,t.seed),Z(a),g}let h=Math.max(.05,r[Ue[l]]),p=Math.min(1,o/h),s=De[l](p);$(u,o,s,t.from,t.to,t.origin,t.seed);let F=Fe[l].map(g=>g?+r[g]:0);e.uniform1fv(u.u.uK,new Float32Array(F));let M=[],q=Me[l];for(let g=0;g<5;g++)M.push(...Oe(B(q[g]||q[0])));return e.uniform3fv(u.u.uC,new Float32Array(M)),Z(a),p}function Z(t){e.bindFramebuffer(e.FRAMEBUFFER,t?t.fb:null),e.viewport(0,0,E,T),e.bindVertexArray(ce),e.drawArrays(e.TRIANGLES,0,3)}function J(){return _!==null?_:performance.now()/1e3}function w(){if(m){let t=J()-m.start;pe(m,t)>=1&&(m=null,me())}else me()}function ee(){C=0,m&&(w(),m&&_===null&&(C=requestAnimationFrame(ee)))}function Ae(){let t=we[ue];ue^=1,(t.w!==E||t.h!==T)&&(e.bindTexture(e.TEXTURE_2D,t.t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,E,T,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,t.fb),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t.t,0),t.w=E,t.h=T);let o=r.grain;return r.grain=0,pe(m,J()-m.start,t),r.grain=o,e.bindFramebuffer(e.FRAMEBUFFER,null),t}function R(t,o,a){if(!i.length)return;let l=i.length;if(t=(t%l+l)%l,t===d&&!m)return;let u=m?Ae():S[d],h=H(t);d=t;let p=oe.includes(a)?a:r.transition;m={mode:_e.matches?"fade":p,from:u,to:h,origin:o||[.5,.5],start:J(),seed:1+(t*7919+(c.seed||0)*104729)%997*.173},Q(t),c.onChange&&c.onChange(d),!C&&_===null&&(C=requestAnimationFrame(ee)),_!==null&&w()}function P(t){let o=k.getBoundingClientRect(),a=t.getBoundingClientRect();return!a.width||!o.width?[t===v?.15:.85,.5]:[((a.left+a.right)/2-o.left)/o.width,1-((a.top+a.bottom)/2-o.top)/o.height]}v.addEventListener("click",t=>{t.stopPropagation(),R(d-1,P(v))}),b.addEventListener("click",t=>{t.stopPropagation(),R(d+1,P(b))}),k.addEventListener("click",t=>{if(!r.clickCard)return;let o=k.getBoundingClientRect(),a=(t.clientX-o.left)/o.width,l=1-(t.clientY-o.top)/o.height;R(d+(a<.35?-1:1),[a,l])});function ge(t){t.target&&/input|select|textarea/i.test(t.target.tagName)||(t.key==="ArrowRight"&&(R(d+1,P(b)),t.preventDefault()),t.key==="ArrowLeft"&&(R(d-1,P(v)),t.preventDefault()))}let he=c.keys==="window"?window:A;he.addEventListener("keydown",ge);let _e=window.matchMedia("(prefers-reduced-motion: reduce)"),X=typeof ResizeObserver<"u"&&c.fluid!==!1?new ResizeObserver(()=>{K(),m||w()}):null;X&&X.observe(n);let te=window.matchMedia("(prefers-color-scheme: dark)");function L(){let t=getComputedStyle(document.documentElement).colorScheme,o=r.appearance||"auto";z=o==="dark"?!0:o==="light"?!1:t==="dark"?!0:t==="light"?!1:te.matches,K(),m||w()}te.addEventListener("change",L);let ve=new MutationObserver(L);return ve.observe(document.documentElement,{attributes:!0,attributeFilter:["style","class","data-theme"]}),K(),L(),i.length&&Q(d),w(),{get dark(){return z},get index(){return d},values:()=>Object.assign({},r),set(t){Object.assign(r,ye(t)),K(),L()},get images(){return i.slice()},setImages(t){let o=(t||[]).filter(Boolean).map(String);if(o.join(`
`)!==i.join(`
`)){for(let a of S)a&&e.deleteTexture(a.t);S.length=0,O=0,i=o,m=null,d=0,i.forEach((a,l)=>H(l)),i.length&&Q(0),w()}},go:R,next:()=>R(d+1,P(b)),prev:()=>R(d-1,P(v)),play(t,o){R(d+1,o||P(b),t)},setDark(t){r.appearance=t,L()},debug:{freeze(t){_=t??null,_===null&&m&&!C?C=requestAnimationFrame(ee):w()},at(t){_=t,w()},state:()=>({index:d,mode:m?m.mode:null,loaded:O})},destroy(){cancelAnimationFrame(C),he.removeEventListener("keydown",ge),X&&X.disconnect(),te.removeEventListener("change",L),ve.disconnect();let t=e.getExtension("WEBGL_lose_context");t&&t.loseContext(),A.remove()}}}var Be=Object.keys(I),ae=Object.fromEntries(Be.map(n=>[n.toLowerCase(),n])),N=n=>Array.isArray(n)?n.map(String).filter(Boolean):String(n??"").split(",").map(f=>f.trim()).filter(Boolean),re=class extends HTMLElement{static get observedAttributes(){return[...Object.keys(ae),"images"]}constructor(){super(),this._g=null,this._pending={},this._images=null}connectedCallback(){if(this._g||this._booting)return;this._booting=!0,this.style.display||(this.style.display="block");let f=()=>{if(this._booting=!1,!this.isConnected||this._g)return;let c={};for(let i of this.getAttributeNames()){let y=ae[i];y&&(c[y]=this.getAttribute(i))}Object.assign(c,this._pending),this._pending={};let r=this._images??N(this.getAttribute("images"));this._g=ne(this,c,{photos:r.length?r:globalThis.MF_DARKROOM_SAMPLES||[],onChange:i=>this.dispatchEvent(new CustomEvent("change",{detail:{index:i}}))}),this.dispatchEvent(new CustomEvent("ready"))};document.readyState==="complete"?setTimeout(f,0):window.addEventListener("load",()=>setTimeout(f,0),{once:!0})}disconnectedCallback(){this._g&&(this._g.destroy(),this._g=null)}attributeChangedCallback(f,c,r){if(f==="images"){this.images=N(r);return}let i=ae[f];i&&this.set({[i]:r})}set(f){this._g?this._g.set(f):Object.assign(this._pending,f)}get images(){return this._g?this._g.images:this._images??N(this.getAttribute("images"))}set images(f){this._images=N(f),this._g&&this._g.setImages(this._images)}get index(){return this._g?this._g.index:0}next(){this._g&&this._g.next()}prev(){this._g&&this._g.prev()}go(f){this._g&&this._g.go(f,[.5,.5])}};typeof customElements<"u"&&!customElements.get("darkroom-card")&&customElements.define("darkroom-card",re);globalThis.MFDarkroom={DEFAULTS:I,createDarkroom:ne};if(typeof document<"u"&&document.currentScript&&!globalThis.MF_DARKROOM_NO_AUTO){let n=()=>{document.querySelector("darkroom-card")||document.body.appendChild(document.createElement("darkroom-card"))};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",n,{once:!0}):n()}})();

;Object.assign(MFDarkroom.DEFAULTS,{"appearance":"light","radius":26,"halo":0.8,"inkColor":"#7b2cbf"});;globalThis.MF_DARKROOM_SAMPLES=globalThis.MF_DARKROOM_SAMPLES||["photos/photo-1.jpg","photos/photo-2.jpg","photos/photo-3.jpg","photos/photo-4.jpg","photos/photo-5.jpg","photos/photo-6.jpg"];
