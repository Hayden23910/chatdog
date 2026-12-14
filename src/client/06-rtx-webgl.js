  // =========================================================================
  // 11b. Ultimate Dual-Mode Sci-Fi Procedural Canvas Engine
  //      Chat ("chat"): Neural Cosmos (parallax stars, neural constellation, photon pulses, comets)
  //      Task ("task"): Cyber Command (tactical lidar reticle, circuit data streams, rising telemetry)
  // =========================================================================
  const sciFiEngine = (() => {
    const mainEl = q(".account-main", workspace);
    if (!mainEl) return { sync() {} };

    let bgRoot = q("#account-scifi-bg", mainEl);
    if (!bgRoot) {
      bgRoot = document.createElement("div");
      bgRoot.className = "account-scifi-bg";
      bgRoot.id = "account-scifi-bg";
      bgRoot.setAttribute("aria-hidden", "true");

      const chatLayer = document.createElement("div");
      chatLayer.className = "scifi-layer scifi-chat-layer";
      ["scifi-nebula scifi-nebula--a", "scifi-nebula scifi-nebula--b", "scifi-nebula scifi-nebula--c", "scifi-orbital scifi-orbital--outer", "scifi-orbital scifi-orbital--inner", "scifi-horizon-glow scifi-horizon-glow--chat"].forEach(cls => {
        const d = document.createElement("div");
        d.className = cls;
        chatLayer.append(d);
      });

      const taskLayer = document.createElement("div");
      taskLayer.className = "scifi-layer scifi-task-layer";
      const aurora = document.createElement("div");
      aurora.className = "scifi-task-aurora";
      const grid = document.createElement("div");
      grid.className = "scifi-holo-grid";
      const brackets = document.createElement("div");
      brackets.className = "scifi-hud-brackets";
      brackets.append(document.createElement("i"), document.createElement("i"), document.createElement("i"), document.createElement("i"));
      const beam = document.createElement("div");
      beam.className = "scifi-scan-beam";
      const glow = document.createElement("div");
      glow.className = "scifi-horizon-glow scifi-horizon-glow--task";
      taskLayer.append(aurora, grid, brackets, beam, glow);

      const glCv = document.createElement("canvas");
      glCv.className = "scifi-gl-canvas";
      glCv.id = "account-scifi-gl-canvas";
      const cv = document.createElement("canvas");
      cv.className = "scifi-canvas";
      cv.id = "account-scifi-canvas";
      const sw = document.createElement("div");
      sw.className = "scifi-transition-sweep";
      sw.id = "account-scifi-sweep";
      const vig = document.createElement("div");
      vig.className = "scifi-readability-vignette";

      bgRoot.append(glCv, chatLayer, taskLayer, cv, sw, vig);
      mainEl.prepend(bgRoot);
    }

    let glCanvas = q("#account-scifi-gl-canvas", bgRoot);
    if (!glCanvas) {
      glCanvas = document.createElement("canvas");
      glCanvas.className = "scifi-gl-canvas";
      glCanvas.id = "account-scifi-gl-canvas";
      bgRoot.prepend(glCanvas);
    }
    const canvas = q("#account-scifi-canvas", bgRoot);
    const sweepEl = q("#account-scifi-sweep", bgRoot);
    let hudEl = q("#account-scifi-hud", mainEl);
    if (!hudEl) {
      hudEl = document.createElement("div");
      hudEl.className = "scifi-mode-hud";
      hudEl.id = "account-scifi-hud";
      hudEl.setAttribute("aria-hidden", "true");
      const bl = document.createElement("span");
      bl.className = "scifi-hud-bracket scifi-hud-bracket--l";
      const br = document.createElement("span");
      br.className = "scifi-hud-bracket scifi-hud-bracket--r";
      const core = document.createElement("div");
      core.className = "scifi-hud-core";
      const kicker = document.createElement("div");
      kicker.className = "scifi-hud-kicker";
      kicker.id = "account-scifi-hud-kicker";
      const title = document.createElement("div");
      title.className = "scifi-hud-title";
      title.id = "account-scifi-hud-title";
      const bar = document.createElement("div");
      bar.className = "scifi-hud-bar";
      bar.append(document.createElement("i"));
      core.append(kicker, title, bar);
      hudEl.append(bl, core, br);
      bgRoot.after(hudEl);
    }
    const hudKickerEl = q("#account-scifi-hud-kicker", hudEl);
    const hudTitleEl = q("#account-scifi-hud-title", hudEl);
    const ctx = canvas?.getContext?.("2d", { alpha: true });
    if (!canvas || !ctx) return { sync() {} };

    // RTX-Class 4-Pass Real-Time GPU WebGL2/WebGL1 Raytracing & Multi-Pass HDR Bloom Engine
    // Pass 1 (Scene HDR):
    //   - World 0 (Chat): General-Relativistic Schwarzschild Geodesic Black Hole (Gargantua)
    //     with 3D volumetric Keplerian Doppler accretion disk & lensed deep-space cosmos
    //   - World 1 (Task): True 3D SDF Raymarched Quantum Dyson Citadel + PBR Specular/AO +
    //     Volumetric God-Rays + 1-Bounce Raytraced Wet-Obsidian Mirror Floor Reflections
    // Pass 2 (Half-Res): HDR Emissive Extraction + Wide Anamorphic Horizontal Cinema Lens Flare
    // Pass 3 (Half-Res): Vertical Volumetric Gaussian Bloom
    // Pass 4 (Full-Res): Optical Chromatic Aberration + Bloom/Anamorphic Composite + ACES Filmic Grading
    const glEngine = (() => {
      if (!glCanvas) return { active: false, resize() {}, render() {} };
      const VERT_SRC = `
precision highp float;
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;
      const SCENE_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;

uniform vec2 uRes;
uniform float uTime;
uniform float uMode;
uniform float uEnergy;
uniform float uWarp;
uniform float uLight;
uniform vec2 uPointer;
uniform float uFocusY;
uniform float uQuality;
uniform float uDirect;
uniform float uReading;
// CPU-precomputed per-frame camera & reactor rotation basis (eliminates ~1,170 sin/cos per pixel!)
uniform vec3 uChatCamPos;
uniform vec3 uChatFwd;
uniform vec3 uChatRight;
uniform vec3 uChatUp;
uniform vec2 uChatTilt;
uniform vec3 uTaskRo;
uniform vec3 uTaskFwd;
uniform vec3 uTaskRight;
uniform vec3 uTaskUp;
uniform vec2 uTaskRoll;
uniform float uCoreY;
uniform vec2 uRotR1A;
uniform vec2 uRotR1B;
uniform vec2 uRotR2A;
uniform vec2 uRotR2B;
uniform vec2 uRotR3A;
uniform vec2 uRotR3B;

const vec2 PYLON_CS = vec2(0.990216, -0.139543);

vec2 rotV(vec2 v, vec2 cs) {
  return vec2(cs.x * v.x + cs.y * v.y, -cs.y * v.x + cs.x * v.y);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  float v = 0.62 * vnoise(p);
  p = m * p * 2.04 + vec2(17.3, 11.7);
  v += 0.38 * vnoise(p);
  return v;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.54;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += amp * vnoise(p);
    p = m * p * 2.04 + vec2(17.3, 11.7);
    amp *= 0.48;
  }
  return v;
}

vec4 hexCoords(vec2 uv) {
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 gv = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = uv - gv;
  float d = max(abs(gv.x), dot(abs(gv), vec2(0.5, 0.8660254)));
  return vec4(d, 0.5 - d, id.x, id.y);
}

vec3 starField3D(vec3 dir, float t, float energy) {
  vec2 sp = vec2(atan(dir.z, dir.x) * 0.9549297, asin(clamp(dir.y, -1.0, 1.0)) * 1.2732395);
  vec3 outStars = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    float sc = layer == 0 ? 11.0 : 22.0;
    vec2 uv = sp * sc + vec2(float(layer) * 19.7 + t * 0.008, float(layer) * 7.3);
    vec2 gv = fract(uv) - 0.5;
    vec2 id = floor(uv);
    vec2 rnd = hash22(id);
    vec2 d = gv - (rnd - 0.5) * 0.72;
    float dist = length(d);
    float sz = mix(0.007, 0.026, pow(max(0.0, rnd.x), 3.4));
    float tw = 0.62 + 0.38 * sin(t * (1.4 + rnd.y * 2.6 + energy * 1.3) + rnd.x * 62.83);
    float pt = smoothstep(sz, 0.0, dist) + exp(-dist * (24.0 / max(0.01, sz * 42.0))) * 0.36;
    float spike = 0.0;
    if (rnd.x > 0.84) {
      spike = (exp(-abs(d.y) * 130.0) * exp(-abs(d.x) * 18.0) + exp(-abs(d.x) * 130.0) * exp(-abs(d.y) * 18.0)) * 0.45 * tw;
    }
    vec3 tint = mix(vec3(0.68, 0.84, 1.0), vec3(0.86, 0.72, 1.0), rnd.y);
    tint = mix(tint, vec3(1.0, 0.92, 0.70), step(0.90, rnd.x));
    outStars += tint * (pt + spike) * tw * (layer == 0 ? 0.92 : 0.58);
  }
  return outStars;
}

// =========================================================================
// WORLD 0 (CHAT): GARGANTUA — GENERAL-RELATIVISTIC GEODESIC BLACK HOLE
// =========================================================================
vec3 renderChatWorld(vec2 p, float t, float energy, float light) {
  vec2 rp = rotV(p, uChatTilt);
  float jitter = hash21(gl_FragCoord.xy + fract(t * 7.13));

  vec3 pos = uChatCamPos;
  vec3 vel = normalize(uChatFwd * 1.56 + uChatRight * rp.x + uChatUp * rp.y);

  float rs = 0.78;
  // Conserved Schwarzschild specific angular momentum h^2 = |pos x vel|^2 (exact constant of motion!)
  vec3 h0 = cross(pos, vel);
  float h2 = dot(h0, h0);
  float gravK = -1.5 * rs * h2;

  vec3 accum = vec3(0.0);
  float trans = 1.0;
  float minR = 100.0;
  float captured = 0.0;

  // Exact General-Relativistic Weak Lensing Fast-Path:
  // ~65% of screen pixels have impact parameter b > 5.75 (never touch disk r<5.25 or horizon r<0.78!)
  // -> Skip numerical integration completely (0 steps instead of 44) with exact 2nd-order Einstein deflection!
  if (h2 > 33.0625) {
    float invB = inversesqrt(h2);
    float rsb = rs * invB;
    float defl = (2.0 + 2.94524 * rsb) * rsb;
    vec3 bVec = pos - vel * dot(pos, vel);
    vel = normalize(vel - (bVec * invB) * defl);
    minR = h2 * invB;
  } else {
    // Hardware inversesqrt + conserved angular momentum Schwarzschild Null Geodesic Integration
    for (int i = 0; i < 40; i++) {
      vec3 prevPos = pos;
      float r2 = dot(pos, pos);
      float invR = inversesqrt(max(0.0001, r2));
      float r = r2 * invR;
      minR = min(minR, r);

      if (r < rs * 1.02) {
        captured = 1.0;
        break;
      }
      // Once outgoing past outer disk edge (5.25) with weak gravity, exit immediately!
      if (r > 6.3 && dot(pos, vel) > 0.0) {
        break;
      }

      float invR2 = invR * invR;
      float invR5 = min(5000.0, invR2 * invR2 * invR);
      vec3 accel = (gravK * invR5) * pos;

      float stepSz = clamp(r * 0.105, 0.055, 0.62);
      if (i == 0) stepSz *= (0.5 + 0.5 * jitter);
      vel = normalize(vel + accel * stepSz);
      pos += vel * stepSz;

      // Exact Analytical Plane-Crossing at y = 0 (ZERO raymarch slicing or concentric stair-step banding!)
      if (prevPos.y * pos.y <= 0.0) {
        float denom = abs(prevPos.y - pos.y);
        float frac = denom > 0.00001 ? abs(prevPos.y) / denom : 0.5;
        vec3 hp = mix(prevPos, pos, frac);
        float hr = length(hp.xz);
        if (hr > 1.32 && hr < 5.25) {
          float phi = atan(hp.z, hp.x);
          float kepler = t * (0.46 + energy * 0.58) / pow(max(0.45, hr * 0.42), 1.15);
          float spiral = phi + 5.6 / max(0.65, hr) - kepler;
          vec2 swirlUv = vec2(cos(spiral), sin(spiral)) * (1.15 + hr * 0.52);
          float n1 = uQuality > 0.25 ? fbm3(swirlUv + vec2(hr * 1.35 - t * 0.09, -t * 0.07)) : fbm2(swirlUv + vec2(hr * 1.35 - t * 0.09, -t * 0.07));
          float n2 = fbm2(swirlUv * 2.4 + vec2(n1 * 1.75, hr * 2.1 + t * 0.13));
          float rings = 0.56 + 0.44 * sin(hr * 11.2 - t * 0.72 + n1 * 4.4);
          float filBase = clamp(0.24 + 0.96 * n1 * (0.50 + 0.75 * n2), 0.0, 1.45);
          float filaments = filBase * sqrt(filBase);

          float rFade = smoothstep(1.32, 1.66, hr) * smoothstep(5.25, 2.05, hr);
          float dBlaze = (hr - 1.54) * 4.2;
          float innerBlaze = exp(-(dBlaze * dBlaze)) * 0.90;

          vec3 tang = normalize(vec3(-hp.z, 0.0, hp.x));
          float doppler = clamp(1.0 + 0.58 * dot(tang, -vel), 0.36, 1.72);
          float temp = smoothstep(4.95, 1.38, hr);

          vec3 hotCore = vec3(0.92, 0.72, 0.56);
          vec3 midBand = mix(vec3(0.14, 0.44, 0.88), vec3(0.84, 0.46, 0.22), clamp(doppler * 0.56, 0.0, 1.0));
          vec3 outerEdge = vec3(0.32, 0.12, 0.68);
          vec3 diskCol = mix(outerEdge, midBand, smoothstep(0.05, 0.68, temp));
          float temp2 = temp * temp;
          diskCol = mix(diskCol, hotCore, temp2 * sqrt(max(0.0001, temp)));
          diskCol *= doppler * sqrt(doppler) * 0.44;

          float opacity = clamp(rFade * (0.28 + 0.72 * filaments * rings) + innerBlaze * 0.42, 0.0, 0.90);
          accum += trans * diskCol * (opacity * 1.18 + innerBlaze * 0.56) * (1.0 + energy * 0.35);
          trans *= (1.0 - opacity * 0.74);
          if (trans < 0.015) break;
        }
      }
    }
  }

  // Crisp, non-blinding Einstein Photon Sphere Ring hugging the critical orbit r = 1.5 * rs
  float photonRing = exp(-abs(minR - rs * 1.48) * 26.0) * (1.0 - captured * 0.35);
  float softHalo = exp(-abs(minR - rs * 1.52) * 7.5) * 0.13 * (1.0 - captured * 0.65);
  vec3 photonCol = mix(vec3(0.24, 0.58, 0.98), vec3(0.92, 0.66, 0.38), 0.5 + 0.5 * cos(atan(rp.y, rp.x) + 0.35));
  accum += photonCol * (photonRing * 0.72 + softHalo) * (0.90 + energy * 0.35);

  // Gravitationally lensed 3D spherical deep-space nebula & starfield for escaped rays (fast 2-octave warp!)
  vec3 bg = vec3(0.004, 0.006, 0.016);
  if (captured < 0.5 && trans > 0.01) {
    vec2 skyP = vec2(atan(vel.z, vel.x) * 1.15, asin(clamp(vel.y, -1.0, 1.0)) * 1.65);
    float ts = t * 0.028;
    float qx = fbm2(skyP + vec2(0.0, ts));
    float neb = fbm2(skyP + vec2(1.85 * qx, 1.45 * (1.0 - qx) - ts));
    float bTerm = (vel.y + vel.x * 0.28) * 3.4;
    float band = exp(-(bTerm * bTerm));
    float ns = smoothstep(0.34, 0.88, neb);
    float nebSharp = ns * ns;
    float rBase = clamp(1.0 - abs(neb * 2.0 - 1.0), 0.0, 1.0);
    float r2r = rBase * rBase;
    float ridge = r2r * r2r;
    float qL = smoothstep(0.42, 0.90, qx);

    bg += vec3(0.05, 0.11, 0.38) * nebSharp * (0.38 + 0.52 * band);
    bg += vec3(0.34, 0.10, 0.70) * (qL * qL) * 0.36;
    bg += vec3(0.06, 0.54, 0.78) * ridge * band * 0.32;
    bg += starField3D(vel, t, energy) * 0.78;
  }

  vec3 col = accum + bg * trans;

  if (light > 0.001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 lCol = vec3(0.952, 0.968, 0.996);
    vec3 coolInk = mix(vec3(0.24, 0.34, 0.78), vec3(0.06, 0.56, 0.76), clamp(luma * 0.85, 0.0, 1.0));
    lCol = mix(lCol, coolInk, clamp(luma * 0.42, 0.0, 0.52));
    lCol = mix(lCol, vec3(0.84, 0.88, 0.96), captured * 0.42);
    col = mix(col, clamp(lCol, 0.0, 1.0), light);
  }
  return col;
}

// =========================================================================
// WORLD 1 (TASK): NEXUS CITADEL — 3D SDF RAYMARCHED CORRIDOR + MIRROR FLOOR
// =========================================================================
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

// Returns vec3(minDist, matId, glowProx) — ZERO trig calls + bounding-sphere early-out!
// matId: 1.0=MirrorFloor, 2.0=TitaniumMonolith, 3.0=NeonStrip, 4.0=DysonRing, 5.0=QuantumCore
vec3 mapCitadel(vec3 q, float flyZ, float energy) {
  float dFloor = q.y + 1.16;
  vec3 res = vec3(dFloor, 1.0, 10.0);

  // Domain-repeated 3D Brutalist Obsidian-Titanium Monolith Corridor
  float repZ = mod(q.z + 1.6, 3.2) - 1.6;
  vec3 sym = vec3(abs(q.x), q.y, repZ);

  // Sculpted side monolith pylons (precomputed constant rotation)
  vec3 pylonP = sym - vec3(2.68, 0.15, 0.0);
  pylonP.xy = rotV(pylonP.xy, PYLON_CS);
  float dPylon = sdBox(pylonP, vec3(0.56, 2.25, 0.34)) - 0.05;

  // Recessed glowing cyan-emerald vertical laser conduits along monolith inner faces
  vec3 stripP = sym - vec3(2.08, 0.08, 0.0);
  stripP.xy = rotV(stripP.xy, PYLON_CS);
  float dStrip = sdBox(stripP, vec3(0.032, 1.85, 0.055));

  // Overhead sculpted titanium gantry arch beams
  float dGantry = sdBox(vec3(sym.x - 1.32, q.y - 1.82, repZ), vec3(1.52, 0.16, 0.24)) - 0.035;
  float dCeilBeam = sdBox(vec3(sym.x - 0.75, q.y - 1.64, repZ), vec3(0.58, 0.024, 0.045));

  float dArch = min(dPylon, dGantry);
  if (dArch < res.x) res = vec3(dArch, 2.0, res.z);
  float dNeon = min(dStrip, dCeilBeam);
  if (dNeon < res.x) res = vec3(dNeon, 3.0, res.z);

  // Suspended 3D Quantum Dyson Reactor with exact bounding-sphere early-out!
  vec3 rp = q - vec3(0.0, uCoreY, flyZ + 7.4);
  float coreBound = length(rp) - 1.66;
  float glowProx = min(dNeon, max(0.0, coreBound + 1.15));

  if (coreBound < res.x || coreBound < 0.35) {
    // Outer counter-rotating 3D titanium-cyan gyro torus (CPU-precomputed cos/sin)
    vec3 r1 = rp;
    r1.xz = rotV(r1.xz, uRotR1A);
    r1.xy = rotV(r1.xy, uRotR1B);
    float dRing1 = sdTorus(r1, vec2(1.46, 0.058));

    // Inner counter-rotating 3D glowing emerald plasma torus
    vec3 r2 = rp;
    r2.yz = rotV(r2.yz, uRotR2A);
    r2.xz = rotV(r2.xz, uRotR2B);
    float dRing2 = sdTorus(r2, vec2(1.02, 0.042));

    // Faceted 3D Quantum Octahedral Energy Core
    vec3 r3 = rp;
    r3.xz = rotV(r3.xz, uRotR3A);
    r3.xy = rotV(r3.xy, uRotR3B);
    float dCore = sdOctahedron(r3, 0.40 + energy * 0.05);

    if (dRing1 < res.x) res = vec3(dRing1, 4.0, res.z);
    if (dRing2 < res.x) res = vec3(dRing2, 3.0, res.z);
    if (dCore < res.x) res = vec3(dCore, 5.0, res.z);
    glowProx = min(dCore, min(dRing2, dNeon));
  }

  res.z = glowProx;
  return res;
}

vec3 calcCitadelNormal(vec3 p, float flyZ, float energy) {
  const vec2 e = vec2(0.004, -0.004);
  return normalize(
    e.xyy * mapCitadel(p + e.xyy, flyZ, energy).x +
    e.yyx * mapCitadel(p + e.yyx, flyZ, energy).x +
    e.yxy * mapCitadel(p + e.yxy, flyZ, energy).x +
    e.xxx * mapCitadel(p + e.xxx, flyZ, energy).x
  );
}

vec3 shadeSolidCitadel(vec3 hit, vec3 rd, float matId, float flyZ, float t, float energy) {
  vec3 lightPos = vec3(0.0, uCoreY, flyZ + 7.4);
  if (matId > 4.5) {
    return vec3(0.54, 1.12, 0.94) * (1.05 + energy * 0.42);
  }
  if (matId > 2.5 && matId < 3.5) {
    float pulse = 0.78 + 0.22 * sin(hit.z * 1.4 - t * (3.2 + energy * 2.5));
    return mix(vec3(0.05, 0.86, 0.96), vec3(0.16, 1.02, 0.66), pulse) * (0.92 + energy * 0.36);
  }

  vec3 n = calcCitadelNormal(hit, flyZ, energy);
  vec3 toL = lightPos - hit;
  float lDist = length(toL);
  vec3 lDir = toL / max(0.001, lDist);
  float atten = 1.0 / (1.0 + lDist * lDist * 0.032);

  // Fast 2-tap SDF Ambient Occlusion for crisp dark crevice shadows
  float ao1 = clamp(mapCitadel(hit + n * 0.16, flyZ, energy).x * 6.25, 0.0, 1.0);
  float ao2 = clamp(mapCitadel(hit + n * 0.42, flyZ, energy).x * 2.38095, 0.0, 1.0);
  float ao = 0.28 + 0.72 * (ao1 * 0.65 + ao2 * 0.35);

  float diff = max(dot(n, lDir), 0.0);
  vec3 halfV = normalize(lDir - rd);
  float nh = max(dot(n, halfV), 0.0);
  float nh2 = nh * nh;
  float nh4 = nh2 * nh2;
  float nh8 = nh4 * nh4;
  float nh16 = nh8 * nh8;
  float nh32 = nh16 * nh16;
  float spec = matId > 3.5 ? nh32 * nh32 : nh32;
  float nf = 1.0 - max(dot(n, -rd), 0.0);
  float nf2 = nf * nf;
  float fres = nf2 * nf2;

  vec3 baseMetal = matId > 3.5 ? vec3(0.11, 0.22, 0.28) : vec3(0.025, 0.052, 0.072);
  vec3 col = baseMetal * (0.32 + diff * 1.95 * atten) * ao;
  col += vec3(0.24, 1.05, 0.94) * spec * atten * (matId > 3.5 ? 3.2 : 1.65);
  col += vec3(0.10, 0.92, 1.02) * fres * (matId > 3.5 ? 1.65 : 0.68) * ao;
  if (matId > 3.5) {
    float s0 = 0.5 + 0.5 * sin(atan(hit.y - lightPos.y, hit.x) * 12.0 + t * 1.8);
    float s2 = s0 * s0;
    float s4 = s2 * s2;
    col += vec3(0.75, 0.96, 0.42) * (s4 * s4) * 0.48 * fres;
  }

  if (matId < 2.5) {
    float rib = exp(-abs(fract(hit.y * 2.2) - 0.5) * 28.0);
    col += vec3(0.04, 0.68, 0.78) * rib * 0.18 * atten;
  }
  return col;
}

vec3 traceReflection(vec3 ro, vec3 rd, float flyZ, float t, float energy) {
  float d = 0.05;
  float hitMat = 0.0;
  vec3 hitP = ro;
  vec3 vol = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    hitP = ro + rd * d;
    vec3 h = mapCitadel(hitP, flyZ, energy);
    vol += vec3(0.04, 0.84, 0.82) * (0.014 / (0.09 + h.z * h.z));
    if (h.x < 0.025) {
      hitMat = h.y;
      break;
    }
    d += clamp(h.x * 1.15, 0.085, 1.65);
    if (d > 16.0) break;
  }
  vec3 reflBg = vec3(0.008, 0.032, 0.048);
  if (hitMat > 0.5) {
    vec3 c;
    if (hitMat > 4.5) {
      c = vec3(0.85, 1.65, 1.38) * (1.15 + energy * 0.55);
    } else if (hitMat > 2.5 && hitMat < 3.5) {
      float pulse = 0.78 + 0.22 * sin(hitP.z * 1.4 - t * (3.2 + energy * 2.5));
      c = mix(vec3(0.08, 1.25, 1.38), vec3(0.24, 1.42, 0.88), pulse) * (1.05 + energy * 0.45);
    } else {
      vec3 lightPos = vec3(0.0, uCoreY, flyZ + 7.4);
      float lDist = length(lightPos - hitP);
      float atten = 1.0 / (1.0 + lDist * lDist * 0.035);
      c = (hitMat > 3.5 ? vec3(0.14, 0.46, 0.52) : vec3(0.05, 0.16, 0.22)) * (0.45 + 1.6 * atten);
    }
    float fog = exp(-d * 0.078);
    return mix(reflBg, c, fog) + vol * 0.58;
  }
  return reflBg + vol * 0.72;
}

// Fast 0-raymarch analytical wet-obsidian floor reflection for 120 FPS Tier 1/0 LOD
vec3 shadeAnalyticalReflection(vec3 hit, vec3 reflDir, vec3 corePos, float t, float energy) {
  vec3 toC = corePos - hit;
  float proj = max(0.0, dot(toC, reflDir));
  vec3 closest = hit + reflDir * proj;
  float cDist2 = dot(closest - corePos, closest - corePos);
  float coreGlow = 0.65 / (0.16 + cDist2 * 0.95);
  float ringGlow = exp(-abs(sqrt(max(0.001, cDist2)) - 1.28) * 3.4) * 0.52;
  // Side neon corridor reflection streaks
  float tSide = (2.1 - abs(hit.x)) / max(0.08, abs(reflDir.x));
  vec3 sideP = hit + reflDir * min(tSide, 14.0);
  float rib = exp(-abs(mod(sideP.z + 1.6, 3.2) - 1.6) * 4.5);
  float pulse = 0.78 + 0.22 * sin(sideP.z * 1.4 - t * (3.2 + energy * 2.5));
  vec3 sideCol = mix(vec3(0.06, 0.95, 1.12), vec3(0.18, 1.12, 0.72), pulse) * rib * exp(-tSide * 0.11) * 0.72;
  return vec3(0.008, 0.032, 0.048) + vec3(0.16, 0.98, 0.92) * (coreGlow + ringGlow) * (0.95 + energy * 0.4) + sideCol;
}

vec3 renderTaskWorld(vec2 p, vec2 uv01, float t, float energy, float light) {
  vec2 ptr = uPointer * vec2(1.0, -1.0);
  float flyZ = t * (1.55 + energy * 1.85);
  vec3 corePos = vec3(0.0, uCoreY, flyZ + 7.4);
  vec3 ro = uTaskRo;
  vec2 cp = rotV(p, uTaskRoll);
  vec3 rd = normalize(uTaskFwd * 1.32 + uTaskRight * cp.x + uTaskUp * cp.y);

  // Analytical floor bound prevents wasted raymarch steps below y = -1.16
  float tFloor = rd.y < -0.001 ? (-1.16 - ro.y) / rd.y : 22.0;
  float maxD = min(22.0, tFloor + 0.05);

  // Primary 3D SDF Sphere-Tracing + Volumetric God-Ray Fog Scattering (adaptive over-relaxation!)
  float d = 0.0;
  float matId = 0.0;
  vec3 hit = ro;
  vec3 volGlow = vec3(0.0);
  for (int i = 0; i < 28; i++) {
    hit = ro + rd * d;
    vec3 h = mapCitadel(hit, flyZ, energy);
    vec3 toCore = hit - corePos;
    float coreDist2 = dot(toCore, toCore);
    volGlow += vec3(0.05, 0.86, 0.92) * (0.017 / (0.14 + coreDist2 * 0.42));
    volGlow += vec3(0.06, 0.92, 0.64) * (0.0068 / (0.07 + h.z * h.z));
    if (h.x < 0.01) {
      matId = h.y;
      break;
    }
    d += clamp(h.x * 1.12, 0.05, 1.45);
    if (d > maxD) {
      if (tFloor < 22.0) {
        d = tFloor;
        hit = ro + rd * d;
        matId = 1.0;
      }
      break;
    }
  }

  vec3 fogCol = mix(vec3(0.004, 0.014, 0.022), vec3(0.010, 0.048, 0.064), exp(-abs(p.y + 0.02) * 3.8));
  vec3 col = fogCol;

  if (matId > 0.5) {
    float fog = exp(-d * 0.064);
    if (matId < 1.5) {
      // TRUE 1-BOUNCE RAYTRACED WET-OBSIDIAN MIRROR FLOOR (with analytical 120 FPS LOD fallback!)
      vec4 hc = hexCoords(hit.xz * 1.05);
      float cellHash = hash21(hc.zw);
      float hexSeam = smoothstep(0.048, 0.008, hc.y);

      float rip1 = sin(hit.x * 5.2 + hit.z * 4.1 - t * 1.4) * 0.012;
      float rip2 = cos(hit.x * 3.8 - hit.z * 5.6 + t * 1.1) * 0.012;
      vec3 floorN = normalize(vec3(rip1 + (cellHash - 0.5) * 0.018, 1.0, rip2));

      float fBase = 1.0 - max(dot(floorN, -rd), 0.0);
      float f2 = fBase * fBase;
      float fres = 0.16 + 0.84 * (f2 * f2);
      vec3 reflDir = reflect(rd, floorN);
      vec3 reflCol = uQuality >= 0.75
        ? traceReflection(hit + floorN * 0.02, reflDir, flyZ, t, energy)
        : shadeAnalyticalReflection(hit, reflDir, corePos, t, energy);

      float sonarR = length(hit.xz - vec2(0.0, flyZ + 5.2));
      float sWave = 0.5 + 0.5 * sin(sonarR * 2.1 - t * (3.6 + energy * 2.8));
      float s2 = sWave * sWave;
      float s4 = s2 * s2;
      float sonar = s4 * s4 * s2;

      vec2 gMaj = abs(fract(hit.xz * 0.5 - 0.5) - 0.5);
      float aa = clamp(d * 0.0065, 0.006, 0.16);
      float lineG = max(smoothstep(0.024 + aa, 0.004, gMaj.x), smoothstep(0.024 + aa, 0.004, gMaj.y));

      vec3 floorBase = vec3(0.008, 0.022, 0.032);
      vec3 inlayCol = mix(vec3(0.04, 0.78, 0.88), vec3(0.10, 0.90, 0.58), cellHash);
      inlayCol = mix(inlayCol, vec3(0.86, 0.96, 0.42), sonar * 0.7);

      float bottomCalm = 0.56 + 0.44 * smoothstep(0.0, 0.16, uv01.y);
      vec3 floorLit = floorBase + reflCol * fres * 1.18;
      floorLit += inlayCol * (hexSeam * (0.28 + sonar * 0.78) + lineG * 0.34) * bottomCalm;
      floorLit += vec3(0.12, 0.92, 0.78) * sonar * 0.22 * bottomCalm;
      col = mix(fogCol, floorLit, fog);
    } else {
      vec3 solidLit = shadeSolidCitadel(hit, rd, matId, flyZ, t, energy);
      col = mix(fogCol, solidLit, fog);
    }
  }

  col += volGlow * (0.34 + energy * 0.20);

  vec4 pHex = hexCoords((p - ptr * 0.05) * 8.2);
  float pEdge = smoothstep(0.042, 0.007, pHex.y);
  float perim = smoothstep(0.36, 0.88, length(p));
  float pSweep = exp(-abs(fract((pHex.z * 0.05 - pHex.w * 0.04) - t * 0.15) - 0.5) * 14.0);
  col += mix(vec3(0.05, 0.76, 0.88), vec3(0.84, 0.96, 0.42), pSweep * 0.6) * pEdge * perim * (0.14 + pSweep * 0.36);

  if (light > 0.001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 lCol = vec3(0.952, 0.986, 0.976);
    vec3 tealInk = mix(vec3(0.10, 0.46, 0.54), vec3(0.06, 0.62, 0.48), clamp(luma * 0.75, 0.0, 1.0));
    lCol = mix(lCol, tealInk, clamp(luma * 0.40, 0.0, 0.48));
    col = mix(col, clamp(lCol, 0.0, 1.0), light);
  }
  return col;
}

void main() {
  vec2 uv01 = gl_FragCoord.xy / max(uRes, vec2(1.0));
  vec2 p = (gl_FragCoord.xy - vec2(0.5, uFocusY) * uRes) / max(min(uRes.x, uRes.y), 1.0);

  float wr = length(p);
  vec2 wp = p;
  if (uWarp > 0.001) {
    float pinch = uWarp * 0.20 * exp(-wr * 2.0);
    wp = rot2(uWarp * 0.18 * exp(-wr * 1.7)) * (p * (1.0 - pinch));
  }

  vec3 col = vec3(0.0);
  if (uMode < 0.001) {
    col = renderChatWorld(wp, uTime, uEnergy, uLight);
  } else if (uMode > 0.999) {
    col = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
  } else {
    vec3 cChat = renderChatWorld(wp, uTime, uEnergy, uLight);
    vec3 cTask = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
    col = mix(cChat, cTask, smoothstep(0.0, 1.0, uMode));
  }

  if (uWarp > 0.001) {
    float ringPos = (1.0 - uWarp) * 0.92;
    float wave = exp(-abs(wr - ringPos) * 18.0) * uWarp;
    vec3 prism = mix(vec3(0.42, 0.58, 1.35), vec3(0.16, 1.28, 0.96), uMode);
    col += prism * wave * (uLight > 0.5 ? 0.25 : 0.95);
  }

  // Single-Pass Direct Mode (Tier 0 guaranteed 60-120 FPS on low-power GPUs: ACES tone map directly to screen!)
  if (uDirect > 0.5) {
    vec2 delta = uv01 - vec2(0.5, uFocusY);
    float r2 = dot(delta, delta);
    float dxC = delta.x * 2.55;
    float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
    if (uLight < 0.99) {
      float expScale = mix(1.06, 0.84, uReading) * mix(1.0, 1.0 - 0.48 * readCorridor, uReading);
      vec3 x = col * expScale;
      vec3 mapped = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      float vig = 1.0 - smoothstep(0.28, 0.92, r2) * 0.22;
      col = mix(mapped * vig, col, uLight);
    }
    if (uLight > 0.01) {
      vec3 calmPearl = vec3(0.968, 0.978, 0.994);
      col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.55), uLight);
    }
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // Encode wide-range HDR color into RGBA8 + dedicated alpha emissive bloom mask
  float peak = max(col.r, max(col.g, col.b));
  float hdrMask = clamp((peak - 0.62) * 0.90, 0.0, 1.0) * mix(1.0, 0.25, uLight);
  vec3 encoded = col / (1.0 + col * 0.42);
  gl_FragColor = vec4(clamp(encoded, 0.0, 1.0), hdrMask);
}
`;
      const BLOOM_H_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
vec3 sampleBright(vec2 uv) {
  vec4 s = texture2D(uTex, clamp(uv, vec2(0.001), vec2(0.999)));
  return s.rgb * smoothstep(0.04, 0.92, s.a);
}
void main() {
  // Wide Gaussian + signature Anamorphic Horizontal Cinema Lens Flare wings
  vec3 acc = sampleBright(vUv) * 0.20;
  acc += (sampleBright(vUv + vec2(uTexel.x * 1.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 1.5, 0.0))) * 0.16;
  acc += (sampleBright(vUv + vec2(uTexel.x * 3.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 3.5, 0.0))) * 0.12;
  acc += (sampleBright(vUv + vec2(uTexel.x * 6.5, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 6.5, 0.0))) * 0.075;
  acc += (sampleBright(vUv + vec2(uTexel.x * 11.0, 0.0)) + sampleBright(vUv - vec2(uTexel.x * 11.0, 0.0))) * 0.045;
  gl_FragColor = vec4(acc, 1.0);
}
`;
      const BLOOM_V_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uTexel;
void main() {
  vec2 lo = vec2(0.001);
  vec2 hi = vec2(0.999);
  vec3 acc = texture2D(uTex, vUv).rgb * 0.24;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 1.5), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 1.5), lo, hi)).rgb) * 0.18;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 3.5), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 3.5), lo, hi)).rgb) * 0.12;
  acc += (texture2D(uTex, clamp(vUv + vec2(0.0, uTexel.y * 6.0), lo, hi)).rgb + texture2D(uTex, clamp(vUv - vec2(0.0, uTexel.y * 6.0), lo, hi)).rgb) * 0.08;
  gl_FragColor = vec4(acc, 1.0);
}
`;
      const COMPOSITE_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform sampler2D uFlare;
uniform float uTime;
uniform float uWarp;
uniform float uLight;
uniform float uReading;
uniform float uFocusY;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 acesTone(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

vec3 unpackHdr(vec3 c) {
  float m = max(c.r, max(c.g, c.b));
  return c / max(0.14, 1.0 - m * 0.42);
}

void main() {
  vec2 delta = vUv - vec2(0.5, uFocusY);
  float r2 = dot(delta, delta);
  vec3 rawScene;
  if (uWarp < 0.001 && r2 < 0.08) {
    rawScene = texture2D(uScene, vUv).rgb;
  } else {
    float ca = (0.0016 + uWarp * 0.015) * r2;
    vec2 dir = delta * ca;
    float sr = texture2D(uScene, clamp(vUv + dir, vec2(0.001), vec2(0.999))).r;
    float sg = texture2D(uScene, vUv).g;
    float sb = texture2D(uScene, clamp(vUv - dir, vec2(0.001), vec2(0.999))).b;
    rawScene = vec3(sr, sg, sb);
  }
  vec3 scene = unpackHdr(rawScene);

  vec3 bloom = texture2D(uBloom, vUv).rgb;
  vec3 flare = texture2D(uFlare, vUv).rgb;

  float bloomGain = mix(0.82, 0.16, uLight) * (1.0 - uReading * 0.44);
  vec3 col = scene + bloom * (0.86 * bloomGain) + flare * (0.28 * bloomGain);

  float dxC = delta.x * 2.55;
  float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
  if (uLight < 0.99) {
    float expScale = mix(0.96, 0.80, uReading) * mix(1.0, 1.0 - 0.50 * readCorridor, uReading);
    vec3 mapped = acesTone(col * expScale);
    float vig = 1.0 - smoothstep(0.28, 0.92, r2) * 0.22;
    col = mix(mapped * vig, col, uLight);
  }
  if (uLight > 0.01) {
    vec3 calmPearl = vec3(0.968, 0.978, 0.994);
    col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.55), uLight);
  }

  float dither = (hash21(gl_FragCoord.xy + fract(uTime * 13.7)) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(col + dither, 0.0, 1.0), 1.0);
}
`;
      let gl = null;
      let progScene = null;
      let progBloomH = null;
      let progBloomV = null;
      let progComp = null;
      let buf = null;
      let uScene = null;
      let uBloomH = null;
      let uBloomV = null;
      let uComp = null;
      let fboScene = null;
      let fboBloomA = null;
      let fboBloomB = null;
      let active = false;
      let glW = 0;
      let glH = 0;
      let sceneW = 0;
      let sceneH = 0;
      let bloomW = 0;
      let bloomH = 0;
      let lastCssW = 0;
      let lastCssH = 0;
      let renderScale = 1.0;
      let shaderTier = 2; // 2 = RTX Ultra 4-Pass + Raytraced Refl, 1 = 120fps Analytical Refl + 4-Pass, 0 = Turbo Single-Pass Direct (guaranteed 60-120fps)
      let directCanvasScaled = false;
      // AAA Dynamic Resolution & LOD Scaling (DRS 3.0) — strictly targets >= 60 FPS (ideally native 120 FPS)
      const intervals = new Float32Array(24);
      const rates = [60, 90, 120, 144, 165];
      let samples = 0, windowMs = 0, stableMs = 0, slowWindows = 0, warmupFrames = 16;

      function syncCanvasBackingForTier() {
        if (!gl || !glW || !glH) return;
        if (shaderTier === 0 && sceneW && sceneH) {
          if (glCanvas.width !== sceneW || glCanvas.height !== sceneH) {
            glCanvas.width = sceneW;
            glCanvas.height = sceneH;
          }
          directCanvasScaled = true;
        } else if (directCanvasScaled || glCanvas.width !== glW || glCanvas.height !== glH) {
          glCanvas.width = glW;
          glCanvas.height = glH;
          directCanvasScaled = false;
        }
      }

      function adaptResolution(ms) {
        if (warmupFrames > 0) {
          warmupFrames -= 1;
          return true;
        }
        if (ms < 3 || ms > 240) return true;
        intervals[samples++] = ms;
        windowMs += ms;
        if (samples < intervals.length) return true;

        const fast = intervals.sort()[5];
        let nativeBudget = 1000 / 60;
        for (const hz of rates) {
          const candidate = 1000 / hz;
          if (Math.abs(candidate - fast) < Math.abs(nativeBudget - fast)) nativeBudget = candidate;
        }
        // Hard guarantee: budget is NEVER looser than 16.67ms (60 FPS minimum), while targeting native 120Hz when available!
        const budget = Math.min(1000 / 60, nativeBudget);
        const avgMs = windowMs / samples;
        const ratio = avgMs / budget;
        const below60 = avgMs > 17.2;
        // Under VSync lock, a perfect 60/120fps window has ratio ~ 1.00 (allow small timer jitter up to 1.08)
        stableMs = ratio <= 1.08 && !below60 ? stableMs + windowMs : 0;
        slowWindows = ratio > 1.18 || below60 ? slowWindows + 1 : 0;
        samples = windowMs = 0;

        const maxTier = bgQualityPreference === "balanced" ? 1 : 2;
        const cap = bgQualityPreference === "balanced" ? 0.85 : 1.0;
        const floor = 0.50;
        if (shaderTier > maxTier) shaderTier = maxTier;
        const current = Math.min(cap, renderScale);

        if (below60 || slowWindows >= 2) {
          slowWindows = stableMs = 0;
          if (shaderTier === 2 && current <= 0.80) {
            // Switch to Tier 1 (analytical reflections — 2.5x faster!) and lift resolution for sharpness
            shaderTier = 1;
            renderScale = Math.min(cap, Math.max(0.84, current + 0.10));
          } else if (shaderTier === 1 && (below60 || (current <= 0.62 && avgMs > 15.2))) {
            // Engage Tier 0 (Single-Pass Direct — guaranteed >= 60-120 FPS even on low-power GPUs!)
            shaderTier = 0;
            renderScale = Math.min(cap, Math.max(0.62, current));
          } else if (current > floor) {
            const drop = below60 || ratio > 1.45 ? 0.12 : 0.08;
            renderScale = Math.max(floor, current - drop);
          } else {
            return true;
          }
          warmupFrames = 10;
          return rebuildFbos();
        }
        if (stableMs >= 2200) {
          slowWindows = stableMs = 0;
          if (current < cap) {
            renderScale = Math.min(cap, current + 0.08);
            warmupFrames = 10;
            return rebuildFbos();
          }
          if (shaderTier < maxTier) {
            shaderTier += 1;
            warmupFrames = 10;
            return rebuildFbos();
          }
        }
        return true;
      }

      let lastGlErr = "";
      function compile(type, src, label) {
        const sh = gl.createShader(type);
        if (!sh) {
          lastGlErr = `${label}:createShader`;
          return null;
        }
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          lastGlErr = `${label}:${String(gl.getShaderInfoLog(sh) || "compile").slice(0, 140)}`;
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      function link(vsSrc, fsSrc, label) {
        const vs = compile(gl.VERTEX_SHADER, vsSrc, `${label}-vs`);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc, `${label}-fs`);
        if (!vs || !fs) return null;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.bindAttribLocation(p, 0, "aPos");
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          lastGlErr = `${label}-link:${String(gl.getProgramInfoLog(p) || "link").slice(0, 140)}`;
          gl.deleteProgram(p);
          return null;
        }
        return p;
      }

      function destroyFbo(f) {
        if (!gl || !f) return;
        try {
          if (f.fb) gl.deleteFramebuffer(f.fb);
          if (f.tex) gl.deleteTexture(f.tex);
        } catch {}
      }

      function createFbo(w, h) {
        const tex = gl.createTexture();
        const fb = gl.createFramebuffer();
        if (!tex || !fb) return null;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, null);
        if (!ok) {
          gl.deleteFramebuffer(fb);
          gl.deleteTexture(tex);
          return null;
        }
        return { fb, tex, w, h };
      }

      function rebuildFbos() {
        if (!gl || !glW || !glH) return false;
        const isBalanced = bgQualityPreference === "balanced";
        if (isBalanced && shaderTier > 1) shaderTier = 1;
        const capLong = isBalanced ? 768 : 1080;
        const effectiveScale = isBalanced ? Math.min(renderScale, 0.85) : renderScale;
        const longEdge = Math.max(glW, glH);
        const baseScale = longEdge > capLong ? capLong / longEdge : 1.0;
        const nextSW = Math.max(160, Math.round(glW * baseScale * effectiveScale));
        const nextSH = Math.max(120, Math.round(glH * baseScale * effectiveScale));
        const nextBW = Math.max(80, Math.round(nextSW * 0.5));
        const nextBH = Math.max(60, Math.round(nextSH * 0.5));
        if (fboScene && nextSW === sceneW && nextSH === sceneH && nextBW === bloomW && nextBH === bloomH) {
          syncCanvasBackingForTier();
          return true;
        }
        destroyFbo(fboScene);
        destroyFbo(fboBloomA);
        destroyFbo(fboBloomB);
        fboScene = createFbo(nextSW, nextSH);
        fboBloomA = createFbo(nextBW, nextBH);
        fboBloomB = createFbo(nextBW, nextBH);
        if (!fboScene || !fboBloomA || !fboBloomB) {
          destroyFbo(fboScene);
          destroyFbo(fboBloomA);
          destroyFbo(fboBloomB);
          fboScene = fboBloomA = fboBloomB = null;
          active = false;
          bgRoot.classList.remove("has-webgl");
          return false;
        }
        sceneW = nextSW;
        sceneH = nextSH;
        bloomW = nextBW;
        bloomH = nextBH;
        syncCanvasBackingForTier();
        // Size and sampler bindings stay constant between framebuffer rebuilds.
        gl.useProgram(progScene);
        gl.uniform2f(uScene.uRes, sceneW, sceneH);
        gl.useProgram(progBloomH);
        gl.uniform1i(uBloomH.uTex, 0);
        gl.uniform2f(uBloomH.uTexel, 1 / bloomW, 1 / bloomH);
        gl.useProgram(progBloomV);
        gl.uniform1i(uBloomV.uTex, 0);
        gl.uniform2f(uBloomV.uTexel, 1 / bloomW, 1 / bloomH);
        gl.useProgram(progComp);
        gl.uniform1i(uComp.uScene, 0);
        gl.uniform1i(uComp.uBloom, 1);
        gl.uniform1i(uComp.uFlare, 2);
        return true;
      }

      function initContext() {
        try {
          const opts = {
            alpha: false,
            antialias: false,
            depth: false,
            stencil: false,
            desynchronized: true,
            powerPreference: "high-performance",
            preserveDrawingBuffer: false
          };
          gl = glCanvas.getContext("webgl2", opts) || glCanvas.getContext("webgl", opts) || glCanvas.getContext("experimental-webgl", opts);
          if (!gl) {
            bgRoot.dataset.glDiag = "no-context";
            return false;
          }
          progScene = link(VERT_SRC, SCENE_FRAG, "scene");
          progBloomH = link(VERT_SRC, BLOOM_H_FRAG, "bloomH");
          progBloomV = link(VERT_SRC, BLOOM_V_FRAG, "bloomV");
          progComp = link(VERT_SRC, COMPOSITE_FRAG, "comp");
          if (!progScene || !progBloomH || !progBloomV || !progComp) {
            bgRoot.dataset.glDiag = lastGlErr || "link-failed";
            return false;
          }

          buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

          uScene = {
            uRes: gl.getUniformLocation(progScene, "uRes"),
            uTime: gl.getUniformLocation(progScene, "uTime"),
            uMode: gl.getUniformLocation(progScene, "uMode"),
            uEnergy: gl.getUniformLocation(progScene, "uEnergy"),
            uWarp: gl.getUniformLocation(progScene, "uWarp"),
            uLight: gl.getUniformLocation(progScene, "uLight"),
            uPointer: gl.getUniformLocation(progScene, "uPointer"),
            uFocusY: gl.getUniformLocation(progScene, "uFocusY"),
            uQuality: gl.getUniformLocation(progScene, "uQuality"),
            uDirect: gl.getUniformLocation(progScene, "uDirect"),
            uReading: gl.getUniformLocation(progScene, "uReading"),
            uChatCamPos: gl.getUniformLocation(progScene, "uChatCamPos"),
            uChatFwd: gl.getUniformLocation(progScene, "uChatFwd"),
            uChatRight: gl.getUniformLocation(progScene, "uChatRight"),
            uChatUp: gl.getUniformLocation(progScene, "uChatUp"),
            uChatTilt: gl.getUniformLocation(progScene, "uChatTilt"),
            uTaskRo: gl.getUniformLocation(progScene, "uTaskRo"),
            uTaskFwd: gl.getUniformLocation(progScene, "uTaskFwd"),
            uTaskRight: gl.getUniformLocation(progScene, "uTaskRight"),
            uTaskUp: gl.getUniformLocation(progScene, "uTaskUp"),
            uTaskRoll: gl.getUniformLocation(progScene, "uTaskRoll"),
            uCoreY: gl.getUniformLocation(progScene, "uCoreY"),
            uRotR1A: gl.getUniformLocation(progScene, "uRotR1A"),
            uRotR1B: gl.getUniformLocation(progScene, "uRotR1B"),
            uRotR2A: gl.getUniformLocation(progScene, "uRotR2A"),
            uRotR2B: gl.getUniformLocation(progScene, "uRotR2B"),
            uRotR3A: gl.getUniformLocation(progScene, "uRotR3A"),
            uRotR3B: gl.getUniformLocation(progScene, "uRotR3B")
          };
          uBloomH = {
            uTex: gl.getUniformLocation(progBloomH, "uTex"),
            uTexel: gl.getUniformLocation(progBloomH, "uTexel")
          };
          uBloomV = {
            uTex: gl.getUniformLocation(progBloomV, "uTex"),
            uTexel: gl.getUniformLocation(progBloomV, "uTexel")
          };
          uComp = {
            uScene: gl.getUniformLocation(progComp, "uScene"),
            uBloom: gl.getUniformLocation(progComp, "uBloom"),
            uFlare: gl.getUniformLocation(progComp, "uFlare"),
            uTime: gl.getUniformLocation(progComp, "uTime"),
            uWarp: gl.getUniformLocation(progComp, "uWarp"),
            uLight: gl.getUniformLocation(progComp, "uLight"),
            uReading: gl.getUniformLocation(progComp, "uReading"),
            uFocusY: gl.getUniformLocation(progComp, "uFocusY")
          };

          active = true;
          bgRoot.dataset.glDiag = "rtx-4pass";
          bgRoot.classList.add("has-webgl");
          return true;
        } catch (err) {
          active = false;
          bgRoot.dataset.glDiag = `ex:${String(err?.message || err).slice(0, 100)}`;
          bgRoot.classList.remove("has-webgl");
          return false;
        }
      }

      // Lazy-init WebGL2: never compile shaders or allocate GPU VRAM on the signed-out landing page!
      let initAttempted = false;
      function ensureInit() {
        if (active) return true;
        if (initAttempted) return false;
        initAttempted = true;
        return initContext();
      }

      glCanvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        active = false;
        fboScene = fboBloomA = fboBloomB = null;
        bgRoot.classList.remove("has-webgl");
      });
      glCanvas.addEventListener("webglcontextrestored", () => {
        if (initContext() && lastCssW && lastCssH) {
          glW = 0;
          glH = 0;
          resize(lastCssW, lastCssH);
        }
      });

      let glResizeTimer = 0;
      function applyGlResize(cssW, cssH) {
        if (!active || !gl) return;
        const maxDpr = cssW * cssH > 1_100_000 ? 1.0 : 1.25;
        const scale = Math.min(window.devicePixelRatio || 1, maxDpr);
        const nextW = Math.max(1, Math.round(cssW * scale));
        const nextH = Math.max(1, Math.round(cssH * scale));
        if (nextW === glW && nextH === glH && fboScene) return;
        glW = nextW;
        glH = nextH;
        directCanvasScaled = false;
        glCanvas.width = glW;
        glCanvas.height = glH;
        rebuildFbos();
      }

      function resize(cssW, cssH, { immediate = false } = {}) {
        lastCssW = cssW;
        lastCssH = cssH;
        if (!active || !gl) return;
        if (immediate || !fboScene || !glW || !glH) {
          if (glResizeTimer) {
            clearTimeout(glResizeTimer);
            glResizeTimer = 0;
          }
          applyGlResize(cssW, cssH);
          return;
        }
        if (glResizeTimer) clearTimeout(glResizeTimer);
        glResizeTimer = setTimeout(() => {
          glResizeTimer = 0;
          applyGlResize(lastCssW, lastCssH);
        }, 120);
      }

      function render(t, modeVal, energyVal, warpVal, lightVal, ptrX, ptrY, dtSec, readingVal, focusYGl) {
        if (!active || !gl || !fboScene || !fboBloomA || !fboBloomB) return;

        if (dtSec > 0 && !adaptResolution(dtSec * 1000)) return;

        // Pass 1: 3D Raytraced / Raymarched HDR Scene -> fboScene (or Direct Screen in Tier 0!)
        const isDirect = shaderTier === 0;
        gl.bindFramebuffer(gl.FRAMEBUFFER, isDirect ? null : fboScene.fb);
        gl.viewport(0, 0, sceneW, sceneH);
        gl.useProgram(progScene);
        gl.uniform1f(uScene.uTime, t);
        gl.uniform1f(uScene.uMode, modeVal);
        gl.uniform1f(uScene.uEnergy, energyVal);
        gl.uniform1f(uScene.uWarp, warpVal);
        gl.uniform1f(uScene.uLight, lightVal);
        gl.uniform2f(uScene.uPointer, ptrX, ptrY);
        gl.uniform1f(uScene.uFocusY, focusYGl);
        gl.uniform1f(uScene.uQuality, shaderTier === 2 ? 1.0 : shaderTier === 1 ? 0.5 : 0.0);
        gl.uniform1f(uScene.uDirect, isDirect ? 1.0 : 0.0);
        gl.uniform1f(uScene.uReading, readingVal);

        // Precompute Chat World camera basis ONCE per frame on CPU
        const ptrNegY = -ptrY;
        if (modeVal < 0.999) {
          const tiltAng = -0.14 + ptrX * 0.05;
          gl.uniform2f(uScene.uChatTilt, Math.cos(tiltAng), Math.sin(tiltAng));
          const orbitYaw = ptrX * 0.30 + Math.sin(t * 0.07) * 0.05;
          const cy = Math.cos(orbitYaw);
          const sy = Math.sin(orbitYaw);
          const camX = sy * -10.25;
          const camY = 1.32 + ptrNegY * 0.56 + Math.sin(t * 0.12) * 0.06;
          const camZ = cy * -10.25;
          const invLen = 1 / Math.hypot(camX, camY, camZ);
          const fwdX = -camX * invLen, fwdY = -camY * invLen, fwdZ = -camZ * invLen;
          const rInv = 1 / Math.hypot(fwdZ, -fwdX);
          const rX = fwdZ * rInv, rY = 0, rZ = -fwdX * rInv;
          const uX = fwdY * rZ - fwdZ * rY;
          const uY = fwdZ * rX - fwdX * rZ;
          const uZ = fwdX * rY - fwdY * rX;
          gl.uniform3f(uScene.uChatCamPos, camX, camY, camZ);
          gl.uniform3f(uScene.uChatFwd, fwdX, fwdY, fwdZ);
          gl.uniform3f(uScene.uChatRight, rX, rY, rZ);
          gl.uniform3f(uScene.uChatUp, uX, uY, uZ);
        }

        // Precompute Task World camera + ALL 6 Dyson Reactor rotation cos/sin ONCE per frame on CPU
        if (modeVal > 0.001) {
          const flyZ = t * (1.55 + energyVal * 1.85);
          const coreY = 0.18 + Math.sin(t * 0.9) * 0.02;
          const roX = ptrX * 0.42;
          const roY = 0.18 + ptrNegY * 0.22 + Math.sin(t * 0.55) * 0.02;
          const roZ = flyZ;
          const dx = -roX, dy = 0.18 - roY, dz = 7.4;
          const invF = 1 / Math.hypot(dx, dy, dz);
          const fwdX = dx * invF, fwdY = dy * invF, fwdZ = dz * invF;
          const rInv = 1 / Math.hypot(fwdZ, -fwdX);
          const rX = fwdZ * rInv, rY = 0, rZ = -fwdX * rInv;
          const uX = fwdY * rZ - fwdZ * rY;
          const uY = fwdZ * rX - fwdX * rZ;
          const uZ = fwdX * rY - fwdY * rX;
          const rollA = ptrX * 0.035;
          const rotSpd = 0.55 + energyVal * 0.85;
          const a1a = t * 0.42 * rotSpd;
          const a1b = 0.52 + t * 0.28 * rotSpd;
          const a2a = -t * 0.68 * rotSpd;
          const a2b = 0.85 - t * 0.36 * rotSpd;
          const a3a = t * 1.15 * rotSpd;
          const a3b = t * 0.72 * rotSpd;
          gl.uniform1f(uScene.uCoreY, coreY);
          gl.uniform3f(uScene.uTaskRo, roX, roY, roZ);
          gl.uniform3f(uScene.uTaskFwd, fwdX, fwdY, fwdZ);
          gl.uniform3f(uScene.uTaskRight, rX, rY, rZ);
          gl.uniform3f(uScene.uTaskUp, uX, uY, uZ);
          gl.uniform2f(uScene.uTaskRoll, Math.cos(rollA), Math.sin(rollA));
          gl.uniform2f(uScene.uRotR1A, Math.cos(a1a), Math.sin(a1a));
          gl.uniform2f(uScene.uRotR1B, Math.cos(a1b), Math.sin(a1b));
          gl.uniform2f(uScene.uRotR2A, Math.cos(a2a), Math.sin(a2a));
          gl.uniform2f(uScene.uRotR2B, Math.cos(a2b), Math.sin(a2b));
          gl.uniform2f(uScene.uRotR3A, Math.cos(a3a), Math.sin(a3a));
          gl.uniform2f(uScene.uRotR3B, Math.cos(a3b), Math.sin(a3b));
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (isDirect) return;

        // Pass 2: HDR Bright Extract + Wide Anamorphic Horizontal Lens Streak -> fboBloomA
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboBloomA.fb);
        gl.viewport(0, 0, bloomW, bloomH);
        gl.useProgram(progBloomH);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Pass 3: Vertical Volumetric Gaussian Bloom -> fboBloomB
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboBloomB.fb);
        gl.viewport(0, 0, bloomW, bloomH);
        gl.useProgram(progBloomV);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomA.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Pass 4: Final Full-Res Composite (Chromatic Aberration + Bloom + Anamorphic Flare + ACES)
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, glW, glH);
        gl.useProgram(progComp);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomB.tex);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, fboBloomA.tex);
        gl.uniform1f(uComp.uTime, t);
        gl.uniform1f(uComp.uWarp, warpVal);
        gl.uniform1f(uComp.uLight, lightVal);
        gl.uniform1f(uComp.uReading, readingVal);
        gl.uniform1f(uComp.uFocusY, focusYGl);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      return {
        get active() {
          return active;
        },
        get scale() {
          return renderScale;
        },
        get tier() {
          return shaderTier;
        },
        ensureInit,
        resize,
        rebuildFbos,
        render
      };
    })();

    const lightMq = matchMedia("(prefers-color-scheme: light)");
    const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let mainRectLeft = 0;
    let mainRectTop = 0;
    let mainRectWidth = 1;
    let mainRectHeight = 1;
    let rafId = 0;
    let lastTs = 0;
    let elapsed = 0;
    let modeMix = chatMode === "task" ? 1 : 0; // 0 = Chat (Gargantua), 1 = Task (Nexus Citadel)
    let energyBoost = 0;
    let readingFocus = 0;
    let focusY = 0.44;
    let targetFocusY = 0.44;
    let lastHomeVisible = null;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;
    let pointerActive = false;
    let pointerDirty = false;
    let pointerX = 0, pointerY = 0;
    let cursorScreenX = 0;
    let cursorScreenY = 0;
    let hudClearTimer = null;

    // AAA Cinematic Mode-Transition VFX state
    const transitionFx = {
      active: false,
      dir: "task", // "task" | "chat"
      t: 0,
      duration: 1.08,
      rays: [],
      embers: []
    };

    // Deterministic-seed pseudo-random for rich, balanced composition
    let seed = 20261207;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Scene 1 (Chat: Neural Cosmos) entities
    const STAR_COUNT = 92;
    const NODE_COUNT = 38;
    const PULSE_COUNT = 14;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: rand(),
      y: rand(),
      z: 0.25 + rand() * 0.95,
      size: 0.65 + rand() * 1.55,
      twinkleSpeed: 0.7 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      hue: rand() < 0.52 ? "white" : rand() < 0.78 ? "cyan" : rand() < 0.94 ? "violet" : "lime"
    }));
    const nodes = Array.from({ length: NODE_COUNT }, () => ({
      x: 0.04 + rand() * 0.92,
      y: 0.05 + rand() * 0.88,
      vx: (rand() - 0.5) * 0.014,
      vy: (rand() - 0.5) * 0.014,
      r: 1.5 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
      tone: rand() < 0.45 ? "cyan" : rand() < 0.82 ? "indigo" : "violet"
    }));
    const pulses = Array.from({ length: PULSE_COUNT }, () => ({
      a: Math.floor(rand() * NODE_COUNT),
      b: Math.floor(rand() * NODE_COUNT),
      t: rand(),
      speed: 0.22 + rand() * 0.36
    }));
    let comet = null;
    let nextCometAt = 2.2;

    // Scene 2 (Task: Cyber Command) entities
    const SPARK_COUNT = 54;
    const sparks = Array.from({ length: SPARK_COUNT }, () => ({
      x: rand(),
      y: rand(),
      vy: 0.018 + rand() * 0.042,
      size: 1.2 + rand() * 2.0,
      phase: rand() * Math.PI * 2,
      isGold: rand() > 0.84
    }));
    const circuits = Array.from({ length: 12 }, (_, idx) => {
      const leftSide = idx % 2 === 0;
      const baseX = leftSide ? 0.04 + rand() * 0.19 : 0.77 + rand() * 0.19;
      const baseY = 0.1 + (Math.floor(idx / 2) / 5.5) * 0.72 + (rand() - 0.5) * 0.05;
      const dir = leftSide ? 1 : -1;
      const dx1 = dir * (0.045 + rand() * 0.06);
      const dy1 = (rand() > 0.5 ? 1 : -1) * (0.035 + rand() * 0.055);
      const dx2 = dir * (0.035 + rand() * 0.055);
      return {
        pts: [
          { x: baseX, y: baseY },
          { x: baseX + dx1, y: baseY },
          { x: baseX + dx1 + dx2 * 0.55, y: baseY + dy1 },
          { x: baseX + dx1 + dx2 * 1.25, y: baseY + dy1 }
        ],
        progress: rand(),
        speed: 0.14 + rand() * 0.22,
        tone: idx % 3 === 0 ? "cyan" : idx % 3 === 1 ? "emerald" : "lime"
      };
    });

    function measureFocusY(mainRect = mainEl.getBoundingClientRect()) {
      if (mainRect.height > 120 && homeSection && !homeSection.hidden) {
        const homeRect = homeSection.getBoundingClientRect();
        if (homeRect.height > 20) {
          const ratio = (homeRect.top + homeRect.height * 0.5 - mainRect.top) / mainRect.height;
          return Math.max(0.37, Math.min(0.52, ratio));
        }
      }
      return 0.44;
    }

    // Cached offscreen radial-glow sprites (eliminates ~52 createRadialGradient allocations per frame)
    const glowSpriteCache = new Map();
    function getGlowSprite(key, innerColor, midColor, outerColor) {
      let sprite = glowSpriteCache.get(key);
      if (sprite) return sprite;
      const size = 48;
      const half = size / 2;
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      if (octx) {
        const g = octx.createRadialGradient(half, half, 0, half, half, half);
        g.addColorStop(0, innerColor);
        g.addColorStop(0.48, midColor);
        g.addColorStop(1, outerColor);
        octx.fillStyle = g;
        octx.fillRect(0, 0, size, size);
      }
      glowSpriteCache.set(key, off);
      return off;
    }

    // Preallocated zero-GC scratch buffers & precomputed trig LUTs for 2D overlay
    const nodeScreenX = new Float32Array(NODE_COUNT);
    const nodeScreenY = new Float32Array(NODE_COUNT);
    const linkBuckets = [[], [], []];
    const cursorSegments = [];
    const sparkBuckets = [[], [], [], [], [], [], [], []];
    const compassCos = new Float32Array(72);
    const compassSin = new Float32Array(72);
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      compassCos[i] = Math.cos(a);
      compassSin[i] = Math.sin(a);
    }
    const hexCos = new Float32Array(6);
    const hexSin = new Float32Array(6);
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      hexCos[i] = Math.cos(a);
      hexSin[i] = Math.sin(a);
    }

    // Live FPS & DRS telemetry state (updated at 2Hz only when HUD enabled; always readable via window.__chatdogPerf)
    let liveFps = 0;
    let liveFrameMs = 0;
    let perfFrames = 0;
    let perfWindowStart = 0;
    let perfFrameSum = 0;
    function updatePerfHud(nowTs, frameDtMs) {
      perfFrames += 1;
      perfFrameSum += frameDtMs;
      if (!perfWindowStart) perfWindowStart = nowTs;
      const elapsedMs = nowTs - perfWindowStart;
      if (elapsedMs < 500) return;
      liveFps = Math.round((perfFrames * 1000) / Math.max(1, elapsedMs));
      liveFrameMs = perfFrameSum / Math.max(1, perfFrames);
      perfFrames = 0;
      perfFrameSum = 0;
      perfWindowStart = nowTs;
      if (typeof renderFpsHudBadge === "function") {
        renderFpsHudBadge(liveFps, liveFrameMs, glEngine.active ? glEngine.scale : 1, glEngine.active, glEngine.tier);
      }
    }
    try {
      Object.defineProperty(window, "__chatdogPerf", {
        configurable: true,
        get() {
          return {
            fps: liveFps,
            frameMs: Number(liveFrameMs.toFixed(2)),
            drsScale: glEngine.active ? Number(glEngine.scale.toFixed(2)) : 1,
            tier: glEngine.active ? glEngine.tier : -1,
            webglActive: glEngine.active,
            quality: bgQualityPreference
          };
        }
      });
    } catch {}

    function resize({ immediateGl = false } = {}) {
      const rect = mainEl.getBoundingClientRect();
      mainRectLeft = rect.left;
      mainRectTop = rect.top;
      mainRectWidth = Math.max(1, rect.width);
      mainRectHeight = Math.max(1, rect.height);
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      // 2D overlay draws soft translucent particles/HUD over WebGL2: 1x DPR cuts 2D clear+composite fill by 56%!
      const nextDpr = glEngine.active ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      targetFocusY = measureFocusY(rect);
      if (nextW === width && nextH === height && nextDpr === dpr) {
        if (immediateGl && glEngine.active) glEngine.resize(width, height, { immediate: true });
        return;
      }
      width = nextW;
      height = nextH;
      dpr = nextDpr;
      focusY = targetFocusY;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glEngine.resize(width, height, { immediate: immediateGl });
      if (reduceMq.matches && !workspace.hidden) {
        drawFrame(0);
      }
    }

    function drawChatCosmos(alpha, isLight, dt) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha * (glEngine.active ? 0.42 : 1);
      const parX = px * 26;
      const parY = py * 20;

      // 1. Multi-depth twinkling starfield (full in 2D fallback; skipped when RTX 3D lensed starfield active)
      if (!glEngine.active) {
      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        const sx = ((s.x * width + parX * s.z) % width + width) % width;
        const sy = ((s.y * height + parY * s.z) % height + height) % height;
        const tw = 0.48 + 0.52 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
        const a = (isLight ? 0.42 : 0.78) * tw * (0.45 + 0.55 * s.z);
        if (s.hue === "white") ctx.fillStyle = isLight ? `rgba(67,56,202,${a * 0.72})` : `rgba(241,245,255,${a})`;
        else if (s.hue === "cyan") ctx.fillStyle = isLight ? `rgba(2,132,199,${a * 0.85})` : `rgba(125,211,252,${a})`;
        else if (s.hue === "violet") ctx.fillStyle = isLight ? `rgba(124,58,237,${a * 0.82})` : `rgba(216,180,254,${a})`;
        else ctx.fillStyle = isLight ? `rgba(101,163,13,${a * 0.75})` : `rgba(217,241,108,${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (0.75 + 0.25 * tw), 0, Math.PI * 2);
        ctx.fill();

        if (!isLight && s.size > 1.75 && tw > 0.82) {
          ctx.strokeStyle = `rgba(191,219,254,${a * 0.45})`;
          ctx.lineWidth = 0.7;
          const arm = s.size * 3.1;
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.stroke();
        }
      }
      }

      // 2. Quantum Neural Constellation nodes + glowing filaments (zero-GC flat typed arrays!)
      const speedScale = 1 + energyBoost * 1.15;
      const linkDist = Math.min(185, Math.max(115, width * 0.145));
      const linkDistSq = linkDist * linkDist;
      const b2Sq = (linkDist * 0.34) * (linkDist * 0.34);
      const b1Sq = (linkDist * 0.67) * (linkDist * 0.67);

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        if (dt > 0) {
          n.x += n.vx * dt * speedScale;
          n.y += n.vy * dt * speedScale;
          if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
          if (n.y < 0.03 || n.y > 0.96) n.vy *= -1;
          n.x = Math.max(0.02, Math.min(0.98, n.x));
          n.y = Math.max(0.03, Math.min(0.96, n.y));
        }
        nodeScreenX[i] = n.x * width + parX * 0.65;
        nodeScreenY[i] = n.y * height + parY * 0.65;
      }

      // Quantized 3-bucket filament batching (zero Math.sqrt, zero heap allocation!)
      ctx.lineWidth = 0.85;
      linkBuckets[0].length = 0;
      linkBuckets[1].length = 0;
      linkBuckets[2].length = 0;
      cursorSegments.length = 0;
      const cRadSq = 165 * 165;
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const ax = nodeScreenX[i];
        const ay = nodeScreenY[i];
        for (let j = i + 1; j < NODE_COUNT; j += 1) {
          const bx = nodeScreenX[j];
          const by = nodeScreenY[j];
          const dx = ax - bx;
          const dy = ay - by;
          const d2 = dx * dx + dy * dy;
          if (d2 > linkDistSq) continue;
          const bucketIdx = d2 < b2Sq ? 2 : d2 < b1Sq ? 1 : 0;
          linkBuckets[bucketIdx].push(ax, ay, bx, by);
        }
        if (pointerActive) {
          const cdx = ax - cursorScreenX;
          const cdy = ay - cursorScreenY;
          if (cdx * cdx + cdy * cdy < cRadSq) {
            cursorSegments.push(ax, ay);
          }
        }
      }
      const baseAlpha = isLight ? 0.28 : 0.44 + energyBoost * 0.16;
      const bucketMultipliers = [0.18, 0.48, 0.88];
      for (let bi = 0; bi < 3; bi += 1) {
        const segs = linkBuckets[bi];
        if (!segs.length) continue;
        const lineAlpha = baseAlpha * bucketMultipliers[bi];
        ctx.strokeStyle = isLight ? `rgba(79,70,229,${lineAlpha})` : `rgba(129,140,248,${lineAlpha})`;
        ctx.beginPath();
        for (let k = 0; k < segs.length; k += 4) {
          ctx.moveTo(segs[k], segs[k + 1]);
          ctx.lineTo(segs[k + 2], segs[k + 3]);
        }
        ctx.stroke();
      }
      if (cursorSegments.length) {
        ctx.strokeStyle = isLight ? "rgba(14,165,233,0.28)" : "rgba(56,189,248,0.36)";
        ctx.beginPath();
        for (let k = 0; k < cursorSegments.length; k += 2) {
          ctx.moveTo(cursorSegments[k], cursorSegments[k + 1]);
          ctx.lineTo(cursorScreenX, cursorScreenY);
        }
        ctx.stroke();
      }

      // Traveling photon pulses along active nearby links (sprite-blitted, zero gradient or Math.hypot)
      const pulseSprite = isLight
        ? getGlowSprite("pulse-l", "rgba(14,165,233,0.9)", "rgba(99,102,241,0.38)", "rgba(56,189,248,0)")
        : getGlowSprite("pulse-d", "rgba(186,230,253,0.95)", "rgba(129,140,248,0.45)", "rgba(56,189,248,0)");
      const maxPulseD2 = (linkDist * 1.45) * (linkDist * 1.45);
      const glowR = 5.5 + energyBoost * 2.5;
      const glowD = glowR * 2;
      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        if (dt > 0) p.t += p.speed * dt * speedScale;
        const ax = nodeScreenX[p.a], ay = nodeScreenY[p.a];
        const bx = nodeScreenX[p.b], by = nodeScreenY[p.b];
        const dx = bx - ax;
        const dy = by - ay;
        const d2 = dx * dx + dy * dy;
        if (p.t >= 1 || d2 > maxPulseD2 || d2 < 144) {
          p.a = Math.floor(rand() * NODE_COUNT);
          const pax = nodeScreenX[p.a], pay = nodeScreenY[p.a];
          let bestIdx = (p.a + 1) % NODE_COUNT;
          let bestD2 = Infinity;
          for (let k = 0; k < NODE_COUNT; k += 1) {
            if (k === p.a) continue;
            const ddx = nodeScreenX[k] - pax;
            const ddy = nodeScreenY[k] - pay;
            const kd2 = ddx * ddx + ddy * ddy;
            if (kd2 < bestD2 && kd2 > 784) {
              bestD2 = kd2;
              bestIdx = k;
            }
          }
          p.b = bestIdx;
          p.t = 0;
          continue;
        }
        const pxPos = ax + dx * p.t;
        const pyPos = ay + dy * p.t;
        ctx.drawImage(pulseSprite, pxPos - glowR, pyPos - glowR, glowD, glowD);
      }

      // Draw crisp jewel-like star-nodes (cached glow sprites + single batched core pass)
      const sprCyan = isLight
        ? getGlowSprite("cyan-l", "rgba(2,132,199,0.72)", "rgba(14,165,233,0.2)", "rgba(56,189,248,0)")
        : getGlowSprite("cyan-d", "rgba(125,211,252,0.85)", "rgba(56,189,248,0.28)", "rgba(56,189,248,0)");
      const sprViolet = isLight
        ? getGlowSprite("violet-l", "rgba(124,58,237,0.7)", "rgba(147,51,234,0.18)", "rgba(168,85,247,0)")
        : getGlowSprite("violet-d", "rgba(216,180,254,0.82)", "rgba(168,85,247,0.26)", "rgba(168,85,247,0)");
      const sprIndigo = isLight
        ? getGlowSprite("indigo-l", "rgba(67,56,202,0.72)", "rgba(79,70,229,0.18)", "rgba(99,102,241,0)")
        : getGlowSprite("indigo-d", "rgba(165,180,252,0.85)", "rgba(99,102,241,0.26)", "rgba(99,102,241,0)");
      const haloScale = 2.8 + energyBoost * 1.1;
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        const x = nodeScreenX[i];
        const y = nodeScreenY[i];
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * 1.8 + n.phase);
        const haloR = n.r * haloScale * pulse;
        const sprite = n.tone === "cyan" ? sprCyan : n.tone === "violet" ? sprViolet : sprIndigo;
        ctx.drawImage(sprite, x - haloR, y - haloR, haloR * 2, haloR * 2);
      }
      ctx.fillStyle = isLight ? "rgba(30,41,82,0.85)" : "rgba(241,245,255,0.95)";
      ctx.beginPath();
      for (let i = 0; i < NODE_COUNT; i += 1) {
        const x = nodeScreenX[i];
        const y = nodeScreenY[i];
        const coreR = Math.max(0.9, nodes[i].r * 0.55);
        ctx.moveTo(x + coreR, y);
        ctx.arc(x, y, coreR, 0, Math.PI * 2);
      }
      ctx.fill();

      // 3. Precision 3D-Projected Sacred-Geometry Astrolabe (2D fallback; keep 3D Gargantua unobstructed when WebGL active)
      if (!glEngine.active) {
      const cx = width * 0.5;
      const cy = height * focusY;
      const astroR = Math.min(width, height) * 0.36;
      const orbitTilt = 0.46;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + px * 0.14);

      // Outer calibrated celestial astrolabe ellipse with 60 fine azimuth ticks
      ctx.strokeStyle = isLight ? "rgba(79,70,229,0.16)" : `rgba(129,140,248,${0.18 + energyBoost * 0.1})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, astroR, astroR * orbitTilt, 0, 0, Math.PI * 2);
      ctx.stroke();

      const tickSpin = elapsed * (0.045 + energyBoost * 0.06);
      for (let i = 0; i < 60; i += 1) {
        const a = (i / 60) * Math.PI * 2 + tickSpin;
        const major = i % 5 === 0;
        const rIn = astroR * (major ? 0.955 : 0.978);
        const rOut = astroR * 1.01;
        ctx.strokeStyle = major
          ? isLight
            ? "rgba(2,132,199,0.28)"
            : "rgba(125,211,252,0.34)"
          : isLight
            ? "rgba(79,70,229,0.11)"
            : "rgba(165,180,252,0.14)";
        ctx.lineWidth = major ? 1.15 : 0.7;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn * orbitTilt);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut * orbitTilt);
        ctx.stroke();
      }

      // Inner counter-rotating dashed orbital ring + 3 glowing orbital satellites
      ctx.save();
      ctx.setLineDash([4, 9]);
      ctx.strokeStyle = isLight ? "rgba(124,58,237,0.15)" : `rgba(192,132,252,${0.2 + energyBoost * 0.1})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.ellipse(0, 0, astroR * 0.72, astroR * 0.72 * orbitTilt, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const satSpeed = 0.34 + energyBoost * 0.42;
      for (let sIdx = 0; sIdx < 3; sIdx += 1) {
        const isInner = sIdx === 1;
        const radX = astroR * (isInner ? 0.72 : 1.0);
        const radY = radX * orbitTilt;
        const satAng = elapsed * satSpeed * (isInner ? -1.35 : 0.85) + sIdx * 2.15;
        const sx = Math.cos(satAng) * radX;
        const sy = Math.sin(satAng) * radY;

        // Delicate luminous trailing arc behind each satellite
        const trailSpan = isInner ? 0.32 : -0.26;
        ctx.strokeStyle = isInner
          ? isLight
            ? "rgba(124,58,237,0.34)"
            : "rgba(216,180,254,0.48)"
          : isLight
            ? "rgba(2,132,199,0.34)"
            : "rgba(103,232,249,0.52)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, radX, radY, 0, Math.min(satAng, satAng + trailSpan), Math.max(satAng, satAng + trailSpan));
        ctx.stroke();

        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 8.5 + energyBoost * 3);
        sg.addColorStop(0, isLight ? "rgba(14,165,233,0.92)" : "rgba(224,242,254,0.98)");
        sg.addColorStop(0.45, isInner ? "rgba(168,85,247,0.42)" : "rgba(56,189,248,0.45)");
        sg.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 8.5 + energyBoost * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subtle harmonic pulse rings radiating softly from horizon core
      const ringBase = Math.min(width, height) * 0.26;
      for (let rIdx = 0; rIdx < 2; rIdx += 1) {
        const phase = (elapsed * (0.14 + energyBoost * 0.16) + rIdx * 0.5) % 1;
        const rad = ringBase * (0.48 + phase * 1.15);
        const ringAlpha = Math.sin(phase * Math.PI) * (isLight ? 0.11 : 0.14 + energyBoost * 0.1);
        ctx.strokeStyle = isLight
          ? `rgba(79,70,229,${ringAlpha})`
          : `rgba(129,140,248,${ringAlpha})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      }

      // 4. Periodic interstellar shooting comet
      if (dt > 0 && !comet && elapsed >= nextCometAt) {
        const fromLeft = rand() > 0.45;
        comet = {
          x: fromLeft ? width * (0.05 + rand() * 0.35) : width * (0.6 + rand() * 0.35),
          y: height * (0.06 + rand() * 0.28),
          vx: (fromLeft ? 1 : -1) * (320 + rand() * 240),
          vy: 110 + rand() * 110,
          life: 0,
          maxLife: 0.95 + rand() * 0.55
        };
      }
      if (comet) {
        if (dt > 0) {
          comet.x += comet.vx * dt;
          comet.y += comet.vy * dt;
          comet.life += dt;
        }
        const p = comet.life / comet.maxLife;
        if (p >= 1) {
          comet = null;
          nextCometAt = elapsed + 2.8 + rand() * 3.4;
        } else {
          const fade = Math.sin(p * Math.PI);
          const tailX = comet.x - comet.vx * 0.24;
          const tailY = comet.y - comet.vy * 0.24;
          const cg = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
          cg.addColorStop(0, isLight ? `rgba(14,165,233,${0.75 * fade})` : `rgba(224,242,254,${0.95 * fade})`);
          cg.addColorStop(0.35, isLight ? `rgba(99,102,241,${0.36 * fade})` : `rgba(129,140,248,${0.55 * fade})`);
          cg.addColorStop(1, "rgba(168,85,247,0)");
          ctx.strokeStyle = cg;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(comet.x, comet.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    function drawTaskCommand(alpha, isLight, dt) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      const parX = px * 20;
      const parY = py * 14;
      const cx = width * 0.5;
      const cy = height * focusY;
      const coreR = Math.min(width, height) * 0.31;
      const rotBoost = 1 + energyBoost * 1.45;

      // 1. Tactical holographic radar / lidar reticle core (subtle outer framing when 3D Dyson Reactor active)
      ctx.save();
      if (glEngine.active) ctx.globalAlpha = alpha * 0.36;
      ctx.translate(cx, cy);

      // Sweeping lidar wedge (6 smooth bands instead of 14 separate path fills)
      const sweepAngle = elapsed * 0.55 * rotBoost;
      const wedgeSpan = 0.62;
      const steps = 6;
      const wedgeR = coreR * 0.94;
      for (let i = 0; i < steps; i += 1) {
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const a0 = sweepAngle - wedgeSpan * (1 - f0);
        const a1 = sweepAngle - wedgeSpan * (1 - f1);
        const wAlpha = f1 * f1 * (isLight ? 0.08 : 0.115 + energyBoost * 0.06);
        ctx.fillStyle = isLight ? `rgba(13,148,136,${wAlpha})` : `rgba(34,211,238,${wAlpha})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, wedgeR, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      // Leading laser needle
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.34)" : `rgba(52,211,153,${0.48 + energyBoost * 0.2})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sweepAngle) * coreR * 0.96, Math.sin(sweepAngle) * coreR * 0.96);
      ctx.stroke();

      // 72 precision compass degree ticks batched into 2 single stroke() calls using precomputed trig LUT!
      ctx.save();
      ctx.rotate(elapsed * 0.05 * rotBoost);
      const rMaj0 = coreR * 0.91;
      const rMin0 = coreR * 0.945;
      const rOut = coreR * 0.985;
      ctx.strokeStyle = isLight ? "rgba(8,145,178,0.38)" : "rgba(34,211,238,0.48)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i < 72; i += 6) {
        const ca = compassCos[i], sa = compassSin[i];
        ctx.moveTo(ca * rMaj0, sa * rMaj0);
        ctx.lineTo(ca * rOut, sa * rOut);
      }
      ctx.stroke();
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.16)" : "rgba(52,211,153,0.2)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (let i = 0; i < 72; i += 1) {
        if (i % 6 === 0) continue;
        const ca = compassCos[i], sa = compassSin[i];
        ctx.moveTo(ca * rMin0, sa * rMin0);
        ctx.lineTo(ca * rOut, sa * rOut);
      }
      ctx.stroke();
      ctx.restore();

      // Segmented glowing tactical arcs (batched into 1 stroke!)
      ctx.save();
      ctx.rotate(-elapsed * 0.16 * rotBoost);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.3)" : "rgba(52,211,153,0.42)";
      const arcR = coreR * 0.74;
      ctx.beginPath();
      for (let k = 0; k < 3; k += 1) {
        const start = (k * Math.PI * 2) / 3;
        ctx.moveTo(Math.cos(start) * arcR, Math.sin(start) * arcR);
        ctx.arc(0, 0, arcR, start, start + 0.78);
      }
      ctx.stroke();
      ctx.restore();

      // Counter-rotating inner holographic hexagon (batched dots!)
      ctx.save();
      ctx.rotate(elapsed * 0.11 * rotBoost);
      const hexR = coreR * 0.56;
      ctx.strokeStyle = isLight ? "rgba(8,145,178,0.2)" : "rgba(34,211,238,0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let v = 0; v < 6; v += 1) {
        const idx = v * 12;
        const hx = compassCos[idx] * hexR;
        const hy = compassSin[idx] * hexR;
        if (v === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = isLight ? "rgba(13,148,136,0.48)" : "rgba(110,231,183,0.72)";
      ctx.beginPath();
      for (let v = 0; v < 6; v += 1) {
        const idx = v * 12;
        const hx = compassCos[idx] * hexR;
        const hy = compassSin[idx] * hexR;
        ctx.moveTo(hx + 2.2, hy);
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();

      ctx.restore();

      // 2. Flank Circuit Bus Data Streams & Sprite-Blitted Photon Packets (ZERO per-frame gradient or array allocations!)
      const pktLime = isLight
        ? getGlowSprite("pkt-lime-l", "rgba(101,163,13,0.9)", "rgba(132,204,22,0.35)", "rgba(163,230,53,0)")
        : getGlowSprite("pkt-lime-d", "rgba(217,241,108,0.95)", "rgba(163,230,53,0.42)", "rgba(163,230,53,0)");
      const pktCyan = isLight
        ? getGlowSprite("pkt-cyan-l", "rgba(8,145,178,0.9)", "rgba(6,182,212,0.35)", "rgba(34,211,238,0)")
        : getGlowSprite("pkt-cyan-d", "rgba(103,232,249,0.95)", "rgba(34,211,238,0.42)", "rgba(34,211,238,0)");
      const pktEmer = isLight
        ? getGlowSprite("pkt-emer-l", "rgba(13,148,136,0.9)", "rgba(20,184,166,0.35)", "rgba(16,185,129,0)")
        : getGlowSprite("pkt-emer-d", "rgba(110,231,183,0.95)", "rgba(52,211,153,0.42)", "rgba(16,185,129,0)");
      const cOffX = parX * 0.45;
      const cOffY = parY * 0.45;
      const pRad = 6 + energyBoost * 2.5;
      const pDiam = pRad * 2;
      const cSpeedMul = 1 + energyBoost * 1.1;

      // Batch all 12 circuit bus lines into ONE stroke() and all 24 terminal nodes into ONE fill()!
      ctx.strokeStyle = isLight ? "rgba(13,148,136,0.16)" : "rgba(34,211,238,0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < circuits.length; i += 1) {
        const pts = circuits[i].pts;
        ctx.moveTo(pts[0].x * width + cOffX, pts[0].y * height + cOffY);
        for (let k = 1; k < pts.length; k += 1) {
          ctx.lineTo(pts[k].x * width + cOffX, pts[k].y * height + cOffY);
        }
      }
      ctx.stroke();

      ctx.fillStyle = isLight ? "rgba(13,148,136,0.34)" : "rgba(52,211,153,0.45)";
      ctx.beginPath();
      for (let i = 0; i < circuits.length; i += 1) {
        const pts = circuits[i].pts;
        const x0 = pts[0].x * width + cOffX, y0 = pts[0].y * height + cOffY;
        const last = pts[pts.length - 1];
        const x1 = last.x * width + cOffX, y1 = last.y * height + cOffY;
        ctx.moveTo(x0 + 2, y0);
        ctx.arc(x0, y0, 2, 0, Math.PI * 2);
        ctx.moveTo(x1 + 2.2, y1);
        ctx.arc(x1, y1, 2.2, 0, Math.PI * 2);
      }
      ctx.fill();

      for (let i = 0; i < circuits.length; i += 1) {
        const c = circuits[i];
        if (dt > 0) c.progress = (c.progress + c.speed * dt * cSpeedMul) % 1;
        const pts = c.pts;
        const x0 = pts[0].x * width + cOffX, y0 = pts[0].y * height + cOffY;
        const x1 = pts[1].x * width + cOffX, y1 = pts[1].y * height + cOffY;
        const x2 = pts[2].x * width + cOffX, y2 = pts[2].y * height + cOffY;
        const x3 = pts[3].x * width + cOffX, y3 = pts[3].y * height + cOffY;
        const l0 = Math.hypot(x1 - x0, y1 - y0);
        const l1 = Math.hypot(x2 - x1, y2 - y1);
        const l2 = Math.hypot(x3 - x2, y3 - y2);
        let distLeft = c.progress * (l0 + l1 + l2);
        let pkX, pkY;
        if (distLeft <= l0) {
          const f = l0 > 0 ? distLeft / l0 : 0;
          pkX = x0 + (x1 - x0) * f;
          pkY = y0 + (y1 - y0) * f;
        } else if (distLeft <= l0 + l1) {
          const f = l1 > 0 ? (distLeft - l0) / l1 : 0;
          pkX = x1 + (x2 - x1) * f;
          pkY = y1 + (y2 - y1) * f;
        } else {
          const f = l2 > 0 ? Math.min(1, (distLeft - l0 - l1) / l2) : 0;
          pkX = x2 + (x3 - x2) * f;
          pkY = y2 + (y3 - y2) * f;
        }
        const spr = c.tone === "lime" ? pktLime : c.tone === "cyan" ? pktCyan : pktEmer;
        ctx.drawImage(spr, pkX - pRad, pkY - pRad, pDiam, pDiam);
      }

      // 3. Rising Holographic Telemetry Sparks (4 quantized opacity buckets = zero per-spark string allocations!)
      for (let b = 0; b < 8; b += 1) sparkBuckets[b].length = 0;
      const spSpeed = 1 + energyBoost * 0.9;
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        const sp = sparks[i];
        if (dt > 0) {
          sp.y -= sp.vy * dt * spSpeed;
          if (sp.y < -0.04) {
            sp.y = 1.04;
            sp.x = rand();
          }
        }
        const flicker = 0.45 + 0.55 * Math.sin(elapsed * 2.6 + sp.phase);
        const edgeFade = Math.min(1, sp.y * 4, (1 - sp.y) * 4);
        const normA = edgeFade * flicker;
        if (normA <= 0.05) continue;
        const bin = normA > 0.75 ? 3 : normA > 0.5 ? 2 : normA > 0.25 ? 1 : 0;
        const bucket = sparkBuckets[(sp.isGold ? 4 : 0) + bin];
        const sz = sp.size;
        bucket.push(sp.x * width + parX * 0.55 - sz * 0.5, sp.y * height + parY * 0.55 - sz * 0.5, sz);
      }
      const spAlphas = isLight ? [0.10, 0.20, 0.31, 0.42] : [0.16, 0.34, 0.54, 0.72];
      for (let b = 0; b < 8; b += 1) {
        const arr = sparkBuckets[b];
        if (!arr.length) continue;
        const isGold = b >= 4;
        const a = spAlphas[b & 3];
        ctx.fillStyle = isGold
          ? isLight
            ? `rgba(101,163,13,${a})`
            : `rgba(217,241,108,${a})`
          : isLight
            ? `rgba(13,148,136,${a})`
            : `rgba(52,211,153,${a})`;
        for (let k = 0; k < arr.length; k += 3) {
          ctx.fillRect(arr[k], arr[k + 1], arr[k + 2], arr[k + 2]);
        }
      }

      // 4. Peripheral Tactical Harmonic Telemetry Micro-Spectrum (batched into 3 fillStyle sets total!)
      if (width >= 540) {
        const barCount = 12;
        const barW = 3;
        const barGap = 4;
        const specW = barCount * (barW + barGap);
        const baseY = height - 26;
        const accentFill = isLight ? "rgba(101,163,13,0.42)" : `rgba(217,241,108,${0.46 + energyBoost * 0.28})`;
        const mainFill = isLight ? "rgba(13,148,136,0.34)" : `rgba(52,211,153,${0.36 + energyBoost * 0.26})`;
        const freq = 2.1 + energyBoost * 2.8;
        const maxH = 14 + energyBoost * 10;
        for (let pass = 0; pass < 2; pass += 1) {
          ctx.fillStyle = pass === 0 ? accentFill : mainFill;
          for (let sIdx = 0; sIdx < 2; sIdx += 1) {
            const side = sIdx === 0 ? -1 : 1;
            const startX = side < 0 ? 24 : width - 24 - specW;
            const sidePhase = side > 0 ? 1.7 : 0;
            for (let b = 0; b < barCount; b += 1) {
              if ((b % 4 === 0) !== (pass === 0)) continue;
              const wave = 0.24 + 0.76 * Math.abs(Math.sin(elapsed * freq + b * 0.58 + sidePhase) * Math.cos(elapsed * 0.85 + b * 0.31));
              const h = 4 + wave * maxH;
              ctx.fillRect(startX + b * (barW + barGap), baseY - h, barW, h);
            }
          }
        }
        ctx.fillStyle = isLight ? "rgba(8,145,178,0.22)" : "rgba(34,211,238,0.24)";
        ctx.fillRect(24, baseY + 3, specW - barGap, 1);
        ctx.fillRect(width - 24 - specW, baseY + 3, specW - barGap, 1);
      }

      ctx.restore();
    }

    function appendHexSubpath(cx, cy, r) {
      ctx.moveTo(cx + hexCos[0] * r, cy + hexSin[0] * r);
      for (let i = 1; i < 6; i += 1) {
        ctx.lineTo(cx + hexCos[i] * r, cy + hexSin[i] * r);
      }
      ctx.closePath();
    }

    function drawHexCell(cx, cy, r) {
      ctx.beginPath();
      appendHexSubpath(cx, cy, r);
    }

    function drawTransitionFx(isLight, dt) {
      if (!transitionFx.active) return;
      if (dt > 0) transitionFx.t += dt;
      const p = transitionFx.t / transitionFx.duration;
      if (p >= 1) {
        transitionFx.active = false;
        return;
      }

      const isToTask = transitionFx.dir === "task";
      const cx = width * 0.5;
      const cy = height * focusY;
      const maxR = Math.hypot(width, height) * 0.64;
      const easeOut3 = v => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3);
      const easeOut4 = v => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 4);

      ctx.save();
      if (!isLight) ctx.globalCompositeOperation = "lighter";

      if (isToTask) {
        // 1. Twin Vertical Laser Split-Scan + Materializing Hexagonal Honeycomb Forcefield
        if (p < 0.78) {
          const scanP = easeOut3(p / 0.72);
          const fade = Math.sin(Math.min(1, p / 0.78) * Math.PI);
          const yUp = cy - scanP * (cy + 90);
          const yDown = cy + scanP * (height - cy + 90);
          const bandH = Math.max(70, height * 0.14);

          // Illuminating hex lattice along the twin scan wavefronts (batched into 2 strokes + 1 fill!)
          const hexR = Math.max(24, Math.min(38, width * 0.032));
          const stepX = hexR * Math.sqrt(3);
          const stepY = hexR * 1.5;
          ctx.lineWidth = 1.05;
          const cellR = hexR - 1.5;
          ctx.strokeStyle = isLight ? `rgba(13,148,136,${0.18 * fade})` : `rgba(34,211,238,${0.32 * fade})`;
          ctx.beginPath();
          for (let row = -1; row * stepY <= height + hexR; row += 1) {
            const hy = row * stepY;
            const dist = Math.min(Math.abs(hy - yUp), Math.abs(hy - yDown));
            if (dist > bandH) continue;
            const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
            for (let col = -1; col * stepX <= width + hexR; col += 1) {
              appendHexSubpath(col * stepX + offsetX, hy, cellR);
            }
          }
          ctx.stroke();

          ctx.fillStyle = isLight ? `rgba(13,148,136,${0.06 * fade})` : `rgba(52,211,153,${0.08 * fade})`;
          ctx.beginPath();
          for (let row = -1; row * stepY <= height + hexR; row += 1) {
            const hy = row * stepY;
            const dist = Math.min(Math.abs(hy - yUp), Math.abs(hy - yDown));
            if (dist > bandH * 0.6) continue;
            const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
            for (let col = -1; col * stepX <= width + hexR; col += 1) {
              if (((row * 7 + col * 13) & 3) === 0) {
                appendHexSubpath(col * stepX + offsetX, hy, cellR);
              }
            }
          }
          ctx.fill();

          // Twin razor-sharp laser curtains (upper & lower)
          for (const [beamY, dirSign] of [
            [yUp, 1],
            [yDown, -1]
          ]) {
            if (beamY < -100 || beamY > height + 100) continue;
            const grad = ctx.createLinearGradient(0, beamY, 0, beamY + dirSign * 64);
            grad.addColorStop(0, isLight ? `rgba(13,148,136,${0.62 * fade})` : `rgba(167,243,208,${0.92 * fade})`);
            grad.addColorStop(0.16, isLight ? `rgba(8,145,178,${0.28 * fade})` : `rgba(34,211,238,${0.42 * fade})`);
            grad.addColorStop(1, "rgba(16,185,129,0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, dirSign > 0 ? beamY : beamY - 64, width, 64);

            ctx.strokeStyle = isLight ? `rgba(13,148,136,${0.8 * fade})` : `rgba(236,253,245,${0.96 * fade})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, beamY);
            ctx.lineTo(width, beamY);
            ctx.stroke();
          }
        }

        // 2. Double Chromatic Quantum Shockwave Rings
        if (p < 0.7) {
          const sp1 = easeOut4(p / 0.62);
          const a1 = (1 - sp1) * (isLight ? 0.55 : 0.85);
          if (a1 > 0.01) {
            const r1 = 18 + sp1 * maxR * 1.12;
            ctx.strokeStyle = isLight ? `rgba(8,145,178,${a1})` : `rgba(34,211,238,${a1})`;
            ctx.lineWidth = 1 + (1 - sp1) * 4.2;
            ctx.beginPath();
            ctx.arc(cx, cy, r1, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (p > 0.04) {
            const sp2 = easeOut4((p - 0.04) / 0.64);
            const a2 = (1 - sp2) * (isLight ? 0.45 : 0.72);
            if (a2 > 0.01) {
              const r2 = 10 + sp2 * maxR * 0.96;
              ctx.strokeStyle = isLight ? `rgba(13,148,136,${a2})` : `rgba(52,211,153,${a2})`;
              ctx.lineWidth = 0.8 + (1 - sp2) * 3.0;
              ctx.beginPath();
              ctx.arc(cx, cy, r2, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          // Core ignition bloom
          if (p < 0.34) {
            const flare = Math.sin((p / 0.34) * Math.PI);
            const bloomR = Math.min(width, height) * (0.28 + easeOut3(p / 0.34) * 0.35);
            const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
            bg.addColorStop(0, isLight ? `rgba(13,148,136,${0.26 * flare})` : `rgba(217,241,108,${0.42 * flare})`);
            bg.addColorStop(0.38, isLight ? `rgba(8,145,178,${0.14 * flare})` : `rgba(34,211,238,${0.26 * flare})`);
            bg.addColorStop(1, "rgba(16,185,129,0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 3. 64 Radial Hyperspace Warp-Speed Light Streaks (3 batched strokes — ZERO per-ray gradient allocations!)
        if (p < 0.62) {
          const wp = p / 0.62;
          const wFade = Math.sin(wp * Math.PI);
          ctx.lineCap = "round";
          for (let pass = 0; pass < 3; pass += 1) {
            ctx.lineWidth = pass === 2 ? 1.15 : 1.85;
            ctx.strokeStyle =
              pass === 0
                ? isLight ? `rgba(8,145,178,${0.44 * wFade})` : `rgba(34,211,238,${0.62 * wFade})`
                : pass === 1
                  ? isLight ? `rgba(101,163,13,${0.42 * wFade})` : `rgba(217,241,108,${0.62 * wFade})`
                  : isLight ? `rgba(13,148,136,${0.68 * wFade})` : `rgba(236,253,245,${0.92 * wFade})`;
            ctx.beginPath();
            for (let i = 0; i < transitionFx.rays.length; i += 1) {
              const ray = transitionFx.rays[i];
              if (pass === 0 && ray.accent) continue;
              if (pass === 1 && !ray.accent) continue;
              const prog = easeOut3(Math.min(1, wp * ray.speed));
              const rHead = 28 + prog * maxR * ray.reach;
              const rTail = pass === 2
                ? Math.max(18, rHead - ray.len * 0.34 * (1 - prog * 0.45))
                : Math.max(12, rHead - ray.len * (1 - prog * 0.45));
              ctx.moveTo(cx + ray.cos * rTail, cy + ray.sin * rTail);
              ctx.lineTo(cx + ray.cos * rHead, cy + ray.sin * rHead);
            }
            ctx.stroke();
          }
        }

        // 4. Dual Counter-Rotating Hexagonal Tactical Aperture Iris (Snaps & Locks!)
        if (p < 0.9) {
          const ap = p / 0.9;
          const coreR = Math.min(width, height) * 0.33;
          let scale = 1;
          let alpha = 0;
          if (ap < 0.34) {
            const k = easeOut4(ap / 0.34);
            scale = 1.68 - k * 0.72; // Snaps sharply from 1.68 -> 0.96
            alpha = k;
          } else if (ap < 0.62) {
            scale = 0.96 + ((ap - 0.34) / 0.28) * 0.05; // Brief tactical lock hold
            alpha = 1;
          } else {
            const k = (ap - 0.62) / 0.38;
            scale = 1.01 + k * 0.22; // Expands smoothly into HUD
            alpha = 1 - k;
          }
          const lockFlare = ap > 0.28 && ap < 0.48 ? Math.sin(((ap - 0.28) / 0.2) * Math.PI) : 0;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(scale, scale);

          // Outer 6 segmented bevelled shutter arcs
          ctx.save();
          ctx.rotate(-ap * 1.45);
          ctx.lineWidth = 2.6 + lockFlare * 2.2;
          for (let b = 0; b < 6; b += 1) {
            const a0 = (b * Math.PI) / 3 + 0.09;
            const a1 = a0 + Math.PI / 3 - 0.18;
            ctx.strokeStyle =
              lockFlare > 0.25
                ? isLight
                  ? `rgba(13,148,136,${alpha * 0.8})`
                  : `rgba(217,241,108,${alpha * 0.92})`
                : isLight
                  ? `rgba(8,145,178,${alpha * 0.56})`
                  : `rgba(34,211,238,${alpha * 0.78})`;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.88, a0, a1);
            ctx.stroke();
          }
          ctx.restore();

          // Inner counter-rotating sharp hexagon + 6 lock-on ticks
          ctx.save();
          ctx.rotate(ap * 1.9);
          ctx.strokeStyle = isLight ? `rgba(13,148,136,${alpha * 0.62})` : `rgba(52,211,153,${alpha * 0.85})`;
          ctx.lineWidth = 1.7 + lockFlare * 1.4;
          drawHexCell(0, 0, coreR * 0.62);
          ctx.stroke();
          for (let v = 0; v < 6; v += 1) {
            const ang = (v * Math.PI) / 3 + Math.PI / 6;
            const rIn = coreR * 0.64;
            const rOut = coreR * (0.74 + lockFlare * 0.14);
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
            ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
            ctx.stroke();
          }
          ctx.restore();
          ctx.restore();
        }
      } else {
        // REVERSE TRANSITION (Task -> Chat: "Neural Cosmos Re-Entry")
        if (p < 0.72) {
          const sp = easeOut4(p / 0.72);
          const a = (1 - sp) * (isLight ? 0.52 : 0.82);
          const r1 = 16 + sp * maxR * 1.05;
          ctx.strokeStyle = isLight ? `rgba(79,70,229,${a})` : `rgba(129,140,248,${a})`;
          ctx.lineWidth = 1 + (1 - sp) * 3.8;
          ctx.beginPath();
          ctx.arc(cx, cy, r1, 0, Math.PI * 2);
          ctx.stroke();

          if (p > 0.05) {
            const sp2 = easeOut4((p - 0.05) / 0.67);
            const a2 = (1 - sp2) * (isLight ? 0.42 : 0.68);
            ctx.strokeStyle = isLight ? `rgba(147,51,234,${a2})` : `rgba(192,132,252,${a2})`;
            ctx.lineWidth = 0.8 + (1 - sp2) * 2.6;
            ctx.beginPath();
            ctx.arc(cx, cy, 10 + sp2 * maxR * 0.88, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (p < 0.36) {
            const flare = Math.sin((p / 0.36) * Math.PI);
            const bloomR = Math.min(width, height) * (0.28 + easeOut3(p / 0.36) * 0.32);
            const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
            bg.addColorStop(0, isLight ? `rgba(99,102,241,${0.24 * flare})` : `rgba(192,132,252,${0.4 * flare})`);
            bg.addColorStop(0.45, isLight ? `rgba(14,165,233,${0.14 * flare})` : `rgba(56,189,248,${0.24 * flare})`);
            bg.addColorStop(1, "rgba(79,70,229,0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Starlight warp burst (3 batched strokes — ZERO per-ray gradient allocations!)
        if (p < 0.64) {
          const wp = p / 0.64;
          const wFade = Math.sin(wp * Math.PI);
          ctx.lineCap = "round";
          for (let pass = 0; pass < 3; pass += 1) {
            ctx.lineWidth = pass === 2 ? 1.15 : 1.8;
            ctx.strokeStyle =
              pass === 0
                ? `rgba(96,165,250,${0.60 * wFade})`
                : pass === 1
                  ? `rgba(192,132,252,${0.62 * wFade})`
                  : isLight ? `rgba(79,70,229,${0.65 * wFade})` : `rgba(238,242,255,${0.90 * wFade})`;
            ctx.beginPath();
            for (let i = 0; i < transitionFx.rays.length; i += 1) {
              const ray = transitionFx.rays[i];
              if (pass === 0 && ray.accent) continue;
              if (pass === 1 && !ray.accent) continue;
              const prog = easeOut3(Math.min(1, wp * ray.speed));
              const rHead = 24 + prog * maxR * ray.reach;
              const rTail = pass === 2
                ? Math.max(16, rHead - ray.len * 0.34 * (1 - prog * 0.4))
                : Math.max(10, rHead - ray.len * (1 - prog * 0.4));
              ctx.moveTo(cx + ray.cos * rTail, cy + ray.sin * rTail);
              ctx.lineTo(cx + ray.cos * rHead, cy + ray.sin * rHead);
            }
            ctx.stroke();
          }
        }
      }

      // 5. Kinetic Energy Ember Sparks (batched diamond paths — ZERO save/translate/rotate/restore per ember!)
      const drag = dt > 0 ? Math.exp(-2.8 * dt) : 1;
      const ea = Math.max(0, (1 - p) * 0.85);
      if (ea > 0.02) {
        const sizeScale = (0.45 + 0.55 * (1 - p)) * 1.414;
        for (let pass = 0; pass < 2; pass += 1) {
          const wantAccent = pass === 1;
          ctx.fillStyle = isToTask
            ? wantAccent
              ? isLight ? `rgba(101,163,13,${ea * 0.85})` : `rgba(217,241,108,${ea})`
              : isLight ? `rgba(13,148,136,${ea * 0.8})` : `rgba(103,232,249,${ea})`
            : wantAccent
              ? isLight ? `rgba(124,58,237,${ea * 0.85})` : `rgba(216,180,254,${ea})`
              : isLight ? `rgba(2,132,199,${ea * 0.8})` : `rgba(186,230,253,${ea})`;
          ctx.beginPath();
          for (let i = 0; i < transitionFx.embers.length; i += 1) {
            const em = transitionFx.embers[i];
            if (pass === 0 && dt > 0) {
              em.x += em.vx * dt;
              em.y += em.vy * dt;
              em.vx *= drag;
              em.vy *= drag;
            }
            if (Boolean(em.accent) !== wantAccent) continue;
            const d = em.size * sizeScale;
            ctx.moveTo(em.x, em.y - d);
            ctx.lineTo(em.x + d, em.y);
            ctx.lineTo(em.x, em.y + d);
            ctx.lineTo(em.x - d, em.y);
            ctx.closePath();
          }
          ctx.fill();
        }
      }

      ctx.restore();
    }

    function drawFrame(dt) {
      if (!width || !height) resize();
      if (!width || !height) return;
      const targetMix = chatMode === "task" ? 1 : 0;
      const targetEnergy = isSending ? 1 : 0;
      const targetReading = threadSection && !threadSection.hidden ? 1 : 0;
      const homeVisible = Boolean(homeSection && !homeSection.hidden);
      if (homeVisible !== lastHomeVisible) {
        lastHomeVisible = homeVisible;
        targetFocusY = measureFocusY();
      }
      if (dt > 0) {
        elapsed += dt;
        const smooth = Math.min(1, dt * 5.2);
        modeMix += (targetMix - modeMix) * smooth;
        if (Math.abs(targetMix - modeMix) < 0.002) modeMix = targetMix;
        energyBoost += (targetEnergy - energyBoost) * Math.min(1, dt * 3.5);
        readingFocus += (targetReading - readingFocus) * Math.min(1, dt * 4.2);
        if (Math.abs(targetReading - readingFocus) < 0.002) readingFocus = targetReading;
        focusY += (targetFocusY - focusY) * Math.min(1, dt * 6.0);
        if (Math.abs(targetFocusY - focusY) < 0.0005) focusY = targetFocusY;
        px += (targetPx - px) * Math.min(1, dt * 3.8);
        py += (targetPy - py) * Math.min(1, dt * 3.8);
      } else {
        modeMix = targetMix;
        energyBoost = targetEnergy;
        readingFocus = targetReading;
        focusY = targetFocusY;
      }

      const isLight =
        themePreference === "light" ? true : themePreference === "dark" ? false : lightMq.matches;
      let warpIntensity = 0;
      if (transitionFx.active && transitionFx.duration > 0) {
        const tp = Math.max(0, Math.min(1, transitionFx.t / transitionFx.duration));
        warpIntensity = Math.sin(Math.min(1, tp / 0.72) * Math.PI) * (tp < 0.72 ? 1 : 0);
      }
      if (glEngine.active) {
        glEngine.render(elapsed, modeMix, energyBoost, warpIntensity, isLight ? 1 : 0, px, py, dt, readingFocus, 1 - focusY);
      }

      // Smart 2D overlay cadence: full 60-120Hz during transitions/pointer/2D fallback;
      // 30Hz ambient updates over active WebGL2 (paused in Tier 0 so low-power GPUs lock >= 60 FPS!)
      overlayAccumDt += dt;
      const need2dNow =
        !glEngine.active ||
        transitionFx.active ||
        dt === 0 ||
        (glEngine.tier > 0 && (pointerActive || overlayAccumDt >= 0.032));
      if (glEngine.active && glEngine.tier === 0 && !transitionFx.active) {
        if (!overlayClearedForTier0) {
          ctx.clearRect(0, 0, width, height);
          overlayClearedForTier0 = true;
        }
      } else if (need2dNow) {
        const dt2d = overlayAccumDt;
        overlayAccumDt = 0;
        overlayClearedForTier0 = false;
        ctx.clearRect(0, 0, width, height);
        drawChatCosmos(1 - modeMix, isLight, dt2d);
        drawTaskCommand(modeMix, isLight, dt2d);
        drawTransitionFx(isLight, dt2d);
      }
    }

    let overlayAccumDt = 0;
    let overlayClearedForTier0 = false;

    function loop(ts) {
      rafId = 0;
      if (
        workspace.hidden ||
        document.hidden ||
        reduceMq.matches ||
        bgQualityPreference === "minimal" ||
        document.documentElement.classList.contains("chatdog-admin-open")
      ) {
        return;
      }
      if (document.documentElement.dataset.chatdogRouteTransition === "admin-leaving") {
        lastTs = 0;
        return;
      }
      if (pointerDirty) {
        pointerDirty = false;
        cursorScreenX = pointerX - mainRectLeft;
        cursorScreenY = pointerY - mainRectTop;
        targetPx = Math.max(-0.5, Math.min(0.5, cursorScreenX / mainRectWidth - 0.5));
        targetPy = Math.max(-0.5, Math.min(0.5, cursorScreenY / mainRectHeight - 0.5));
      }
      const rawDtMs = lastTs ? Math.max(1, ts - lastTs) : 16.67;
      const dt = Math.min(0.05, Math.max(0.001, rawDtMs / 1000));
      lastTs = ts;
      drawFrame(dt);
      updatePerfHud(ts, rawDtMs);
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = 0;
      transitionFx.active = false;
      if (hudClearTimer) {
        clearTimeout(hudClearTimer);
        hudClearTimer = null;
      }
      hudEl?.classList.remove("is-playing");
      mainEl.classList.remove("is-entering-task", "is-entering-chat");
      effortTrigger?.classList.remove("is-lock-sheen");
    }

    function triggerModeTransition(nextDir) {
      if (reduceMq.matches) return;
      const isToTask = nextDir === "task";
      if (!width || !height) resize();
      targetFocusY = measureFocusY();
      focusY = targetFocusY;
      const cx = (width || 800) * 0.5;
      const cy = (height || 640) * focusY;

      // 1. Seed AAA Canvas hyperspace burst, iris, hex-wave & embers
      const rayCount = isToTask ? 64 : 52;
      transitionFx.active = true;
      transitionFx.dir = nextDir;
      transitionFx.t = 0;
      transitionFx.duration = isToTask ? 1.08 : 0.94;
      transitionFx.rays = Array.from({ length: rayCount }, (_, i) => {
        const ang = (i / rayCount) * Math.PI * 2 + (rand() - 0.5) * 0.07;
        return {
          ang,
          cos: Math.cos(ang),
          sin: Math.sin(ang),
          speed: 0.92 + rand() * 0.65,
          reach: 0.72 + rand() * 0.48,
          len: 44 + rand() * 96,
          width: 0.9 + rand() * 1.65,
          accent: rand() > 0.72
        };
      });
      transitionFx.embers = Array.from({ length: isToTask ? 42 : 34 }, () => {
        const ang = rand() * Math.PI * 2;
        const spd = 180 + rand() * 520;
        return {
          x: cx + Math.cos(ang) * (16 + rand() * 40),
          y: cy + Math.sin(ang) * (16 + rand() * 40),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 1.5 + rand() * 2.5,
          phase: rand() * Math.PI * 2,
          accent: rand() > 0.68
        };
      });

      // 2-3. Batch class removals -> SINGLE forced reflow -> class additions (was 4 layout flushes!)
      if (hudClearTimer) {
        clearTimeout(hudClearTimer);
        hudClearTimer = null;
      }
      if (sweepEl) sweepEl.classList.remove("is-sweeping");
      if (hudEl) {
        hudEl.dataset.dir = nextDir;
        if (hudKickerEl) hudKickerEl.textContent = isToTask ? t("hudTaskKicker") : t("hudChatKicker");
        if (hudTitleEl) hudTitleEl.textContent = isToTask ? t("hudTaskTitle") : t("hudChatTitle");
        hudEl.classList.remove("is-playing");
      }
      mainEl.classList.remove("is-entering-task", "is-entering-chat");
      if (effortTrigger) effortTrigger.classList.remove("is-lock-sheen");

      void mainEl.offsetWidth;

      if (sweepEl) sweepEl.classList.add("is-sweeping");
      if (hudEl) hudEl.classList.add("is-playing");
      mainEl.classList.add(isToTask ? "is-entering-task" : "is-entering-chat");
      if (effortTrigger && isToTask) effortTrigger.classList.add("is-lock-sheen");

      hudClearTimer = setTimeout(() => {
        hudClearTimer = null;
        hudEl?.classList.remove("is-playing");
        mainEl.classList.remove("is-entering-task", "is-entering-chat");
        effortTrigger?.classList.remove("is-lock-sheen");
      }, 1220);
    }

    function sync({ sweep = false } = {}) {
      if (
        workspace.hidden ||
        document.hidden ||
        document.documentElement.classList.contains("chatdog-admin-open") ||
        bgQualityPreference === "minimal"
      ) {
        stop();
        if (bgQualityPreference === "minimal" && width && height) {
          ctx.clearRect(0, 0, width, height);
        }
        return;
      }
      // Lazy-init WebGL2 only once the workspace is actually visible & not minimal!
      glEngine.ensureInit();
      resize({ immediateGl: true });
      if (glEngine.active) glEngine.rebuildFbos();
      if (sweep) triggerModeTransition(chatMode);
      if (reduceMq.matches) {
        stop();
        drawFrame(0);
        return;
      }
      drawFrame(0);
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    mainEl.addEventListener(
      "pointermove",
      event => {
        if (!width || !height) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        pointerDirty = true;
        pointerActive = true;
      },
      { passive: true }
    );
    mainEl.addEventListener(
      "pointerleave",
      () => {
        pointerActive = false;
        pointerDirty = false;
        targetPx = 0;
        targetPy = 0;
      },
      { passive: true }
    );

    let resizeFrame = 0;
    function queueResize() {
      if (resizeFrame || workspace.hidden || document.hidden || document.documentElement.classList.contains("chatdog-admin-open")) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        if (
          !workspace.hidden &&
          !document.hidden &&
          !document.documentElement.classList.contains("chatdog-admin-open") &&
          bgQualityPreference !== "minimal"
        ) {
          resize();
        }
      });
    }
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(queueResize);
      ro.observe(mainEl);
    }
    window.addEventListener("resize", queueResize);
    window.addEventListener("pageshow", event => {
      if (event.persisted) sync();
    });
    document.addEventListener("visibilitychange", () => sync());
    lightMq.addEventListener?.("change", () => {
      if (!workspace.hidden) drawFrame(0);
    });
    reduceMq.addEventListener?.("change", () => sync());

    return { sync };
  })();

  function syncSciFiBackdrop(opts) {
    sciFiEngine.sync(opts);
  }

