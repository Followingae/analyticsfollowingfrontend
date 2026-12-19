import * as THREE from "three";
import { CARD_H, TEX_W, TEX_H } from "./face.js";
export const CORD_R = 0.0165, RING_R = 0.044, RING_T = 0.0115;
export const EYE_Y = 0.72, ANCHOR_Y = 3.3, LOOP_DROP = 0.085;
export const REST_SAG = 0.064;
export const GATHER_FLY = 0.24, GATHER_PARTS = 0.3, GATHER_CARD = 0.28;
const GATHER_PARS = `
uniform float uGather, uGTop, uGBot, uLandGlow;
varying vec3 vGW;
float gHash3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
`;
export function gatherAt(y, top, bottom, jitter) {
    return GATHER_PARTS * Math.max(0, Math.min(1, (top - y) / Math.max(1e-3, top - bottom))) + 0.04 * jitter;
}
export function gatherable(m, U) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r);
        Object.assign(sh.uniforms, { uGather: U.uGather, uGTop: U.uGTop, uGBot: U.uGBot, uLandGlow: U.uLandGlow });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vGW;")
            .replace("#include <project_vertex>", "#include <project_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\n" + GATHER_PARS)
            .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float gAt = ${GATHER_PARTS.toFixed(3)} * clamp((uGTop - vGW.y) / max(1e-3, uGTop - uGBot), 0.0, 1.0) + 0.04 * gHash3(floor(vGW * 90.0));
        if (gAt > uGather) discard;
        float gGlow = 1.0 - smoothstep(0.0, 0.07, uGather - gAt);`)
            .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * gGlow * uLandGlow;");
    };
    const key = m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? "plain" : m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + "|gather";
    return m;
}
const HASH = "float sHash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }\nfloat gHash3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }";
export function cardDepthMaterial(U, map) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uGather: U.uGather, uRevealOn: U.uRevealOn, uAppear: U.uAppear, uThreads: U.uThreads });
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `#include <common>\nuniform float uGather, uRevealOn, uAppear;\nuniform vec2 uThreads;\n${HASH}`)
            .replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
        #ifdef USE_MAP
        if (uRevealOn > 0.5) {
          vec2 sCell = floor(vMapUv * uThreads);
          if (uGather < 1.0 && ${GATHER_CARD.toFixed(3)} + ${(1 - GATHER_CARD).toFixed(3)} * (sHash(sCell.x * 13.1 + sCell.y * 71.7) * 0.75 + (1.0 - vMapUv.y) * 0.25) > uGather) discard;
          if (sHash(sCell.x * 3.7 + sCell.y * 11.3 + 0.5) > uAppear) discard;
        }
        #endif`);
    };
    m.customProgramCacheKey = () => "selvedge-card-depth";
    return m;
}
export function partsDepthMaterial(U) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uGather: U.uGather, uGTop: U.uGTop, uGBot: U.uGBot });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vGW;")
            .replace("#include <project_vertex>", "#include <project_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `#include <common>\nuniform float uGather, uGTop, uGBot;\nvarying vec3 vGW;\n${HASH}`)
            .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        if (${GATHER_PARTS.toFixed(3)} * clamp((uGTop - vGW.y) / max(1e-3, uGTop - uGBot), 0.0, 1.0) + 0.04 * gHash3(floor(vGW * 90.0)) > uGather) discard;`);
    };
    m.customProgramCacheKey = () => "selvedge-parts-depth";
    return m;
}
export function sewDepthMaterial(U) {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uEdgeSew: U.uEdgeSew });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nattribute float aSew;\nvarying float vSew;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvSew = aSew;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float uEdgeSew;\nvarying float vSew;")
            .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vSew > uEdgeSew) discard;");
    };
    m.customProgramCacheKey = () => "selvedge-sew-depth";
    return m;
}
export function seeded(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export const fract = (x) => x - Math.floor(x);
export const cellHash = (n) => fract(Math.sin(n * 91.3458) * 47453.5453);
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOut = (t) => { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const spring = (t) => { t = Math.max(0, t); return 1 - Math.exp(-7 * t) * Math.cos(11 * t); };
const CLOTH_PARS = `
#define GATHER_CARD ${GATHER_CARD.toFixed(3)}
uniform sampler2D uBack;
uniform sampler2D uRelief;
uniform vec2 uThreads;
uniform float uWeaveDepth, uWarpMix, uAniso;
uniform vec3 uWarpCol, uClothCol;
uniform float uLandGlow;
uniform float uTension, uFoldAmp;

uniform float uSurf, uFaceSide, uRelBack;
uniform sampler2D uReliefB;
uniform float uRevealOn, uAppear, uCrease, uCreaseN, uGather;
uniform vec4 uCreaseL[14];
uniform vec2 uPullA, uPullB;
float gWarpTop = 0.0;

float sFold(vec2 q, out float env) {
  vec2 d = uPullB - uPullA;
  float L2 = max(dot(d, d), 1e-4);
  float t = clamp(dot(q - uPullA, d) / L2, 0.0, 1.0);
  vec2 dn = d * inversesqrt(L2);
  float o = (q.x - uPullA.x) * dn.y - (q.y - uPullA.y) * dn.x;
  float w = mix(0.035, 0.19, pow(sin(3.14159 * t), 0.7));
  float u = o / w;
  env = exp(-u * u * 0.9) * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.93, 1.0, t));
  return sin(u * 7.5) * env;
}
float gAA = 0.0;
float sHash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float sVNoise(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(sHash(i), sHash(i + 1.0), f); }

float sWeave(vec2 p, float flip, out vec2 g, out float warpTop) {
  vec2 c = floor(p), f = fract(p);
  float t = abs(mod(c.x + c.y, 2.0) - flip);
  warpTop = t;
  float sx = sin(PI * f.x), sy = sin(PI * f.y), cx = cos(PI * f.x), cy = cos(PI * f.y);
  float h;
  if (t > 0.5) { h = sx * (0.72 + 0.28 * sy); g = vec2(PI * cx * (0.72 + 0.28 * sy), sx * 0.28 * PI * cy); }
  else         { h = sy * (0.72 + 0.28 * sx); g = vec2(sy * 0.28 * PI * cx, PI * cy * (0.72 + 0.28 * sx)); }
  return h;
}
`;
const CLOTH_MAP = `
#include <map_fragment>
vec2 sUv = vMapUv;
float sBack = uFaceSide;
if (sBack > 0.5) diffuseColor = vec4(diffuse, opacity) * texture2D(uBack, vec2(1.0 - sUv.x, sUv.y));

float sRB = sBack > 0.5 && uRelBack > 0.5 ? 1.0 : 0.0;
vec2 sRuv = sRB > 0.5 ? vec2(1.0 - sUv.x, sUv.y) : sUv;
vec4 sRel = sRB > 0.5 ? texture2D(uReliefB, sRuv) : texture2D(uRelief, sUv);
float sBand = uSurf < 0.5 ? step(0.5, sRel.b) : 0.0;
float sTop = 1.0 - sUv.y;
vec2 sP = sUv * uThreads;
vec2 sFw = fwidth(sP);
float sPix = max(sFw.x, sFw.y);
float sAA = 1.0 - smoothstep(0.3, 0.8, sPix);
vec3 sEmit = vec3(0.0);
float sWet = 0.0;

float sCr = 0.0;
vec2 sCrG = vec2(0.0);
if (uRevealOn > 0.5) {
  if (uCrease > 0.001) {
    vec2 q = sUv * vec2(1.0, ${CARD_H});
    for (int i = 0; i < 14; i++) {
      if (float(i) >= uCreaseN) break;
      vec4 L = uCreaseL[i];
      vec2 dir = vec2(cos(L.z), sin(L.z)), nrm = vec2(-dir.y, dir.x);
      vec2 d = q - L.xy;
      float along = dot(d, dir), off = dot(d, nrm), w = 0.0055;
      float g = exp(-off * off / (w * w)) * (1.0 - smoothstep(L.w * 0.6, L.w, abs(along)));
      float sg = mod(float(i), 2.0) < 0.5 ? 1.0 : -1.0;
      sCr += g;
      sCrG += sg * (-2.0 * off / (w * w)) * g * nrm;
    }
    diffuseColor.rgb *= 1.0 - 0.38 * uCrease * min(sCr, 1.5);
  }

  vec2 sCell = floor(sUv * uThreads);
  if (uGather < 1.0) {
    float at = GATHER_CARD + (1.0 - GATHER_CARD) * (sHash(sCell.x * 13.1 + sCell.y * 71.7) * 0.75 + (1.0 - sUv.y) * 0.25);
    if (at > uGather) discard;

    sEmit += diffuseColor.rgb * (1.0 - smoothstep(0.0, 0.07, uGather - at)) * uLandGlow;
  }

  if (sHash(sCell.x * 3.7 + sCell.y * 11.3 + 0.5) > uAppear) discard;
}
vec2 sG; float sWt;
float sH = sWeave(sP, sBack, sG, sWt);
float sOn = sAA * (1.0 - sBand * 0.85) * (uSurf < 0.5 ? 1.0 : 0.0);
gWarpTop = sWt; gAA = sOn;
float sVar = sHash(sWt > 0.5 ? floor(sP.x) : floor(sP.y) + 517.0);
vec3 sCol = diffuseColor.rgb;
vec3 sYarn = sWt > 0.5 ? mix(sCol, uWarpCol, uWarpMix) : sCol;
float sShade = (0.64 + 0.5 * sH) * (0.93 + 0.14 * sVar);
diffuseColor.rgb = mix(sCol, sYarn * sShade, sOn);
if (uTension > 0.001) {
  float fen; float fh = sFold(vec2(sUv.x, sUv.y * ${CARD_H}), fen);
  diffuseColor.rgb *= 1.0 - (0.16 * max(0.0, -fh) + 0.05 * fen) * uTension * min(uFoldAmp, 1.5);
}
`;
const CLOTH_NORMAL = `
{
  vec3 dp1 = dFdx(-vViewPosition), dp2 = dFdy(-vViewPosition);
  vec2 du1 = dFdx(sUv), du2 = dFdy(sUv);
  mat2 M = mat2(du1, du2);
  float det = determinant(M);
  if (abs(det) > 1e-14) {
    mat2 Mi = inverse(M);
    vec3 T = dp1 * Mi[0][0] + dp2 * Mi[0][1];
    vec3 B = dp1 * Mi[1][0] + dp2 * Mi[1][1];
    vec3 Tg = T / max(dot(T, T), 1e-8), Bg = B / max(dot(B, B), 1e-8);

    float amp = uWeaveDepth * 0.22 / uThreads.x;
    vec3 grad = amp * sOn * (sG.x * uThreads.x * Tg + sG.y * uThreads.y * Bg);

    vec2 e = vec2(1.0 / ${TEX_W}.0, 1.0 / ${TEX_H}.0);
    float rx, ry;
    if (sRB > 0.5) {
      rx = -(texture2D(uReliefB, sRuv + vec2(e.x, 0.0)).r - texture2D(uReliefB, sRuv - vec2(e.x, 0.0)).r);
      ry = texture2D(uReliefB, sRuv + vec2(0.0, e.y)).r - texture2D(uReliefB, sRuv - vec2(0.0, e.y)).r;
    } else {
      rx = texture2D(uRelief, sUv + vec2(e.x, 0.0)).r - texture2D(uRelief, sUv - vec2(e.x, 0.0)).r;
      ry = texture2D(uRelief, sUv + vec2(0.0, e.y)).r - texture2D(uRelief, sUv - vec2(0.0, e.y)).r;
    }
    float ramp = 0.0035 * (sBack > 0.5 ? (sRB > 0.5 ? 1.0 : -0.6) : 1.0);
    grad += ramp * (rx / (2.0 * e.x) * Tg + ry / (2.0 * e.y) * Bg);
    if (uTension > 0.001) {
      vec2 q = vec2(sUv.x, sUv.y * ${CARD_H});
      float en, en2, en3;
      float f0 = sFold(q, en), fx = sFold(q + vec2(0.003, 0.0), en2), fy = sFold(q + vec2(0.0, 0.003), en3);
      float amp = 0.0055 * uTension * uFoldAmp;
      grad += amp * ((fx - f0) / 0.003 * Tg + (fy - f0) / 0.003 * ${CARD_H} * Bg);
    }
    if (uRevealOn > 0.5 && uCrease > 0.001) grad += 0.0011 * uCrease * (sCrG.x * Tg + sCrG.y * ${CARD_H} * Bg);
    normal = normalize(normal - grad);
  }
}
`;
export function clothMaterial(U, faceOff) {
    const m = new THREE.MeshPhysicalMaterial({
        side: faceOff.value >= 0 ? THREE.FrontSide : THREE.BackSide,
        roughness: 0.78,
        metalness: 0,
        sheen: 0.75,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color("#b9a9e8"),
        specularIntensity: 0.55,
        anisotropy: 0.5,
        alphaTest: 0.5,
    });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U, { uFaceOff: faceOff, uFaceSide: { value: faceOff.value >= 0 ? 0 : 1 } });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nuniform float uFaceOff;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += objectNormal * uFaceOff;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\n" + CLOTH_PARS)
            .replace("#include <map_fragment>", CLOTH_MAP)
            .replace("#include <normal_fragment_maps>", CLOTH_NORMAL)
            .replace("vec2 anisotropyV = anisotropyVector;", "vec2 anisotropyV = (gWarpTop > 0.5 ? vec2(0.0, 1.0) : vec2(1.0, 0.0)) * uAniso * gAA;")
            .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        if (uSurf > 0.5) roughnessFactor = 0.32;
        roughnessFactor = mix(roughnessFactor, 0.3, sWet);`)
            .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += sEmit;");
    };
    m.customProgramCacheKey = () => "selvedge-card";
    return m;
}
export function cordMaterial(U) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.6, sheen: 0.35, sheenRoughness: 0.45, sheenColor: new THREE.Color("#6f6a7a") });
    m.defines = { USE_UV: "" };
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform vec3 uCordCol, uTracerCol;")
            .replace("#include <map_fragment>", `#include <map_fragment>
        {

          float a = (vUv.x / 6.2831 + vUv.y) * 8.0, b = (vUv.x / 6.2831 - vUv.y) * 8.0;
          float over = mod(floor(a) + floor(b), 2.0);
          float pa = sin(PI * fract(a)), pb = sin(PI * fract(b));
          float h = over > 0.5 ? pa : pb;
          float tracer = (over > 0.5 && mod(floor(a), 8.0) < 1.0) ? 1.0 : 0.0;
          vec3 col = mix(uCordCol, uTracerCol, tracer);
          diffuseColor.rgb = col * (0.55 + 0.6 * h);
        }`);
    };
    m.customProgramCacheKey = () => "selvedge-cord";
    return m;
}
export function beadMaterial(U) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.78, sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color("#a59fb3") });
    m.defines = { USE_UV: "" };
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nattribute float aSew;\nvarying float vSew;")
            .replace("#include <uv_vertex>", "#include <uv_vertex>\nvSew = aSew;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float uEdgeSew, uWrap;\nvarying float vSew;")
            .replace("#include <map_fragment>", `#include <map_fragment>
        if (vSew > uEdgeSew) discard;
        if (uWrap > 0.5) {

          float w = fract(vUv.x + vUv.y * 0.85);
          diffuseColor.rgb *= 0.5 + 0.62 * sin(PI * w);
        }`);
    };
    m.customProgramCacheKey = () => "selvedge-bead";
    return m;
}
export function makeTube(samples, radial) {
    const g = new THREE.BufferGeometry();
    const P = new Float32Array(samples * (radial + 1) * 3), Nn = new Float32Array(P.length), UV = new Float32Array(samples * (radial + 1) * 2);
    const idx = [];
    for (let i = 0; i < samples - 1; i++)
        for (let k = 0; k < radial; k++) {
            const a = i * (radial + 1) + k, b = a + radial + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
    g.setIndex(idx);
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(Nn, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(UV, 2));
    const T = new THREE.Vector3(), Nv = new THREE.Vector3(), Bv = new THREE.Vector3(), tmp = new THREE.Vector3(), p = new THREE.Vector3();
    g.userData.update = (curve, radius, braid = 1) => {
        let arc = 0;
        const prevP = new THREE.Vector3();
        for (let i = 0; i < samples; i++) {
            const t = i / (samples - 1);
            curve.getPoint(t, p);
            curve.getTangent(t, T);
            if (i === 0) {
                tmp.set(0, 0, 1);
                if (Math.abs(T.z) > 0.9)
                    tmp.set(1, 0, 0);
                Nv.crossVectors(T, tmp).normalize();
            }
            else {
                arc += p.distanceTo(prevP);
                Nv.sub(tmp.copy(T).multiplyScalar(Nv.dot(T))).normalize();
            }
            prevP.copy(p);
            Bv.crossVectors(T, Nv);
            for (let k = 0; k <= radial; k++) {
                const a = (k / radial) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
                const nx = Nv.x * ca + Bv.x * sa, ny = Nv.y * ca + Bv.y * sa, nz = Nv.z * ca + Bv.z * sa;
                const j = (i * (radial + 1) + k);
                P[j * 3] = p.x + nx * radius;
                P[j * 3 + 1] = p.y + ny * radius;
                P[j * 3 + 2] = p.z + nz * radius;
                Nn[j * 3] = nx;
                Nn[j * 3 + 1] = ny;
                Nn[j * 3 + 2] = nz;
                UV[j * 2] = (arc / CORD_R) * braid;
                UV[j * 2 + 1] = k / radial;
            }
        }
        g.attributes.position.needsUpdate = true;
        g.attributes.normal.needsUpdate = true;
        g.attributes.uv.needsUpdate = true;
    };
    return g;
}
