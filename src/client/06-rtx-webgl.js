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

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * vnoise(p);
    p = m * p * 2.04 + vec2(17.3, 11.7);
    amp *= 0.5;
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
  vec2 ptr = uPointer * vec2(1.0, -1.0);
  vec2 rp = rot2(-0.14 + ptr.x * 0.05) * p;
  float jitter = hash21(gl_FragCoord.xy + fract(t * 7.13));

  // IMAX-framed 3D relativistic camera locked squarely onto Gargantua origin (0,0,0) = UI focal center
  float orbitYaw = ptr.x * 0.30 + sin(t * 0.07) * 0.05;
  vec3 camPos = vec3(0.0, 1.32 + ptr.y * 0.56 + sin(t * 0.12) * 0.06, -10.25);
  camPos.xz = rot2(orbitYaw) * camPos.xz;
  vec3 target = vec3(0.0, 0.0, 0.0);
  vec3 fwd = normalize(target - camPos);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);
  vec3 vel = normalize(fwd * 1.56 + right * rp.x + up * rp.y);
  vec3 pos = camPos;

  float rs = 0.78;
  vec3 accum = vec3(0.0);
  float trans = 1.0;
  float minR = 100.0;
  float captured = 0.0;

  // Exact Schwarzschild Null Geodesic Integration with Exact Analytical Equatorial Disk Intersection
  for (int i = 0; i < 64; i++) {
    vec3 prevPos = pos;
    float r2 = dot(pos, pos);
    float r = sqrt(max(0.0001, r2));
    minR = min(minR, r);

    if (r < rs * 1.02) {
      captured = 1.0;
      break;
    }
    if (r > 18.0 && dot(pos, vel) > 0.0) {
      break;
    }

    vec3 h = cross(pos, vel);
    float h2 = dot(h, h);
    float invR5 = 1.0 / max(0.0002, r2 * r2 * r);
    vec3 accel = -1.5 * rs * h2 * pos * invR5;

    float stepSz = clamp(r * 0.076, 0.042, 0.42);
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
        // Seamless circular coordinates eliminate +-PI discontinuity seam
        vec2 swirlUv = vec2(cos(spiral), sin(spiral)) * (1.15 + hr * 0.52);
        float n1 = fbm(swirlUv + vec2(hr * 1.35 - t * 0.09, -t * 0.07));
        float n2 = fbm(swirlUv * 2.4 + vec2(n1 * 1.75, hr * 2.1 + t * 0.13));
        float rings = 0.56 + 0.44 * sin(hr * 11.2 - t * 0.72 + n1 * 4.4);
        float filaments = pow(clamp(0.24 + 0.96 * n1 * (0.50 + 0.75 * n2), 0.0, 1.45), 1.5);

        float rFade = smoothstep(1.32, 1.66, hr) * smoothstep(5.25, 2.05, hr);
        float innerBlaze = exp(-pow((hr - 1.54) * 4.2, 2.0)) * 0.90;

        // Low-glare cinema OLED Doppler palette (velvet sapphire, burnished amber-copper, deep amethyst)
        vec3 tang = normalize(vec3(-hp.z, 0.0, hp.x));
        float doppler = clamp(1.0 + 0.58 * dot(tang, -vel), 0.36, 1.72);
        float temp = smoothstep(4.95, 1.38, hr);

        vec3 hotCore = vec3(0.92, 0.72, 0.56);
        vec3 midBand = mix(vec3(0.14, 0.44, 0.88), vec3(0.84, 0.46, 0.22), clamp(doppler * 0.56, 0.0, 1.0));
        vec3 outerEdge = vec3(0.32, 0.12, 0.68);
        vec3 diskCol = mix(outerEdge, midBand, smoothstep(0.05, 0.68, temp));
        diskCol = mix(diskCol, hotCore, pow(max(0.0, temp), 2.6));
        diskCol *= pow(doppler, 1.38) * 0.44;

        float opacity = clamp(rFade * (0.28 + 0.72 * filaments * rings) + innerBlaze * 0.42, 0.0, 0.90);
        accum += trans * diskCol * (opacity * 1.18 + innerBlaze * 0.56) * (1.0 + energy * 0.35);
        trans *= (1.0 - opacity * 0.74);
        if (trans < 0.015) break;
      }
    }
  }

  // Crisp, non-blinding Einstein Photon Sphere Ring hugging the critical orbit r = 1.5 * rs
  float photonRing = exp(-abs(minR - rs * 1.48) * 26.0) * (1.0 - captured * 0.35);
  float softHalo = exp(-abs(minR - rs * 1.52) * 7.5) * 0.13 * (1.0 - captured * 0.65);
  vec3 photonCol = mix(vec3(0.24, 0.58, 0.98), vec3(0.92, 0.66, 0.38), 0.5 + 0.5 * cos(atan(rp.y, rp.x) + 0.35));
  accum += photonCol * (photonRing * 0.72 + softHalo) * (0.90 + energy * 0.35);

  // Gravitationally lensed 3D spherical deep-space nebula & starfield for escaped rays
  vec3 bg = vec3(0.004, 0.006, 0.016);
  if (captured < 0.5 && trans > 0.01) {
    vec2 skyP = vec2(atan(vel.z, vel.x) * 1.15, asin(clamp(vel.y, -1.0, 1.0)) * 1.65);
    float ts = t * 0.028;
    vec2 q = vec2(fbm(skyP + vec2(0.0, ts)), fbm(skyP + vec2(4.2, 1.7 - ts)));
    float neb = fbm(skyP + 1.85 * q);
    float band = exp(-pow((vel.y + vel.x * 0.28) * 3.4, 2.0));
    float nebSharp = pow(smoothstep(0.36, 0.90, neb), 2.2);
    float ridge = pow(clamp(1.0 - abs(neb * 2.0 - 1.0), 0.0, 1.0), 4.8);

    bg += vec3(0.05, 0.11, 0.38) * nebSharp * (0.38 + 0.52 * band);
    bg += vec3(0.34, 0.10, 0.70) * pow(smoothstep(0.44, 0.92, length(q) * 0.78), 2.1) * 0.36;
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

// Returns vec3(minDist, matId, glowProx)
// matId: 1.0=MirrorFloor, 2.0=TitaniumMonolith, 3.0=NeonStrip, 4.0=DysonRing, 5.0=QuantumCore
vec3 mapCitadel(vec3 q, float flyZ, float t, float energy) {
  float dFloor = q.y + 1.16;
  vec3 res = vec3(dFloor, 1.0, 10.0);

  // Domain-repeated 3D Brutalist Obsidian-Titanium Monolith Corridor
  vec3 rep = q;
  rep.z = mod(q.z + 1.6, 3.2) - 1.6;
  vec3 sym = vec3(abs(rep.x), rep.y, rep.z);

  // Sculpted side monolith pylons (chamfered)
  vec3 pylonP = sym - vec3(2.68, 0.15, 0.0);
  pylonP.xy = rot2(-0.14) * pylonP.xy;
  float dPylon = sdBox(pylonP, vec3(0.56, 2.25, 0.34)) - 0.05;

  // Recessed glowing cyan-emerald vertical laser conduits along monolith inner faces
  vec3 stripP = sym - vec3(2.08, 0.08, 0.0);
  stripP.xy = rot2(-0.14) * stripP.xy;
  float dStrip = sdBox(stripP, vec3(0.032, 1.85, 0.055));

  // Overhead sculpted titanium gantry arch beams
  float dGantry = sdBox(vec3(sym.x - 1.32, rep.y - 1.82, rep.z), vec3(1.52, 0.16, 0.24)) - 0.035;
  float dCeilBeam = sdBox(vec3(sym.x - 0.75, rep.y - 1.64, rep.z), vec3(0.58, 0.024, 0.045));

  float dArch = min(dPylon, dGantry);
  if (dArch < res.x) res = vec3(dArch, 2.0, res.z);
  float dNeon = min(dStrip, dCeilBeam);
  if (dNeon < res.x) res = vec3(dNeon, 3.0, res.z);

  // Suspended 3D Quantum Dyson Reactor floating down the vanishing corridor
  vec3 coreCenter = vec3(0.0, 0.18 + sin(t * 0.9) * 0.02, flyZ + 7.4);
  vec3 rp = q - coreCenter;
  float rotSpd = 0.55 + energy * 0.85;

  // Outer counter-rotating 3D titanium-cyan gyro torus
  vec3 r1 = rp;
  r1.xz = rot2(t * 0.42 * rotSpd) * r1.xz;
  r1.xy = rot2(0.52 + t * 0.28 * rotSpd) * r1.xy;
  float dRing1 = sdTorus(r1, vec2(1.46, 0.058));

  // Inner counter-rotating 3D glowing emerald plasma torus
  vec3 r2 = rp;
  r2.yz = rot2(-t * 0.68 * rotSpd) * r2.yz;
  r2.xz = rot2(0.85 - t * 0.36 * rotSpd) * r2.xz;
  float dRing2 = sdTorus(r2, vec2(1.02, 0.042));

  // Faceted 3D Quantum Octahedral Energy Core
  vec3 r3 = rp;
  r3.xz = rot2(t * 1.15 * rotSpd) * r3.xz;
  r3.xy = rot2(t * 0.72 * rotSpd) * r3.xy;
  float dCore = sdOctahedron(r3, 0.40 + energy * 0.05);

  if (dRing1 < res.x) res = vec3(dRing1, 4.0, res.z);
  if (dRing2 < res.x) res = vec3(dRing2, 3.0, res.z);
  if (dCore < res.x) res = vec3(dCore, 5.0, res.z);

  res.z = min(dCore, min(dRing2, dNeon));
  return res;
}

vec3 calcCitadelNormal(vec3 p, float flyZ, float t, float energy) {
  const vec2 e = vec2(0.004, -0.004);
  return normalize(
    e.xyy * mapCitadel(p + e.xyy, flyZ, t, energy).x +
    e.yyx * mapCitadel(p + e.yyx, flyZ, t, energy).x +
    e.yxy * mapCitadel(p + e.yxy, flyZ, t, energy).x +
    e.xxx * mapCitadel(p + e.xxx, flyZ, t, energy).x
  );
}

vec3 shadeSolidCitadel(vec3 hit, vec3 rd, float matId, float flyZ, float t, float energy) {
  vec3 lightPos = vec3(0.0, 0.18 + sin(t * 0.9) * 0.02, flyZ + 7.4);
  if (matId > 4.5) {
    // Low-glare emerald-cyan Quantum Core
    return vec3(0.54, 1.12, 0.94) * (1.05 + energy * 0.42);
  }
  if (matId > 2.5 && matId < 3.5) {
    // Crisp jewel-like Neon Laser Conduits & Inner Plasma Ring
    float pulse = 0.78 + 0.22 * sin(hit.z * 1.4 - t * (3.2 + energy * 2.5));
    return mix(vec3(0.05, 0.86, 0.96), vec3(0.16, 1.02, 0.66), pulse) * (0.92 + energy * 0.36);
  }

  vec3 n = calcCitadelNormal(hit, flyZ, t, energy);
  vec3 toL = lightPos - hit;
  float lDist = length(toL);
  vec3 lDir = toL / max(0.001, lDist);
  float atten = 1.0 / (1.0 + lDist * lDist * 0.032);

  // Fast 2-tap SDF Ambient Occlusion for crisp dark crevice shadows
  float ao1 = clamp(mapCitadel(hit + n * 0.16, flyZ, t, energy).x / 0.16, 0.0, 1.0);
  float ao2 = clamp(mapCitadel(hit + n * 0.42, flyZ, t, energy).x / 0.42, 0.0, 1.0);
  float ao = 0.28 + 0.72 * (ao1 * 0.65 + ao2 * 0.35);

  float diff = max(dot(n, lDir), 0.0);
  vec3 halfV = normalize(lDir - rd);
  float spec = pow(max(dot(n, halfV), 0.0), matId > 3.5 ? 64.0 : 32.0);
  float fres = pow(1.0 - max(dot(n, -rd), 0.0), 4.0);

  vec3 baseMetal = matId > 3.5 ? vec3(0.11, 0.22, 0.28) : vec3(0.025, 0.052, 0.072);
  vec3 col = baseMetal * (0.32 + diff * 1.95 * atten) * ao;
  col += vec3(0.24, 1.05, 0.94) * spec * atten * (matId > 3.5 ? 3.2 : 1.65);
  col += vec3(0.10, 0.92, 1.02) * fres * (matId > 3.5 ? 1.65 : 0.68) * ao;
  if (matId > 3.5) {
    float seg = pow(0.5 + 0.5 * sin(atan(hit.y - lightPos.y, hit.x) * 12.0 + t * 1.8), 8.0);
    col += vec3(0.75, 0.96, 0.42) * seg * 0.48 * fres;
  }

  // Fine holographic circuit panel grooves along titanium monoliths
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
  for (int i = 0; i < 20; i++) {
    hitP = ro + rd * d;
    vec3 h = mapCitadel(hitP, flyZ, t, energy);
    vol += vec3(0.04, 0.84, 0.82) * (0.0085 / (0.09 + h.z * h.z));
    if (h.x < 0.018) {
      hitMat = h.y;
      break;
    }
    d += clamp(h.x, 0.06, 1.4);
    if (d > 18.0) break;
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
      vec3 lightPos = vec3(0.0, 0.18 + sin(t * 0.9) * 0.02, flyZ + 7.4);
      float lDist = length(lightPos - hitP);
      float atten = 1.0 / (1.0 + lDist * lDist * 0.035);
      c = (hitMat > 3.5 ? vec3(0.14, 0.46, 0.52) : vec3(0.05, 0.16, 0.22)) * (0.45 + 1.6 * atten);
    }
    float fog = exp(-d * 0.078);
    return mix(reflBg, c, fog) + vol * 0.58;
  }
  return reflBg + vol * 0.72;
}

vec3 renderTaskWorld(vec2 p, vec2 uv01, float t, float energy, float light) {
  vec2 ptr = uPointer * vec2(1.0, -1.0);
  float flyZ = t * (1.55 + energy * 1.85);
  vec3 coreTarget = vec3(0.0, 0.18, flyZ + 7.4);
  vec3 ro = vec3(ptr.x * 0.42, 0.18 + ptr.y * 0.22 + sin(t * 0.55) * 0.02, flyZ);
  vec3 fwd = normalize(coreTarget - ro);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
  vec3 up = cross(fwd, right);
  vec2 cp = rot2(ptr.x * 0.035) * p;
  vec3 rd = normalize(fwd * 1.32 + right * cp.x + up * cp.y);

  // Primary 3D SDF Sphere-Tracing + Volumetric God-Ray Fog Scattering
  float d = 0.0;
  float matId = 0.0;
  vec3 hit = ro;
  vec3 volGlow = vec3(0.0);
  for (int i = 0; i < 48; i++) {
    hit = ro + rd * d;
    vec3 h = mapCitadel(hit, flyZ, t, energy);
    float coreDist = length(hit - vec3(0.0, 0.18 + sin(t * 0.9) * 0.02, flyZ + 7.4));
    volGlow += vec3(0.05, 0.86, 0.92) * (0.011 / (0.14 + coreDist * coreDist * 0.42));
    volGlow += vec3(0.06, 0.92, 0.64) * (0.0042 / (0.07 + h.z * h.z));
    if (h.x < 0.008) {
      matId = h.y;
      break;
    }
    d += clamp(h.x, 0.035, 1.25);
    if (d > 24.0) break;
  }

  vec3 fogCol = mix(vec3(0.004, 0.014, 0.022), vec3(0.010, 0.048, 0.064), exp(-abs(p.y + 0.02) * 3.8));
  vec3 col = fogCol;

  if (matId > 0.5) {
    float fog = exp(-d * 0.064);
    if (matId < 1.5) {
      // TRUE 1-BOUNCE RAYTRACED WET-OBSIDIAN MIRROR FLOOR WITH SDF HEX INLAYS & SONAR
      vec4 hc = hexCoords(hit.xz * 1.05);
      float cellHash = hash21(hc.zw);
      float hexSeam = smoothstep(0.048, 0.008, hc.y);

      // Subtle micro-ripple normal perturbation for authentic liquid-obsidian reflections
      float rip1 = sin(hit.x * 5.2 + hit.z * 4.1 - t * 1.4) * 0.012;
      float rip2 = cos(hit.x * 3.8 - hit.z * 5.6 + t * 1.1) * 0.012;
      vec3 floorN = normalize(vec3(rip1 + (cellHash - 0.5) * 0.018, 1.0, rip2));

      // Physically-based Schlick Fresnel + REAL 2nd-Bounce Reflection Raymarch!
      float fres = 0.16 + 0.84 * pow(1.0 - max(dot(floorN, -rd), 0.0), 3.6);
      vec3 reflDir = reflect(rd, floorN);
      vec3 reflCol = traceReflection(hit + floorN * 0.02, reflDir, flyZ, t, energy);

      // Expanding Quantum Sonar Ring racing down the reflective corridor
      float sonarR = length(hit.xz - vec2(0.0, flyZ + 5.2));
      float sonar = pow(0.5 + 0.5 * sin(sonarR * 2.1 - t * (3.6 + energy * 2.8)), 10.0);

      // Crisp perspective cyber grid overlay etched into wet obsidian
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

  // Add restrained volumetric god-ray plasma scattering (crisp 3D depth without milky glare)
  col += volGlow * (0.34 + energy * 0.20);

  // Subtle peripheral hexagonal forcefield HUD sheen (framing outer edges, zero center clutter)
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

  // Encode wide-range HDR color into RGBA8 + dedicated alpha emissive bloom mask
  float peak = max(col.r, max(col.g, col.b));
  float hdrMask = clamp((peak - 0.62) * 0.90, 0.0, 1.0) * mix(1.0, 0.25, uLight);
  vec3 encoded = col / (1.0 + col * 0.42);
  gl_FragColor = vec4(clamp(encoded, 0.0, 1.0), hdrMask);
}
`;
      const BLOOM_H_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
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
  // Subtle optical corner chromatic aberration (amplified dynamically during mode warp)
  vec2 delta = vUv - vec2(0.5, uFocusY);
  float r2 = dot(delta, delta);
  float ca = (0.0016 + uWarp * 0.015) * r2;
  vec2 dir = delta * ca;

  float sr = texture2D(uScene, clamp(vUv + dir, vec2(0.001), vec2(0.999))).r;
  float sg = texture2D(uScene, vUv).g;
  float sb = texture2D(uScene, clamp(vUv - dir, vec2(0.001), vec2(0.999))).b;
  vec3 scene = unpackHdr(vec3(sr, sg, sb));

  vec3 bloom = texture2D(uBloom, vUv).rgb;
  vec3 flare = texture2D(uFlare, vUv).rgb;

  // Combine volumetric bloom + crisp anamorphic horizontal lens streak (softened automatically in active reading mode)
  float bloomGain = mix(0.82, 0.16, uLight) * (1.0 - uReading * 0.44);
  vec3 col = scene + bloom * (0.86 * bloomGain) + flare * (0.28 * bloomGain);

  // Dynamic Reading Focus: smoothly quiets central reading corridor while keeping outer 3D RTX cinema vibrant
  float readCorridor = exp(-pow(delta.x * 2.55, 2.0)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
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
      // Observe the browser cadence, including ProMotion and capped tabs.
      const intervals = new Float32Array(60);
      const rates = [60, 90, 120, 144, 165];
      let samples = 0, windowMs = 0, stableMs = 0, slowWindows = 0;

      function adaptResolution(ms) {
        if (ms < 4 || ms > 50) return true;
        intervals[samples++] = ms;
        windowMs += ms;
        if (samples < intervals.length) return true;

        // The fast quartile ignores occasional missed frames and timestamp jitter.
        const fast = intervals.sort()[15];
        let budget = 1000 / 60;
        for (const hz of rates) {
          const candidate = 1000 / hz;
          if (Math.abs(candidate - fast) < Math.abs(budget - fast)) budget = candidate;
        }
        const ratio = windowMs / samples / budget;
        stableMs = ratio < 1.06 ? stableMs + windowMs : 0;
        slowWindows = ratio > 1.18 ? slowWindows + 1 : 0;
        samples = windowMs = 0;
        const cap = bgQualityPreference === "balanced" ? 0.72 : 1;
        const current = Math.min(cap, renderScale);
        if (slowWindows >= 2 && current > 0.62) {
          renderScale = Math.max(0.62, current - 0.08);
        } else if (stableMs >= 4000 && current < cap) {
          renderScale = Math.min(cap, current + 0.04);
        } else return true;
        slowWindows = stableMs = 0;
        return rebuildFbos();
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
        const capLong = isBalanced ? 960 : 1440;
        const effectiveScale = isBalanced ? Math.min(renderScale, 0.72) : renderScale;
        const longEdge = Math.max(glW, glH);
        const baseScale = longEdge > capLong ? capLong / longEdge : 1.0;
        const nextSW = Math.max(160, Math.round(glW * baseScale * effectiveScale));
        const nextSH = Math.max(120, Math.round(glH * baseScale * effectiveScale));
        const nextBW = Math.max(80, Math.round(nextSW * 0.5));
        const nextBH = Math.max(60, Math.round(nextSH * 0.5));
        if (fboScene && nextSW === sceneW && nextSH === sceneH && nextBW === bloomW && nextBH === bloomH) return true;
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
          const opts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false };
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
            uFocusY: gl.getUniformLocation(progScene, "uFocusY")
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
        const maxDpr = cssW > 1800 ? 1.25 : 1.5;
        const scale = Math.min(window.devicePixelRatio || 1, maxDpr);
        const nextW = Math.max(1, Math.round(cssW * scale));
        const nextH = Math.max(1, Math.round(cssH * scale));
        if (nextW === glW && nextH === glH && fboScene) return;
        glW = nextW;
        glH = nextH;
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

        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        // Pass 1: 3D Raytraced / Raymarched HDR Scene -> fboScene
        gl.bindFramebuffer(gl.FRAMEBUFFER, fboScene.fb);
        gl.viewport(0, 0, sceneW, sceneH);
        gl.useProgram(progScene);
        gl.uniform1f(uScene.uTime, t);
        gl.uniform1f(uScene.uMode, modeVal);
        gl.uniform1f(uScene.uEnergy, energyVal);
        gl.uniform1f(uScene.uWarp, warpVal);
        gl.uniform1f(uScene.uLight, lightVal);
        gl.uniform2f(uScene.uPointer, ptrX, ptrY);
        gl.uniform1f(uScene.uFocusY, focusYGl);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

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

    function resize({ immediateGl = false } = {}) {
      const rect = mainEl.getBoundingClientRect();
      mainRectLeft = rect.left;
      mainRectTop = rect.top;
      mainRectWidth = Math.max(1, rect.width);
      mainRectHeight = Math.max(1, rect.height);
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

      // 2. Quantum Neural Constellation nodes + glowing filaments
      const speedScale = 1 + energyBoost * 1.15;
      const linkDist = Math.min(185, Math.max(115, width * 0.145));
      const linkDistSq = linkDist * linkDist;
      const screenNodes = new Array(nodes.length);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (dt > 0) {
          n.x += n.vx * dt * speedScale;
          n.y += n.vy * dt * speedScale;
          if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
          if (n.y < 0.03 || n.y > 0.96) n.vy *= -1;
          n.x = Math.max(0.02, Math.min(0.98, n.x));
          n.y = Math.max(0.03, Math.min(0.96, n.y));
        }
        const nx = n.x * width + parX * 0.65;
        const ny = n.y * height + parY * 0.65;
        screenNodes[i] = { x: nx, y: ny, n };
      }

      // Quantized 3-bucket filament batching (3 strokes instead of ~100 individual stroke() calls per frame)
      ctx.lineWidth = 0.85;
      const linkBuckets = [[], [], []];
      const cursorSegments = [];
      const cRad = 165;
      const cRadSq = cRad * cRad;
      for (let i = 0; i < screenNodes.length; i += 1) {
        const a = screenNodes[i];
        for (let j = i + 1; j < screenNodes.length; j += 1) {
          const b = screenNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > linkDistSq) continue;
          const ratio = 1 - Math.sqrt(d2) / linkDist;
          const bucketIdx = ratio > 0.66 ? 2 : ratio > 0.33 ? 1 : 0;
          linkBuckets[bucketIdx].push(a.x, a.y, b.x, b.y);
        }
        if (pointerActive) {
          const cdx = a.x - cursorScreenX;
          const cdy = a.y - cursorScreenY;
          const cd2 = cdx * cdx + cdy * cdy;
          if (cd2 < cRadSq) {
            cursorSegments.push(a.x, a.y);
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

      // Traveling photon pulses along active nearby links (sprite-blitted, zero per-frame gradient allocation)
      const pulseSprite = isLight
        ? getGlowSprite("pulse-l", "rgba(14,165,233,0.9)", "rgba(99,102,241,0.38)", "rgba(56,189,248,0)")
        : getGlowSprite("pulse-d", "rgba(186,230,253,0.95)", "rgba(129,140,248,0.45)", "rgba(56,189,248,0)");
      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        if (dt > 0) p.t += p.speed * dt * speedScale;
        let na = screenNodes[p.a];
        let nb = screenNodes[p.b];
        const dx = nb.x - na.x;
        const dy = nb.y - na.y;
        const dist = Math.hypot(dx, dy);
        if (p.t >= 1 || dist > linkDist * 1.45 || dist < 12) {
          p.a = Math.floor(rand() * nodes.length);
          let bestIdx = (p.a + 1) % nodes.length;
          let bestDist = Infinity;
          for (let k = 0; k < nodes.length; k += 1) {
            if (k === p.a) continue;
            const d = Math.hypot(screenNodes[k].x - screenNodes[p.a].x, screenNodes[k].y - screenNodes[p.a].y);
            if (d < bestDist && d > 28) {
              bestDist = d;
              bestIdx = k;
            }
          }
          p.b = bestIdx;
          p.t = 0;
          continue;
        }
        const pxPos = na.x + dx * p.t;
        const pyPos = na.y + dy * p.t;
        const glowR = 5.5 + energyBoost * 2.5;
        ctx.drawImage(pulseSprite, pxPos - glowR, pyPos - glowR, glowR * 2, glowR * 2);
      }

      // Draw crisp jewel-like star-nodes (cached glow sprites + single batched core pass)
      const nodeSprites = {
        cyan: isLight
          ? getGlowSprite("cyan-l", "rgba(2,132,199,0.72)", "rgba(14,165,233,0.2)", "rgba(56,189,248,0)")
          : getGlowSprite("cyan-d", "rgba(125,211,252,0.85)", "rgba(56,189,248,0.28)", "rgba(56,189,248,0)"),
        violet: isLight
          ? getGlowSprite("violet-l", "rgba(124,58,237,0.7)", "rgba(147,51,234,0.18)", "rgba(168,85,247,0)")
          : getGlowSprite("violet-d", "rgba(216,180,254,0.82)", "rgba(168,85,247,0.26)", "rgba(168,85,247,0)"),
        indigo: isLight
          ? getGlowSprite("indigo-l", "rgba(67,56,202,0.72)", "rgba(79,70,229,0.18)", "rgba(99,102,241,0)")
          : getGlowSprite("indigo-d", "rgba(165,180,252,0.85)", "rgba(99,102,241,0.26)", "rgba(99,102,241,0)")
      };
      for (let i = 0; i < screenNodes.length; i += 1) {
        const { x, y, n } = screenNodes[i];
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * 1.8 + n.phase);
        const haloR = n.r * (2.8 + energyBoost * 1.1) * pulse;
        const sprite = nodeSprites[n.tone] || nodeSprites.indigo;
        ctx.drawImage(sprite, x - haloR, y - haloR, haloR * 2, haloR * 2);
      }
      ctx.fillStyle = isLight ? "rgba(30,41,82,0.85)" : "rgba(241,245,255,0.95)";
      ctx.beginPath();
      for (let i = 0; i < screenNodes.length; i += 1) {
        const { x, y, n } = screenNodes[i];
        const coreR = Math.max(0.9, n.r * 0.55);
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

      // Sweeping lidar wedge
      const sweepAngle = elapsed * 0.55 * rotBoost;
      const wedgeSpan = 0.62;
      const steps = 14;
      for (let i = 0; i < steps; i += 1) {
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const a0 = sweepAngle - wedgeSpan * (1 - f0);
        const a1 = sweepAngle - wedgeSpan * (1 - f1);
        const wAlpha = f1 * f1 * (isLight ? 0.075 : 0.11 + energyBoost * 0.06);
        ctx.fillStyle = isLight ? `rgba(13,148,136,${wAlpha})` : `rgba(34,211,238,${wAlpha})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, coreR * 0.94, a0, a1);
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

      // 72 precision compass degree ticks
      ctx.save();
      ctx.rotate(elapsed * 0.05 * rotBoost);
      for (let i = 0; i < 72; i += 1) {
        const ang = (i / 72) * Math.PI * 2;
        const major = i % 6 === 0;
        const r0 = coreR * (major ? 0.91 : 0.945);
        const r1 = coreR * 0.985;
        ctx.strokeStyle = major
          ? isLight
            ? "rgba(8,145,178,0.38)"
            : "rgba(34,211,238,0.48)"
          : isLight
            ? "rgba(13,148,136,0.16)"
            : "rgba(52,211,153,0.2)";
        ctx.lineWidth = major ? 1.3 : 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
        ctx.stroke();
      }
      ctx.restore();

      // Segmented glowing tactical arcs
      ctx.save();
      ctx.rotate(-elapsed * 0.16 * rotBoost);
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k += 1) {
        const start = (k * Math.PI * 2) / 3;
        ctx.strokeStyle = isLight ? "rgba(13,148,136,0.3)" : "rgba(52,211,153,0.42)";
        ctx.beginPath();
        ctx.arc(0, 0, coreR * 0.74, start, start + 0.78);
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating inner holographic hexagon
      ctx.save();
      ctx.rotate(elapsed * 0.11 * rotBoost);
      const hexR = coreR * 0.56;
      ctx.strokeStyle = isLight ? "rgba(8,145,178,0.2)" : "rgba(34,211,238,0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let v = 0; v < 6; v += 1) {
        const ang = (v / 6) * Math.PI * 2;
        const hx = Math.cos(ang) * hexR;
        const hy = Math.sin(ang) * hexR;
        if (v === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      for (let v = 0; v < 6; v += 1) {
        const ang = (v / 6) * Math.PI * 2;
        ctx.fillStyle = isLight ? "rgba(13,148,136,0.48)" : "rgba(110,231,183,0.72)";
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * hexR, Math.sin(ang) * hexR, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();

      // 2. Flank Circuit Bus Data Streams & High-Speed Photon Packets
      for (let i = 0; i < circuits.length; i += 1) {
        const c = circuits[i];
        if (dt > 0) {
          c.progress = (c.progress + c.speed * dt * (1 + energyBoost * 1.1)) % 1;
        }
        const pts = c.pts.map(pt => ({
          x: pt.x * width + parX * 0.45,
          y: pt.y * height + parY * 0.45
        }));
        ctx.strokeStyle = isLight ? "rgba(13,148,136,0.16)" : "rgba(34,211,238,0.18)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k += 1) ctx.lineTo(pts[k].x, pts[k].y);
        ctx.stroke();

        // Terminal nodes
        ctx.fillStyle = isLight ? "rgba(13,148,136,0.34)" : "rgba(52,211,153,0.45)";
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, 2, 0, Math.PI * 2);
        ctx.arc(pts[pts.length - 1].x, pts[pts.length - 1].y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Compute total path length & packet position
        let totalLen = 0;
        const segLens = [];
        for (let k = 0; k < pts.length - 1; k += 1) {
          const l = Math.hypot(pts[k + 1].x - pts[k].x, pts[k + 1].y - pts[k].y);
          segLens.push(l);
          totalLen += l;
        }
        let distLeft = c.progress * totalLen;
        let pkX = pts[0].x;
        let pkY = pts[0].y;
        for (let k = 0; k < segLens.length; k += 1) {
          if (distLeft <= segLens[k] || k === segLens.length - 1) {
            const f = segLens[k] > 0 ? Math.min(1, distLeft / segLens[k]) : 0;
            pkX = pts[k].x + (pts[k + 1].x - pts[k].x) * f;
            pkY = pts[k].y + (pts[k + 1].y - pts[k].y) * f;
            break;
          }
          distLeft -= segLens[k];
        }
        const pRad = 6 + energyBoost * 2.5;
        const pg = ctx.createRadialGradient(pkX, pkY, 0, pkX, pkY, pRad);
        if (c.tone === "lime") {
          pg.addColorStop(0, isLight ? "rgba(101,163,13,0.9)" : "rgba(217,241,108,0.95)");
          pg.addColorStop(1, "rgba(163,230,53,0)");
        } else if (c.tone === "cyan") {
          pg.addColorStop(0, isLight ? "rgba(8,145,178,0.9)" : "rgba(103,232,249,0.95)");
          pg.addColorStop(1, "rgba(34,211,238,0)");
        } else {
          pg.addColorStop(0, isLight ? "rgba(13,148,136,0.9)" : "rgba(110,231,183,0.95)");
          pg.addColorStop(1, "rgba(16,185,129,0)");
        }
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(pkX, pkY, pRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Rising Holographic Telemetry Sparks
      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i];
        if (dt > 0) {
          sp.y -= sp.vy * dt * (1 + energyBoost * 0.9);
          if (sp.y < -0.04) {
            sp.y = 1.04;
            sp.x = rand();
          }
        }
        const sx = sp.x * width + parX * 0.55;
        const sy = sp.y * height + parY * 0.55;
        const flicker = 0.45 + 0.55 * Math.sin(elapsed * 2.6 + sp.phase);
        const edgeFade = Math.min(1, sp.y * 4, (1 - sp.y) * 4);
        const sa = Math.max(0, edgeFade * flicker * (isLight ? 0.42 : 0.72));
        ctx.fillStyle = sp.isGold
          ? isLight
            ? `rgba(101,163,13,${sa})`
            : `rgba(217,241,108,${sa})`
          : isLight
            ? `rgba(13,148,136,${sa})`
            : `rgba(52,211,153,${sa})`;
        const sz = sp.size;
        ctx.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz);
      }

      // 4. Peripheral Tactical Harmonic Telemetry Micro-Spectrum (bottom-left & bottom-right corners)
      if (width >= 540) {
        const barCount = 12;
        const barW = 3;
        const barGap = 4;
        const specW = barCount * (barW + barGap);
        const baseY = height - 26;
        for (const side of [-1, 1]) {
          const startX = side < 0 ? 24 : width - 24 - specW;
          for (let b = 0; b < barCount; b += 1) {
            const wave =
              0.24 +
              0.76 *
                Math.abs(
                  Math.sin(elapsed * (2.1 + energyBoost * 2.8) + b * 0.58 + (side > 0 ? 1.7 : 0)) *
                    Math.cos(elapsed * 0.85 + b * 0.31)
                );
            const h = 4 + wave * (14 + energyBoost * 10);
            const bx = startX + b * (barW + barGap);
            ctx.fillStyle =
              b % 4 === 0
                ? isLight
                  ? "rgba(101,163,13,0.42)"
                  : `rgba(217,241,108,${0.46 + energyBoost * 0.28})`
                : isLight
                  ? "rgba(13,148,136,0.34)"
                  : `rgba(52,211,153,${0.36 + energyBoost * 0.26})`;
            ctx.fillRect(bx, baseY - h, barW, h);
          }
          ctx.fillStyle = isLight ? "rgba(8,145,178,0.22)" : "rgba(34,211,238,0.24)";
          ctx.fillRect(startX, baseY + 3, specW - barGap, 1);
        }
      }

      ctx.restore();
    }

    function drawHexCell(cx, cy, r) {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        const hx = cx + Math.cos(a) * r;
        const hy = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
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

          // Illuminating hex lattice along the twin scan wavefronts
          const hexR = Math.max(24, Math.min(38, width * 0.032));
          const stepX = hexR * Math.sqrt(3);
          const stepY = hexR * 1.5;
          ctx.lineWidth = 1.05;
          for (let row = -1; row * stepY <= height + hexR; row += 1) {
            const hy = row * stepY;
            const dUp = Math.abs(hy - yUp);
            const dDown = Math.abs(hy - yDown);
            const dist = Math.min(dUp, dDown);
            if (dist > bandH) continue;
            const rowStrength = (1 - dist / bandH) * fade;
            const offsetX = row % 2 === 0 ? 0 : stepX * 0.5;
            for (let col = -1; col * stepX <= width + hexR; col += 1) {
              const hx = col * stepX + offsetX;
              const edgeBoost = 0.45 + 0.55 * Math.min(1, Math.abs(hx - cx) / (width * 0.48));
              const cellAlpha = rowStrength * edgeBoost * (isLight ? 0.24 : 0.42);
              if (cellAlpha <= 0.02) continue;
              ctx.strokeStyle = isLight ? `rgba(13,148,136,${cellAlpha})` : `rgba(34,211,238,${cellAlpha})`;
              drawHexCell(hx, hy, hexR - 1.5);
              ctx.stroke();
              if (cellAlpha > 0.22 && ((row * 7 + col * 13) & 3) === 0) {
                ctx.fillStyle = isLight ? `rgba(13,148,136,${cellAlpha * 0.24})` : `rgba(52,211,153,${cellAlpha * 0.22})`;
                ctx.fill();
              }
            }
          }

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

        // 3. 64 Radial Hyperspace Warp-Speed Light Streaks
        if (p < 0.62) {
          const wp = p / 0.62;
          const wFade = Math.sin(wp * Math.PI);
          for (let i = 0; i < transitionFx.rays.length; i += 1) {
            const ray = transitionFx.rays[i];
            const prog = easeOut3(Math.min(1, wp * ray.speed));
            const rHead = 28 + prog * maxR * ray.reach;
            const rTail = Math.max(12, rHead - ray.len * (1 - prog * 0.45));
            const x0 = cx + Math.cos(ray.ang) * rTail;
            const y0 = cy + Math.sin(ray.ang) * rTail;
            const x1 = cx + Math.cos(ray.ang) * rHead;
            const y1 = cy + Math.sin(ray.ang) * rHead;
            const rg = ctx.createLinearGradient(x0, y0, x1, y1);
            rg.addColorStop(0, "rgba(16,185,129,0)");
            rg.addColorStop(
              0.65,
              ray.accent
                ? isLight
                  ? `rgba(101,163,13,${0.42 * wFade})`
                  : `rgba(217,241,108,${0.62 * wFade})`
                : isLight
                  ? `rgba(8,145,178,${0.44 * wFade})`
                  : `rgba(34,211,238,${0.68 * wFade})`
            );
            rg.addColorStop(1, isLight ? `rgba(13,148,136,${0.68 * wFade})` : `rgba(236,253,245,${0.95 * wFade})`);
            ctx.strokeStyle = rg;
            ctx.lineWidth = ray.width;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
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
        // Starlight warp burst
        if (p < 0.64) {
          const wp = p / 0.64;
          const wFade = Math.sin(wp * Math.PI);
          for (let i = 0; i < transitionFx.rays.length; i += 1) {
            const ray = transitionFx.rays[i];
            const prog = easeOut3(Math.min(1, wp * ray.speed));
            const rHead = 24 + prog * maxR * ray.reach;
            const rTail = Math.max(10, rHead - ray.len * (1 - prog * 0.4));
            const x0 = cx + Math.cos(ray.ang) * rTail;
            const y0 = cy + Math.sin(ray.ang) * rTail;
            const x1 = cx + Math.cos(ray.ang) * rHead;
            const y1 = cy + Math.sin(ray.ang) * rHead;
            const rg = ctx.createLinearGradient(x0, y0, x1, y1);
            rg.addColorStop(0, "rgba(99,102,241,0)");
            rg.addColorStop(0.65, ray.accent ? `rgba(192,132,252,${0.62 * wFade})` : `rgba(96,165,250,${0.62 * wFade})`);
            rg.addColorStop(1, isLight ? `rgba(79,70,229,${0.65 * wFade})` : `rgba(238,242,255,${0.92 * wFade})`);
            ctx.strokeStyle = rg;
            ctx.lineWidth = ray.width;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
        }
      }

      // 5. Kinetic Energy Ember Sparks (both directions, mode-colored!)
      const drag = dt > 0 ? Math.exp(-2.8 * dt) : 1;
      for (let i = 0; i < transitionFx.embers.length; i += 1) {
        const em = transitionFx.embers[i];
        if (dt > 0) {
          em.x += em.vx * dt;
          em.y += em.vy * dt;
          em.vx *= drag;
          em.vy *= drag;
        }
        const ea = Math.max(0, (1 - p) * (0.55 + 0.45 * Math.sin(elapsed * 14 + em.phase)));
        if (ea <= 0.02) continue;
        if (isToTask) {
          ctx.fillStyle = em.accent
            ? isLight
              ? `rgba(101,163,13,${ea * 0.85})`
              : `rgba(217,241,108,${ea})`
            : isLight
              ? `rgba(13,148,136,${ea * 0.8})`
              : `rgba(103,232,249,${ea})`;
        } else {
          ctx.fillStyle = em.accent
            ? isLight
              ? `rgba(124,58,237,${ea * 0.85})`
              : `rgba(216,180,254,${ea})`
            : isLight
              ? `rgba(2,132,199,${ea * 0.8})`
              : `rgba(186,230,253,${ea})`;
        }
        const sz = em.size * (0.45 + 0.55 * (1 - p));
        ctx.save();
        ctx.translate(em.x, em.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
        ctx.restore();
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

      ctx.clearRect(0, 0, width, height);
      drawChatCosmos(1 - modeMix, isLight, dt);
      drawTaskCommand(modeMix, isLight, dt);
      drawTransitionFx(isLight, dt);
    }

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
      // Cap Balanced battery-saver mode to ~30 FPS (cuts GPU/power draw in half while staying silky)
      if (bgQualityPreference === "balanced" && lastTs && ts - lastTs < 32) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      if (pointerDirty) {
        pointerDirty = false;
        cursorScreenX = pointerX - mainRectLeft;
        cursorScreenY = pointerY - mainRectTop;
        targetPx = Math.max(-0.5, Math.min(0.5, cursorScreenX / mainRectWidth - 0.5));
        targetPy = Math.max(-0.5, Math.min(0.5, cursorScreenY / mainRectHeight - 0.5));
      }
      const dt = lastTs ? Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;
      drawFrame(dt);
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
      transitionFx.rays = Array.from({ length: rayCount }, (_, i) => ({
        ang: (i / rayCount) * Math.PI * 2 + (rand() - 0.5) * 0.07,
        speed: 0.92 + rand() * 0.65,
        reach: 0.72 + rand() * 0.48,
        len: 44 + rand() * 96,
        width: 0.9 + rand() * 1.65,
        accent: rand() > 0.72
      }));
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

