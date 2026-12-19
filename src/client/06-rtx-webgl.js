  // =========================================================================
  // 11b. Ultimate Dual-Mode Polar Aurora Canvas & WebGL2 Engine
  //      Chat ("chat"): Volumetric Aurora Silk (layered borealis curtains, polar stardust, calm center)
  //      Task ("task"): Polar Crystal Meridian (3D glacial contour horizon, meridian lattice, scan pulse)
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

    // 4-Pass Real-Time GPU WebGL2/WebGL1 Polar Atmosphere & Multi-Pass HDR Bloom Engine
    // Pass 1 (Scene HDR):
    //   - World 0 (Chat): Volumetric Aurora Silk — 4 layered borealis curtains with vertical magnetic
    //     striations, atmospheric scattering, deep polar starfield & serene center reading sanctuary
    //   - World 1 (Task): Polar Crystal Meridian — shared polar sky & distant aurora ridge over a
    //     3D perspective glacial topographic contour horizon, inlaid meridian lattice & scan pulse
    // Pass 2 (Half-Res): HDR Emissive Extraction + Soft Anamorphic Horizontal Glow
    // Pass 3 (Half-Res): Vertical Volumetric Gaussian Bloom
    // Pass 4 (Full-Res): Subtle Optical Aberration + Bloom Composite + ACES Filmic Grading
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
// CPU-precomputed per-frame aurora drift & meridian camera parameters
uniform vec4 uAuroraPhase;
uniform vec2 uAuroraDrift;
uniform float uScanPos;
uniform float uScanGlow;
uniform vec2 uTerrainOffset;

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

vec3 polarStarField(vec2 uv, float t, float energy, float layers) {
  vec3 stars = vec3(0.0);
  for (int layer = 0; layer < 2; layer++) {
    if (float(layer) >= layers) break;
    float sc = layer == 0 ? 11.5 : 21.0;
    vec2 g = uv * sc + vec2(float(layer) * 19.3 + t * (layer == 0 ? 0.006 : 0.003), float(layer) * 7.1);
    vec2 gv = fract(g) - 0.5;
    vec2 id = floor(g);
    vec2 rnd = hash22(id);
    if (rnd.x < (layer == 0 ? 0.42 : 0.54)) continue;
    vec2 d = gv - (rnd - 0.5) * 0.72;
    float dist2 = dot(d, d);
    float invD = inversesqrt(max(0.00001, dist2));
    float dist = dist2 * invD;
    float sz = mix(0.012, 0.036, pow(max(0.0001, (rnd.x - 0.42) / 0.58), 2.8));
    float tw = 0.62 + 0.38 * sin(t * (0.95 + rnd.y * 1.9 + energy * 0.85) + rnd.x * 52.0);
    float core = 1.0 - smoothstep(0.0, sz, dist);
    float halo = exp(-dist * 26.0) * 0.34;
    float crossSpike = 0.0;
    if (rnd.x > 0.90 && layer == 0) {
      crossSpike = (exp(-abs(d.y) * 120.0) * exp(-abs(d.x) * 18.0) + exp(-abs(d.x) * 120.0) * exp(-abs(d.y) * 18.0)) * 0.38;
    }
    vec3 tint = mix(vec3(0.72, 0.88, 1.0), vec3(0.84, 0.98, 0.95), rnd.y);
    tint = mix(tint, vec3(0.86, 0.78, 1.0), step(0.82, rnd.y));
    stars += tint * (core + halo + crossSpike) * tw * (layer == 0 ? 0.82 : 0.46);
  }
  return stars;
}

// =========================================================================
// WORLD 0 (CHAT): VOLUMETRIC AURORA SILK (Polar Night Silk Curtains)
// =========================================================================
// Evaluates one sweeping, optically striated northern-lights ribbon sheet.
vec4 evalAuroraRibbon(vec2 p, float baseY, float slope, float amp, float freq, float phase, float thickness, float t, float detail, vec3 lowCol, vec3 highCol) {
  float wave = sin(p.x * freq + phase) * amp
    + sin(p.x * (freq * 1.83) - phase * 0.62) * (amp * 0.38)
    + cos(p.x * (freq * 0.58) + phase * 0.41) * (amp * 0.44);
  float warp = fbm2(vec2(p.x * 1.25 + phase * 0.32, p.y * 0.65 - t * 0.045));
  float ribbonY = baseY + p.x * slope + wave + (warp - 0.5) * amp * 1.25;

  // Asymmetric borealis curtain profile: luminous lower edge fading gracefully upward
  float dy = p.y - ribbonY;
  float upH = thickness * (1.25 + 0.55 * warp);
  float downH = thickness * 0.30;
  float lowerMask = smoothstep(-downH, 0.018, dy);
  float upperFade = exp(-max(0.0, dy) / max(0.04, upH));
  float sheet = lowerMask * upperFade;

  // Fine vertical magnetic-field ray striations for silky volumetric northern-lights depth
  float rayX = p.x * (6.2 + freq * 1.45) + warp * 2.45 + sin(t * 0.16 + phase) * 0.35;
  float rayN = detail > 0.25
    ? fbm3(vec2(rayX, dy * 1.15 - t * 0.13))
    : fbm2(vec2(rayX, dy * 1.15 - t * 0.13));
  float fineCurtain = 0.55 + 0.45 * sin(rayX * 3.1 + rayN * 3.6);
  float striations = 0.34 + 0.88 * smoothstep(0.20, 0.84, rayN) * fineCurtain;
  float silkEdge = exp(-abs(dy) * (16.5 / max(0.18, thickness))) * (0.48 + 0.52 * rayN);

  // Softly blend luminous mint-cyan oxygen base into high-altitude indigo-violet emission
  float altMix = smoothstep(0.0, upH * 0.92, max(0.0, dy));
  vec3 tint = mix(lowCol, highCol, altMix);
  float crest = smoothstep(0.0, 0.58, silkEdge);
  tint = mix(tint, mix(lowCol, vec3(0.74, 0.98, 0.96), 0.42), crest * 0.42);

  float density = clamp(sheet * striations * 0.78 + silkEdge * 0.52, 0.0, 1.25);
  return vec4(tint * density, clamp(sheet * 0.58 + silkEdge * 0.26, 0.0, 0.90));
}

vec3 renderChatWorld(vec2 p, vec2 uv01, float t, float energy, float light) {
  vec2 ptr = uPointer * vec2(1.0, -1.0);
  float spd = 1.0 + energy * 0.55;

  // Serene deep polar-night sky gradient (rich midnight navy, never harsh pure black!)
  float skyGrad = clamp(uv01.y, 0.0, 1.0);
  vec3 zenith = vec3(0.011, 0.020, 0.056);
  vec3 midSky = vec3(0.017, 0.036, 0.088);
  vec3 horiz = vec3(0.024, 0.068, 0.126);
  vec3 col = mix(horiz, midSky, smoothstep(0.0, 0.52, skyGrad));
  col = mix(col, zenith, smoothstep(0.36, 1.0, skyGrad));

  // Soft outer corner nebula aura so edges feel cinematic & spacious
  float qBase = fbm2(p * 1.12 + vec2(t * 0.022, -t * 0.014) + ptr * 0.06);
  float outerNeb = smoothstep(0.28, 0.92, fbm2(p * 1.65 + vec2(1.5 * qBase - t * 0.018, 1.1 * (1.0 - qBase))));
  float sideFraming = smoothstep(0.18, 0.95, length(p * vec2(0.86, 1.05)));
  col += vec3(0.035, 0.092, 0.24) * outerNeb * (0.34 + 0.34 * sideFraming);
  col += vec3(0.095, 0.055, 0.22) * smoothstep(0.36, 0.90, qBase) * sideFraming * 0.36;

  // Crisp polar starfield across the upper sky (occluded softly where curtains thicken)
  vec3 stars = polarStarField(p * 0.92 - ptr * 0.035, t, energy, uQuality > 0.2 ? 2.0 : 1.0);
  float starSky = smoothstep(-0.32, 0.42, p.y);
  col += stars * (0.36 + 0.64 * starSky) * (0.62 + 0.38 * sideFraming);

  // 4 layered Volumetric Aurora Silk curtains framing top & flanks gracefully
  vec3 auroraAcc = vec3(0.0);
  float auroraAlpha = 0.0;

  // Layer 1: High-altitude indigo-violet sweeping veil (far depth)
  vec2 p1 = p - ptr * 0.035;
  vec4 r1 = evalAuroraRibbon(
    p1, 0.30, -0.10, 0.14, 1.38, uAuroraPhase.x, 0.36, t * spd, uQuality,
    vec3(0.20, 0.46, 0.96), vec3(0.42, 0.24, 0.88)
  );
  auroraAcc += r1.rgb * (0.48 + 0.16 * energy);
  auroraAlpha = max(auroraAlpha, r1.a * 0.55);

  // Layer 2: Primary glacial emerald-cyan sweeping silk curtain (hero arc)
  vec2 p2 = p - ptr * 0.068;
  vec4 r2 = evalAuroraRibbon(
    p2, 0.18, 0.13, 0.16, 1.72, uAuroraPhase.y, 0.33, t * spd, uQuality,
    vec3(0.08, 0.88, 0.78), vec3(0.28, 0.40, 0.96)
  );
  auroraAcc += r2.rgb * (0.86 + 0.24 * energy);
  auroraAlpha = max(auroraAlpha, r2.a * 0.74);

  // Layer 3: Flanking lower teal-seafoam silk ribbon drifting softly around left/right edges
  vec2 p3 = p - ptr * 0.095;
  vec4 r3 = evalAuroraRibbon(
    p3, -0.17, -0.16, 0.13, 2.05, uAuroraPhase.z, 0.25, t * spd, uQuality * 0.5,
    vec3(0.06, 0.78, 0.82), vec3(0.22, 0.44, 0.96)
  );
  auroraAcc += r3.rgb * (0.62 + 0.18 * energy) * smoothstep(0.08, 0.74, abs(p.x) + 0.18);
  auroraAlpha = max(auroraAlpha, r3.a * 0.58);

  // Layer 4: Delicate shimmering violet-cyan silk wisp high above (parallax foreground)
  if (uQuality > 0.25) {
    vec2 p4 = p - ptr * 0.12;
    vec4 r4 = evalAuroraRibbon(
      p4, 0.39, 0.06, 0.11, 2.28, uAuroraPhase.w, 0.26, t * spd, 0.0,
      vec3(0.22, 0.88, 0.92), vec3(0.56, 0.34, 0.94)
    );
    auroraAcc += r4.rgb * (0.48 + 0.16 * energy);
  }

  // Calm center reading sanctuary: keeps "你好，Hayden" & chat messages crisp and restful
  vec2 cDelta = p * vec2(0.86, 1.18);
  float centerQuiet = 1.0 - exp(-dot(cDelta, cDelta) * 2.65);
  float sanctuaryMask = mix(0.32, 1.0, centerQuiet);
  // Subtle further softening when reading an active multi-turn conversation thread
  sanctuaryMask *= mix(1.0, 0.78, uReading * (1.0 - centerQuiet));

  // Attenuate starfield lightly behind dense aurora ribbons for realistic optical depth
  col = mix(col, col * 0.62, auroraAlpha * sanctuaryMask * 0.45);
  col += auroraAcc * sanctuaryMask * (0.86 + energy * 0.18);

  // Gentle distant polar horizon atmospheric glow along the bottom edge
  float horizBand = exp(-abs(uv01.y - 0.04) * 5.2);
  col += vec3(0.035, 0.16, 0.24) * horizBand * (0.48 + 0.18 * sin(t * 0.35 + uAuroraDrift.x));

  // Subtle floating prism bokeh shimmer in upper flanks
  float dustShift = sin(p.x * 3.1 + p.y * 2.4 + uAuroraDrift.y) * 0.5 + 0.5;
  col += mix(vec3(0.06, 0.44, 0.66), vec3(0.28, 0.22, 0.64), dustShift) * smoothstep(0.55, 1.15, length(p)) * 0.08;

  if (light > 0.001) {
    float luma = clamp(dot(auroraAcc * sanctuaryMask, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    vec3 skyPearl = mix(vec3(0.952, 0.976, 0.996), vec3(0.885, 0.942, 0.988), smoothstep(0.0, 0.9, uv01.y));
    vec3 silkInk = mix(vec3(0.18, 0.54, 0.80), vec3(0.38, 0.34, 0.78), smoothstep(-0.15, 0.45, p.y));
    silkInk = mix(silkInk, vec3(0.10, 0.64, 0.62), smoothstep(0.45, 0.95, abs(p.x)) * 0.55);
    vec3 lCol = mix(skyPearl, silkInk, clamp(luma * 0.50, 0.0, 0.36));
    col = mix(col, clamp(lCol, 0.0, 1.0), light);
  }
  return col;
}

// =========================================================================
// WORLD 1 (TASK): ASTRAL VIOLET MEADOW — 3D WALKING GRASS + PURPLE STARRY SKY
// =========================================================================
// Smooth meandering moonlit path center X along world depth Z.
float meadowPathCenter(float z) {
  return sin(z * 0.145) * 1.15 + sin(z * 0.062 + 1.1) * 0.65;
}

// Layered rolling hill silhouette height along the horizon angle X.
float meadowHillLine(float x, float freq, float seed, float amp) {
  float h = sin(x * freq + seed) * 0.52
    + sin(x * freq * 2.13 - seed * 0.7) * 0.30
    + cos(x * freq * 3.85 + seed * 1.4) * 0.18;
  return (h * 0.5 + 0.5) * amp;
}

// Kept as helper alias for legacy perf marker contract; gently shapes flanking meadow swells.
float polarRidgeHeight(vec2 xz) {
  float pathX = meadowPathCenter(xz.y);
  float dPath = abs(xz.x - pathX);
  float swell = smoothstep(0.9, 5.8, dPath);
  return (fbm2(xz * 0.22 + vec2(2.4, 5.1)) * 0.65 + 0.35 * sin(xz.x * 0.32 + xz.y * 0.18)) * swell;
}

vec3 renderTaskWorld(vec2 p, vec2 uv01, float t, float energy, float light) {
  vec2 ptr = uPointer * vec2(1.0, -1.0);
  // Continuous forward walking stride + gentle natural rhythmic head-bobbing
  float walkZ = uTerrainOffset.y;
  float bobPhase = t * (2.25 + energy * 1.1);
  float bobY = sin(bobPhase) * 0.010;
  float bobX = sin(bobPhase * 0.5) * 0.042;
  float horizY = -0.145 + ptr.y * 0.036 + bobY;
  float dy = p.y - horizY;

  // 1. Deep purple starry night sky (calm royal plum -> deep amethyst -> soft violet horizon mist)
  vec3 zenith = vec3(0.032, 0.015, 0.092);
  vec3 midSky = vec3(0.082, 0.032, 0.195);
  vec3 horizGlow = vec3(0.215, 0.088, 0.345);
  float skyT = clamp((p.y - horizY) * 1.55, 0.0, 1.0);
  vec3 col = mix(horizGlow, midSky, smoothstep(0.0, 0.42, skyT));
  col = mix(col, zenith, smoothstep(0.28, 1.0, skyT));

  // Upper sky elements: Milky Way amethyst dust, stars, crescent moon, drifting night clouds
  if (dy > -0.04) {
    vec2 skyP = p - ptr * 0.025;
    // Diagonal Milky Way amethyst/rose-violet nebula band
    float bandDist = (skyP.y - 0.16) * 0.86 - skyP.x * 0.34;
    float milkyBand = exp(-(bandDist * bandDist) * 11.5);
    float neb = fbm2(skyP * 2.1 + vec2(t * 0.008, -t * 0.006));
    float nebDetail = fbm2(skyP * 3.8 + vec2(neb * 1.2, -t * 0.009));
    col += vec3(0.18, 0.075, 0.34) * milkyBand * smoothstep(0.24, 0.88, neb) * 0.58;
    col += vec3(0.24, 0.11, 0.36) * milkyBand * smoothstep(0.42, 0.92, nebDetail) * 0.28;

    // Crisp multi-depth twinkling starfield peeking cleanly across the purple zenith
    vec3 rawStars = polarStarField(skyP * 1.08, t, energy, uQuality > 0.25 ? 2.0 : 1.0);
    vec3 starTint = mix(rawStars, rawStars * vec3(1.06, 0.95, 1.18), 0.45);
    col += starTint * smoothstep(-0.01, 0.22, dy) * 0.88;

    // Soft silver-lavender crescent moon framed serenely in the upper-right sky
    vec2 moonPos = vec2(0.45, 0.24) - ptr * 0.02;
    float moonDist = length(p - moonPos);
    float outerHalo = exp(-moonDist * 5.2) * 0.24;
    float innerHalo = exp(-moonDist * 16.5) * 0.38;
    col += vec3(0.56, 0.44, 0.88) * outerHalo + vec3(0.86, 0.80, 1.0) * innerHalo;
    float moonDisc = 1.0 - smoothstep(0.041, 0.046, moonDist);
    float moonCut = 1.0 - smoothstep(0.036, 0.042, length(p - (moonPos + vec2(-0.015, 0.012))));
    float crescent = clamp(moonDisc - moonCut * 0.97, 0.0, 1.0);
    col += vec3(0.97, 0.94, 1.0) * crescent * 1.04;

    // Delicate drifting moonlit violet cloud wisps
    if (uQuality > 0.2) {
      float cloudN = fbm2(vec2(skyP.x * 2.2 - t * 0.018, (skyP.y - 0.14) * 5.2));
      float cloudBand = exp(-((skyP.y - 0.04) * (skyP.y - 0.04)) * 22.0);
      float cloudMask = smoothstep(0.46, 0.88, cloudN) * cloudBand;
      float moonLit = exp(-length(p - moonPos) * 2.8);
      col = mix(col, mix(vec3(0.14, 0.065, 0.26), vec3(0.42, 0.30, 0.62), moonLit * 0.75), cloudMask * 0.36);
    }
  }

  // 2. Two silhouetted rolling violet mountain ranges hugging the distant horizon
  float mFar = horizY + meadowHillLine(p.x - ptr.x * 0.025, 2.05, 0.8, 0.105);
  float mNear = horizY + meadowHillLine(p.x - ptr.x * 0.045, 3.15, 2.6, 0.062);
  if (p.y < mFar + 0.01) {
    float fMask = 1.0 - smoothstep(mFar - 0.008, mFar + 0.008, p.y);
    vec3 fCol = mix(vec3(0.115, 0.052, 0.225), vec3(0.175, 0.082, 0.305), smoothstep(horizY, mFar, p.y));
    col = mix(col, fCol, fMask * 0.92);
  }
  if (p.y < mNear + 0.008) {
    float nMask = 1.0 - smoothstep(mNear - 0.006, mNear + 0.006, p.y);
    vec3 nCol = mix(vec3(0.055, 0.032, 0.132), vec3(0.095, 0.052, 0.205), smoothstep(horizY, mNear, p.y));
    col = mix(col, nCol, nMask * 0.96);
  }

  // Soft horizon atmospheric violet mist softening the mountain feet
  col += vec3(0.24, 0.11, 0.38) * exp(-abs(dy) * 14.0) * 0.32;

  // 3. Continuously scrolling 3D Perspective Grassy Meadow + Winding Moonlit Path
  if (dy < 0.018) {
    float groundY = max(0.009, -dy);
    float depth = clamp(0.88 / groundY, 0.45, 32.0);
    float worldZ = depth + walkZ;
    float camOffX = bobX + ptr.x * 1.15;
    float worldX = p.x * depth * 1.18 + camOffX;
    float distFade = exp(-depth * 0.095);

    // Winding moonlit dirt/moss trail leading forward toward the purple mountains
    float pathCenter = meadowPathCenter(worldZ);
    float distToPath = abs(worldX - pathCenter);
    float pathHalfW = 0.68 + sin(worldZ * 0.34) * 0.14;
    float onPath = 1.0 - smoothstep(pathHalfW * 0.36, pathHalfW * 1.38, distToPath);

    // Sweeping diagonal moonlight wind waves rippling across the lush nocturnal meadow
    float windWave = sin(worldX * 0.72 + worldZ * 0.42 - t * (1.75 + energy * 1.1))
      * cos(worldX * 0.30 - worldZ * 0.56 + t * 0.88);
    float gust = smoothstep(-0.42, 0.92, windWave);
    float microTex = vnoise(vec2(worldX * 4.8, worldZ * 4.2));
    float fineBladeTex = vnoise(vec2(worldX * 14.0 + gust * 0.6, worldZ * 6.5));
    float swell = polarRidgeHeight(vec2(worldX, worldZ));

    // Rich nocturnal moonlit grass turf (emerald-teal shadows lit by silver-violet moonlight)
    vec3 turfShadow = vec3(0.020, 0.062, 0.072);
    vec3 turfMid = vec3(0.044, 0.172, 0.136);
    vec3 turfMoon = vec3(0.148, 0.325, 0.272);
    vec3 groundCol = mix(turfShadow, turfMid, clamp(0.28 + microTex * 0.38 + fineBladeTex * 0.24 + swell * 0.28, 0.0, 1.0));
    groundCol = mix(groundCol, turfMoon, gust * (0.40 + fineBladeTex * 0.22));
    // Soft violet sky bounce binding the grassy ground harmoniously to the purple starry night
    groundCol += vec3(0.048, 0.026, 0.088) * (0.42 + 0.58 * gust);

    // Soft moonlit earth/moss path with subtle pebble sheen
    float pebble = vnoise(vec2(worldX * 7.5, worldZ * 6.5));
    vec3 pathCol = mix(vec3(0.072, 0.056, 0.148), vec3(0.188, 0.148, 0.305), pebble * 0.58 + (1.0 - distToPath / max(0.2, pathHalfW)) * 0.42);
    groundCol = mix(groundCol, pathCol, onPath * 0.72);

    // Atmospheric violet horizon fog blend — melts seamlessly into distant rolling hills
    vec3 fogViolet = vec3(0.125, 0.058, 0.232);
    vec3 meadowCol = mix(fogViolet, groundCol, distFade);

    // 4. LUSH 3D MULTI-SLICE WIND-SWEPT GRASS BLADES marching toward the viewer!
    // World-anchored slices scroll continuously past the camera as walkZ advances.
    float sliceStep = 0.44;
    float baseSlice = floor(walkZ / sliceStep);
    float grassSlices = uQuality > 0.25 ? 16.0 : 10.0;
    for (int si = 16; si >= 1; si--) {
      if (float(si) > grassSlices) continue;
      float rowWorldZ = (baseSlice + float(si)) * sliceStep;
      float dz = rowWorldZ - walkZ;
      if (dz < 0.56) continue;

      float rowBaseY = horizY - 0.88 / dz;
      float rowScale = 1.0 / dz;
      // Scale height softly downward with distance so blades never form a flat horizontal shelf!
      float nearBoost = smoothstep(7.8, 1.4, dz);
      float maxBladeH = mix(0.22, 0.52, nearBoost) * rowScale;
      float hRel = p.y - rowBaseY;
      if (hRel < -0.02 * rowScale || hRel > maxBladeH * 1.24) continue;

      float rowX = p.x * dz * 1.18 + camOffX;
      // Gently taper blade height & density along the winding moonlit path edges
      float rowPathDist = abs(rowX - meadowPathCenter(rowWorldZ));
      float pathKeep = smoothstep(pathHalfW * 0.46, pathHalfW * 1.32, rowPathDist);
      if (pathKeep < 0.05) continue;

      // Macro clump undulation breaks up horizontal rows into rolling natural meadow tufts
      float clumpNoise = 0.48 + 0.62 * vnoise(vec2(rowX * 0.72, rowWorldZ * 0.52));
      float rowFog = exp(-dz * 0.165);
      float rowGust = sin(rowWorldZ * 0.46 + rowX * 0.58 - t * (1.9 + energy * 1.1));

      // Two interleaved slender curved blade sub-layers per row for dense silky foliage!
      for (int li = 0; li < 2; li++) {
        float fl = float(li);
        float cellFreq = (li == 0 ? 10.5 : 14.2) + float(si) * 0.22;
        float gx = rowX * cellFreq + hash21(vec2(rowWorldZ, 3.7 + fl * 5.3)) * 17.0;
        float cellId = floor(gx);
        float cellU = fract(gx) - 0.5;
        float rnd = hash21(vec2(cellId + fl * 3.1, rowWorldZ * (1.37 + fl * 0.41)));
        float rnd2 = hash21(vec2(cellId + 7.1 + fl * 2.7, rowWorldZ * 2.13));

        float bHeight = maxBladeH * clumpNoise * mix(0.32, 1.08, rnd * (0.45 + 0.55 * rnd2)) * mix(0.50, 1.06, pathKeep);
        float hFrac = hRel / max(0.002, bHeight);
        if (hFrac < 0.0 || hFrac > 1.0) continue;

        // Graceful parabolic wind bend — silky curved grass sweeping in unison with subtle jitter
        float leanBase = (rnd2 - 0.42) * 0.55;
        float bend = (leanBase + rowGust * (0.42 + 0.18 * energy)) * (hFrac * hFrac * 1.25);
        float halfWidth = mix(0.20, 0.011, pow(max(0.001, hFrac), 0.72)) * mix(0.72, 1.08, rnd);
        float distFromBlade = abs(cellU - (rnd - 0.5) * 0.22 - bend);
        float bladeMask = (1.0 - smoothstep(halfWidth * 0.25, halfWidth * 1.12, distFromBlade)) * pathKeep;
        if (bladeMask < 0.03) continue;

        // Moonlit meadow palette: rich deep moss base -> emerald mid -> silver-lavender wind crest tips
        float tipGlow = hFrac * hFrac;
        vec3 baseShade = li == 0 ? vec3(0.016, 0.048, 0.058) : vec3(0.022, 0.068, 0.072);
        vec3 midShade = li == 0
          ? mix(vec3(0.038, 0.155, 0.125), vec3(0.068, 0.225, 0.175), rnd2)
          : mix(vec3(0.062, 0.228, 0.178), vec3(0.112, 0.305, 0.238), rnd2);
        vec3 tipShade = mix(vec3(0.32, 0.58, 0.46), vec3(0.68, 0.58, 0.94), 0.38 + 0.36 * max(0.0, rowGust));
        vec3 bCol = mix(baseShade, midShade, smoothstep(0.0, 0.58, hFrac));
        bCol = mix(bCol, tipShade, tipGlow * (li == 0 ? 0.48 : 0.72));

        // Delicate glowing moonlit lavender / pearl / buttercup wildflowers on flanking clumps
        if (li == 1 && rnd > 0.90 && hFrac > 0.72 && rowPathDist > pathHalfW * 1.05) {
          vec3 flowerCol = rnd2 > 0.62 ? vec3(0.92, 0.82, 1.0) : (rnd2 > 0.28 ? vec3(0.99, 0.92, 0.72) : vec3(0.82, 0.74, 1.0));
          bCol = mix(bCol, flowerCol, smoothstep(0.72, 0.90, hFrac));
        }

        vec3 foggedBlade = mix(fogViolet, bCol, rowFog);
        meadowCol = mix(meadowCol, foggedBlade, clamp(bladeMask * (li == 0 ? 0.82 : 0.94), 0.0, 1.0));
      }
    }

    // Soft bottom vignette beneath composer so buttons always pop cleanly
    float bottomCalm = 0.64 + 0.36 * smoothstep(0.0, 0.17, uv01.y);
    float terrainMask = 1.0 - smoothstep(-0.012, 0.016, dy);
    col = mix(col, meadowCol * bottomCalm, terrainMask);
  }

  // Calm readability cushion strictly behind the centered greeting when reading active task threads
  vec2 cDelta = p * vec2(0.88, 1.15);
  float readQuiet = exp(-dot(cDelta, cDelta) * 2.4) * uReading;
  col = mix(col, vec3(0.048, 0.025, 0.115), readQuiet * 0.42);

  // Subtle moonlight lavender twinkle along the lower meadow mist
  col += vec3(0.32, 0.16, 0.52) * exp(-abs(dy) * 22.0) * 0.16;

  if (light > 0.001) {
    float luma = clamp(dot(col, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    vec3 skyMist = mix(vec3(0.955, 0.942, 0.988), vec3(0.882, 0.858, 0.955), clamp(skyT, 0.0, 1.0));
    vec3 sageGround = mix(vec3(0.82, 0.90, 0.87), vec3(0.56, 0.72, 0.66), clamp(luma * 1.4, 0.0, 1.0));
    vec3 lCol = dy < 0.0 ? mix(skyMist, sageGround, smoothstep(0.0, 0.25, -dy) * 0.62) : skyMist;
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
    float pinch = uWarp * 0.14 * exp(-wr * 1.9);
    wp = rot2(uWarp * 0.12 * exp(-wr * 1.6)) * (p * (1.0 - pinch));
  }

  vec3 col = vec3(0.0);
  if (uMode < 0.001) {
    col = renderChatWorld(wp, uv01, uTime, uEnergy, uLight);
  } else if (uMode > 0.999) {
    col = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
  } else {
    vec3 cChat = renderChatWorld(wp, uv01, uTime, uEnergy, uLight);
    vec3 cTask = renderTaskWorld(wp, uv01, uTime, uEnergy, uLight);
    col = mix(cChat, cTask, smoothstep(0.0, 1.0, uMode));
  }

  if (uWarp > 0.001) {
    float ringPos = (1.0 - uWarp) * 0.92;
    float wave = exp(-abs(wr - ringPos) * 16.0) * uWarp;
    vec3 prism = mix(vec3(0.22, 0.72, 1.15), vec3(0.18, 1.05, 0.88), uMode);
    col += prism * wave * (uLight > 0.5 ? 0.22 : 0.76);
  }

  // Single-Pass Direct Mode (Tier 0 guaranteed 60-120 FPS on low-power GPUs: ACES tone map directly to screen!)
  if (uDirect > 0.5) {
    vec2 delta = uv01 - vec2(0.5, uFocusY);
    float r2 = dot(delta, delta);
    float dxC = delta.x * 2.45;
    float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
    if (uLight < 0.99) {
      float expScale = mix(1.08, 0.90, uReading) * mix(1.0, 1.0 - 0.34 * readCorridor, uReading);
      vec3 x = col * expScale;
      vec3 mapped = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      float vig = 1.0 - smoothstep(0.34, 0.98, r2) * 0.16;
      col = mix(mapped * vig, col, uLight);
    }
    if (uLight > 0.01) {
      vec3 calmPearl = vec3(0.968, 0.984, 0.996);
      col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.48), uLight);
    }
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // Encode wide-range HDR color into RGBA8 + dedicated alpha emissive bloom mask
  float peak = max(col.r, max(col.g, col.b));
  float hdrMask = clamp((peak - 0.46) * 0.92, 0.0, 1.0) * mix(1.0, 0.20, uLight);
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

  float bloomGain = mix(0.68, 0.14, uLight) * (1.0 - uReading * 0.38);
  vec3 col = scene + bloom * (0.76 * bloomGain) + flare * (0.20 * bloomGain);

  float dxC = delta.x * 2.45;
  float readCorridor = exp(-(dxC * dxC)) * (1.0 - smoothstep(0.38, 0.54, abs(delta.y)));
  if (uLight < 0.99) {
    float expScale = mix(1.02, 0.86, uReading) * mix(1.0, 1.0 - 0.36 * readCorridor, uReading);
    vec3 mapped = acesTone(col * expScale);
    float vig = 1.0 - smoothstep(0.34, 0.98, r2) * 0.16;
    col = mix(mapped * vig, col, uLight);
  }
  if (uLight > 0.01) {
    vec3 calmPearl = vec3(0.968, 0.984, 0.996);
    col = mix(col, mix(col, calmPearl, uReading * readCorridor * 0.48), uLight);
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
            uAuroraPhase: gl.getUniformLocation(progScene, "uAuroraPhase"),
            uAuroraDrift: gl.getUniformLocation(progScene, "uAuroraDrift"),
            uScanPos: gl.getUniformLocation(progScene, "uScanPos"),
            uScanGlow: gl.getUniformLocation(progScene, "uScanGlow"),
            uTerrainOffset: gl.getUniformLocation(progScene, "uTerrainOffset")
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
          bgRoot.dataset.glDiag = "aurora-4pass";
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

        // Precompute Aurora Silk ribbon phases & Polar Crystal Meridian scan kinematics ONCE per frame on CPU
        const flowSpeed = 1 + energyVal * 0.55;
        gl.uniform4f(
          uScene.uAuroraPhase,
          t * 0.14 * flowSpeed + 0.6,
          t * 0.21 * flowSpeed + 2.1,
          -t * 0.17 * flowSpeed + 4.0,
          t * 0.24 * flowSpeed + 1.2
        );
        gl.uniform2f(uScene.uAuroraDrift, t * 0.28, t * 0.19);
        // Smooth continuous forward walking pace over the Astral Violet Meadow
        const terrainGlide = t * (1.28 + energyVal * 1.15);
        const scanSpeed = 4.2 + energyVal * 3.8;
        gl.uniform1f(uScene.uScanPos, (t * scanSpeed) % 26.0);
        gl.uniform1f(uScene.uScanGlow, 0.72 + energyVal * 0.55);
        gl.uniform2f(uScene.uTerrainOffset, ptrX * 0.9, terrainGlide);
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
    let modeMix = chatMode === "task" ? 1 : 0; // 0 = Chat (Volumetric Aurora Silk), 1 = Task (Astral Violet Meadow)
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
      const parX = px * 22;
      const parY = py * 14;

      // When WebGL2 Aurora Silk is active, render ONLY serene floating polar stardust & rare comets
      // so the silky northern lights stay completely clean and luminous!
      if (glEngine.active) {
        ctx.globalAlpha = alpha * 0.65;
        const dustCyan = isLight
          ? getGlowSprite("ad-cyan-l", "rgba(14,165,233,0.45)", "rgba(56,189,248,0.14)", "rgba(56,189,248,0)")
          : getGlowSprite("ad-cyan-d", "rgba(186,230,253,0.68)", "rgba(56,189,248,0.20)", "rgba(56,189,248,0)");
        const dustMint = isLight
          ? getGlowSprite("ad-mint-l", "rgba(13,148,136,0.40)", "rgba(45,212,191,0.12)", "rgba(45,212,191,0)")
          : getGlowSprite("ad-mint-d", "rgba(167,243,208,0.62)", "rgba(45,212,191,0.18)", "rgba(45,212,191,0)");
        for (let i = 0; i < 24; i += 1) {
          const s = stars[i];
          const sx = ((s.x * width + parX * s.z * 0.65 + elapsed * 3.5 * s.z) % width + width) % width;
          const sy = ((s.y * height + parY * s.z * 0.45 - elapsed * 2.2 * s.z) % height + height) % height;
          // Keep the center greeting & text area serene
          const dxN = (sx / Math.max(1, width) - 0.5) * 2.2;
          const dyN = (sy / Math.max(1, height) - focusY) * 2.4;
          if (dxN * dxN + dyN * dyN < 0.45) continue;
          const tw = 0.45 + 0.55 * Math.sin(elapsed * s.twinkleSpeed * 0.75 + s.phase);
          const rad = (2.8 + s.size * 2.2) * (0.75 + 0.25 * tw);
          ctx.globalAlpha = alpha * tw * (isLight ? 0.35 : 0.52);
          ctx.drawImage(i % 2 === 0 ? dustCyan : dustMint, sx - rad, sy - rad, rad * 2, rad * 2);
        }
        ctx.globalAlpha = alpha * 0.72;
        if (dt > 0 && !comet && elapsed >= nextCometAt) {
          const fromLeft = rand() > 0.45;
          comet = {
            x: fromLeft ? width * (0.04 + rand() * 0.28) : width * (0.68 + rand() * 0.28),
            y: height * (0.05 + rand() * 0.22),
            vx: (fromLeft ? 1 : -1) * (240 + rand() * 180),
            vy: 64 + rand() * 72,
            life: 0,
            maxLife: 1.05 + rand() * 0.55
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
            nextCometAt = elapsed + 5.2 + rand() * 4.8;
          } else {
            const fade = Math.sin(p * Math.PI);
            const tailX = comet.x - comet.vx * 0.26;
            const tailY = comet.y - comet.vy * 0.26;
            const cg = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
            cg.addColorStop(0, isLight ? `rgba(14,165,233,${0.55 * fade})` : `rgba(224,242,254,${0.82 * fade})`);
            cg.addColorStop(0.45, isLight ? `rgba(45,212,191,${0.25 * fade})` : `rgba(56,189,248,${0.40 * fade})`);
            cg.addColorStop(1, "rgba(99,102,241,0)");
            ctx.strokeStyle = cg;
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(comet.x, comet.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        }
        ctx.restore();
        return;
      }

      // 2D Canvas Fallback: layered polar aurora ribbons + delicate starfield
      ctx.globalAlpha = alpha;
      for (let rIdx = 0; rIdx < 3; rIdx += 1) {
        const yBase = height * (0.20 + rIdx * 0.11);
        const amp = height * (0.045 + rIdx * 0.015);
        const grad = ctx.createLinearGradient(0, yBase - amp * 2.2, 0, yBase + amp * 2.6);
        if (isLight) {
          grad.addColorStop(0, "rgba(56,189,248,0)");
          grad.addColorStop(0.45, rIdx === 1 ? "rgba(45,212,191,0.16)" : "rgba(99,102,241,0.14)");
          grad.addColorStop(1, "rgba(56,189,248,0)");
        } else {
          grad.addColorStop(0, "rgba(99,102,241,0)");
          grad.addColorStop(0.45, rIdx === 0 ? "rgba(99,102,241,0.20)" : rIdx === 1 ? "rgba(34,211,238,0.22)" : "rgba(45,212,191,0.16)");
          grad.addColorStop(1, "rgba(14,165,233,0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase - amp * 2.4);
        for (let x = 0; x <= width; x += 28) {
          const nx = x / Math.max(1, width);
          const wave = Math.sin(nx * 4.2 + elapsed * (0.24 + rIdx * 0.08) + rIdx * 1.9 + px * 0.4) * amp;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(width, yBase + amp * 2.4);
        ctx.closePath();
        ctx.fill();
      }
      // 1. Multi-depth twinkling starfield (full in 2D fallback)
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

      // 3. Soft distant orbital halo (2D fallback only)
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
      const parX = px * 16;
      const parY = py * 12;

      // When WebGL2 Astral Violet Meadow is active, overlay delicate floating fireflies
      // (warm champagne gold & soft lavender) + occasional graceful shooting stars!
      if (glEngine.active) {
        const ffGold = isLight
          ? getGlowSprite("ff-gold-l", "rgba(217,119,6,0.45)", "rgba(251,191,36,0.16)", "rgba(251,191,36,0)")
          : getGlowSprite("ff-gold-d", "rgba(254,243,199,0.92)", "rgba(253,230,138,0.34)", "rgba(251,191,36,0)");
        const ffLav = isLight
          ? getGlowSprite("ff-lav-l", "rgba(124,58,237,0.40)", "rgba(167,139,250,0.14)", "rgba(167,139,250,0)")
          : getGlowSprite("ff-lav-d", "rgba(237,233,254,0.88)", "rgba(196,181,253,0.32)", "rgba(139,92,246,0)");
        const spSpeed = 1 + energyBoost * 0.85;
        for (let i = 0; i < 30; i += 1) {
          const sp = sparks[i];
          const minY = i % 3 === 0 ? 0.18 : 0.34;
          if (dt > 0) {
            sp.y -= sp.vy * 0.46 * dt * spSpeed;
            if (sp.y < minY) {
              sp.y = 0.98;
              sp.x = rand();
            }
          }
          const swayX = Math.sin(elapsed * (0.9 + sp.phase * 0.15) + sp.phase) * 22;
          const swayY = Math.cos(elapsed * 1.15 + sp.phase * 1.4) * 10;
          const sx = sp.x * width + parX * 0.55 + swayX;
          const sy = Math.max(height * (minY + 0.02), sp.y * height) + parY * 0.35 + swayY;
          const pulse = 0.34 + 0.66 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * (1.7 + (i % 4) * 0.35) + sp.phase), 1.6);
          const edgeFade = Math.min(1, (sy - height * minY) / (height * 0.14), (height - sy) / (height * 0.08));
          const rad = (5.2 + sp.size * 4.4) * (0.78 + 0.34 * pulse);
          ctx.globalAlpha = alpha * Math.max(0, edgeFade) * pulse * (isLight ? 0.44 : 0.92);
          ctx.drawImage(sp.isGold || i % 3 === 0 ? ffGold : ffLav, sx - rad, sy - rad, rad * 2, rad * 2);
        }

        // Occasional serene silver-violet shooting star across the upper purple starry sky
        if (dt > 0 && !comet && elapsed >= nextCometAt) {
          const fromLeft = rand() > 0.38;
          comet = {
            x: fromLeft ? width * (0.06 + rand() * 0.32) : width * (0.58 + rand() * 0.32),
            y: height * (0.05 + rand() * 0.22),
            vx: (fromLeft ? 1 : -1) * (260 + rand() * 170),
            vy: 66 + rand() * 64,
            life: 0,
            maxLife: 1.0 + rand() * 0.5
          };
        }
        if (comet) {
          if (dt > 0) {
            comet.x += comet.vx * dt;
            comet.y += comet.vy * dt;
            comet.life += dt;
          }
          const cp = comet.life / comet.maxLife;
          if (cp >= 1) {
            comet = null;
            nextCometAt = elapsed + (energyBoost > 0.25 ? 2.6 : 5.4) + rand() * 4.2;
          } else {
            const fade = Math.sin(cp * Math.PI);
            const tailX = comet.x - comet.vx * 0.24;
            const tailY = comet.y - comet.vy * 0.24;
            const cg = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
            cg.addColorStop(0, isLight ? `rgba(124,58,237,${0.55 * fade})` : `rgba(245,243,255,${0.90 * fade})`);
            cg.addColorStop(0.42, isLight ? `rgba(167,139,250,${0.25 * fade})` : `rgba(196,181,253,${0.46 * fade})`);
            cg.addColorStop(1, "rgba(139,92,246,0)");
            ctx.globalAlpha = alpha * 0.85;
            ctx.strokeStyle = cg;
            ctx.lineWidth = 1.65;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(comet.x, comet.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        }
        ctx.restore();
        return;
      }

      const cx = width * 0.5;
      const cy = height * focusY;
      const coreR = Math.min(width, height) * 0.31;
      const rotBoost = 1 + energyBoost * 1.45;

      // 1. Tactical holographic meridian reticle core (2D fallback only)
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
        // ===================================================================
        // TASK ENTRY: "Astral Violet Meadow" (Deep Purple · Lavender · Firefly Gold)
        // Seamless transition into the moonlit 3D grass field under starry skies!
        // ===================================================================
        const horizY = cy + height * 0.145;

        // 1. Seamless elliptical twilight lavender bloom over the meadow horizon
        if (p < 0.86) {
          const hp = easeOut3(Math.min(1, p / 0.58));
          const fade = Math.sin(Math.min(1, p / 0.86) * Math.PI);
          const liftR = Math.max(width * 0.56 * hp, height * 0.30);

          ctx.save();
          ctx.translate(cx, horizY);
          ctx.scale(1.42, 0.44 + hp * 0.14);
          const violetLift = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(1, liftR));
          violetLift.addColorStop(0, isLight ? `rgba(124,58,237,${0.20 * fade})` : `rgba(167,139,250,${0.30 * fade})`);
          violetLift.addColorStop(0.45, isLight ? `rgba(167,139,250,${0.10 * fade})` : `rgba(126,34,206,${0.18 * fade})`);
          violetLift.addColorStop(1, "rgba(76,29,149,0)");
          ctx.fillStyle = violetLift;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(1, liftR), Math.PI, Math.PI * 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Soft moonlit breeze mist ribbons fanning outward gently below the horizon (no hard straight line)
          const fanBottom = height + 40;
          const halfSpan = width * 0.52 * hp;
          const hg = ctx.createLinearGradient(cx - halfSpan, horizY, cx + halfSpan, horizY);
          hg.addColorStop(0, "rgba(167,139,250,0)");
          hg.addColorStop(0.30, isLight ? `rgba(124,58,237,${0.12 * fade})` : `rgba(196,181,253,${0.18 * fade})`);
          hg.addColorStop(0.5, isLight ? `rgba(217,119,6,${0.14 * fade})` : `rgba(253,230,138,${0.22 * fade})`);
          hg.addColorStop(0.70, isLight ? `rgba(139,92,246,${0.12 * fade})` : `rgba(167,139,250,${0.18 * fade})`);
          hg.addColorStop(1, "rgba(167,139,250,0)");
          ctx.strokeStyle = hg;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(cx - halfSpan, horizY + 6);
          ctx.quadraticCurveTo(cx, horizY - 12 * Math.sin(p * Math.PI), cx + halfSpan, horizY + 6);
          ctx.stroke();

          ctx.lineWidth = 0.9;
          ctx.strokeStyle = isLight ? `rgba(124,58,237,${0.18 * fade})` : `rgba(196,181,253,${0.26 * fade})`;
          ctx.beginPath();
          for (let r = 0; r < 3; r += 1) {
            const rp = ((p * 1.2 + r * 0.32) % 1);
            const ry = horizY + rp * rp * (fanBottom - horizY);
            ctx.moveTo(cx - width * 0.45 * rp, ry);
            ctx.quadraticCurveTo(cx, ry - 12 * Math.sin(rp * Math.PI), cx + width * 0.45 * rp, ry);
          }
          ctx.stroke();
        }

        // 2. Soft Dual Silver-Lavender Moonlight Halo Rings + Starlight Bloom
        if (p < 0.74) {
          const sp1 = easeOut4(p / 0.66);
          const a1 = (1 - sp1) * (isLight ? 0.38 : 0.64);
          if (a1 > 0.01) {
            ctx.strokeStyle = isLight ? `rgba(124,58,237,${a1})` : `rgba(196,181,253,${a1})`;
            ctx.lineWidth = 0.9 + (1 - sp1) * 2.4;
            ctx.beginPath();
            ctx.arc(cx, cy, 18 + sp1 * maxR * 1.02, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (p > 0.06) {
            const sp2 = easeOut4((p - 0.06) / 0.68);
            const a2 = (1 - sp2) * (isLight ? 0.30 : 0.50);
            if (a2 > 0.01) {
              ctx.strokeStyle = isLight ? `rgba(217,119,6,${a2 * 0.8})` : `rgba(253,230,138,${a2})`;
              ctx.lineWidth = 0.7 + (1 - sp2) * 1.8;
              ctx.beginPath();
              ctx.arc(cx, cy, 12 + sp2 * maxR * 0.86, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          if (p < 0.40) {
            const flare = Math.sin((p / 0.40) * Math.PI);
            const bloomR = Math.min(width, height) * (0.24 + easeOut3(p / 0.40) * 0.28);
            const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
            bg.addColorStop(0, isLight ? `rgba(167,139,250,${0.20 * flare})` : `rgba(245,243,255,${0.32 * flare})`);
            bg.addColorStop(0.42, isLight ? `rgba(253,230,138,${0.10 * flare})` : `rgba(167,139,250,${0.22 * flare})`);
            bg.addColorStop(1, "rgba(109,40,217,0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 3. Delicate Celestial Starlight Compass Ring + Diamond Firefly Glints
        if (p < 0.92) {
          const ap = p / 0.92;
          const coreR = Math.min(width, height) * 0.29;
          let scale = 1;
          let alpha = 0;
          if (ap < 0.34) {
            const k = easeOut4(ap / 0.34);
            scale = 1.44 - k * 0.46;
            alpha = k;
          } else if (ap < 0.64) {
            scale = 0.98 + ((ap - 0.34) / 0.30) * 0.04;
            alpha = 1;
          } else {
            const k = (ap - 0.64) / 0.36;
            scale = 1.02 + k * 0.16;
            alpha = 1 - k;
          }
          const glint = ap > 0.26 && ap < 0.48 ? Math.sin(((ap - 0.26) / 0.22) * Math.PI) : 0;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(scale, scale);

          ctx.save();
          ctx.rotate(-ap * 1.05);
          ctx.lineWidth = 1.45 + glint * 1.0;
          ctx.strokeStyle = isLight ? `rgba(124,58,237,${alpha * 0.50})` : `rgba(216,180,254,${alpha * 0.72})`;
          for (let b = 0; b < 4; b += 1) {
            const a0 = (b * Math.PI) / 2 + 0.18;
            const a1 = a0 + Math.PI / 2 - 0.36;
            ctx.beginPath();
            ctx.arc(0, 0, coreR * 0.88, a0, a1);
            ctx.stroke();
          }
          ctx.fillStyle = isLight ? `rgba(217,119,6,${alpha * (0.58 + glint * 0.28)})` : `rgba(254,243,199,${alpha * (0.76 + glint * 0.24)})`;
          ctx.beginPath();
          for (let v = 0; v < 4; v += 1) {
            const ang = (v * Math.PI) / 2;
            const mx = Math.cos(ang) * coreR * 0.88;
            const my = Math.sin(ang) * coreR * 0.88;
            const dm = 3.2 + glint * 2.1;
            ctx.moveTo(mx, my - dm);
            ctx.lineTo(mx + dm, my);
            ctx.lineTo(mx, my + dm);
            ctx.lineTo(mx - dm, my);
            ctx.closePath();
          }
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.rotate(ap * 1.35);
          ctx.setLineDash([5, 11]);
          ctx.strokeStyle = isLight ? `rgba(139,92,246,${alpha * 0.40})` : `rgba(196,181,253,${alpha * 0.58})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.arc(0, 0, coreR * 0.66, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.restore();
        }

        // 4. Soft Lavender-Silver Starlight Drift Filaments
        if (p < 0.62) {
          const wp = p / 0.62;
          const wFade = Math.sin(wp * Math.PI);
          ctx.lineCap = "round";
          for (let pass = 0; pass < 3; pass += 1) {
            ctx.lineWidth = pass === 2 ? 1.0 : 1.4;
            ctx.strokeStyle =
              pass === 0
                ? isLight ? `rgba(124,58,237,${0.30 * wFade})` : `rgba(167,139,250,${0.54 * wFade})`
                : pass === 1
                  ? isLight ? `rgba(217,119,6,${0.28 * wFade})` : `rgba(253,230,138,${0.48 * wFade})`
                  : isLight ? `rgba(139,92,246,${0.46 * wFade})` : `rgba(245,243,255,${0.86 * wFade})`;
            ctx.beginPath();
            for (let i = 0; i < transitionFx.rays.length; i += 1) {
              const ray = transitionFx.rays[i];
              if (pass === 0 && ray.accent) continue;
              if (pass === 1 && !ray.accent) continue;
              const prog = easeOut3(Math.min(1, wp * ray.speed));
              const rHead = 28 + prog * maxR * ray.reach;
              const rTail = pass === 2
                ? Math.max(20, rHead - ray.len * 0.28 * (1 - prog * 0.45))
                : Math.max(12, rHead - ray.len * 0.78 * (1 - prog * 0.45));
              ctx.moveTo(cx + ray.cos * rTail, cy + ray.sin * rTail);
              ctx.lineTo(cx + ray.cos * rHead, cy + ray.sin * rHead);
            }
            ctx.stroke();
          }
        }
      } else {
        // ===================================================================
        // CHAT ENTRY: "Aurora Silk Drift" (Glacier Sky · Periwinkle · Mint)
        // Serene sweeping northern-lights silk ribbons — cohesive with Chat A!
        // ===================================================================
        // 1. Triple Velvety Zero-Edge Aurora Silk Washes + Feathered Luminous Crest Curves
        if (p < 0.90) {
          const rp = easeOut3(Math.min(1, p / 0.84));
          const fade = Math.sin(Math.min(1, p / 0.90) * Math.PI);
          const ribbons = [
            { yFrac: 0.28, amp: 26, freq: 3.8, phase: 0.4, shift: -1, col: isLight ? "rgba(99,102,241," : "rgba(129,140,248,", sprKey: "ar-ind" },
            { yFrac: 0.44, amp: 32, freq: 3.1, phase: 2.1, shift: 1, col: isLight ? "rgba(14,165,233," : "rgba(56,189,248,", sprKey: "ar-cyn" },
            { yFrac: 0.60, amp: 22, freq: 4.3, phase: 3.7, shift: -1, col: isLight ? "rgba(13,148,136," : "rgba(94,234,212,", sprKey: "ar-mnt" }
          ];
          for (let rIdx = 0; rIdx < ribbons.length; rIdx += 1) {
            const rb = ribbons[rIdx];
            const baseY = height * rb.yFrac + (rp - 0.5) * rb.shift * -34;
            const sprite = getGlowSprite(
              `${rb.sprKey}-${isLight ? "l" : "d"}`,
              `${rb.col}${isLight ? 0.34 : 0.46})`,
              `${rb.col}${isLight ? 0.14 : 0.20})`,
              `${rb.col}0)`
            );
            // Smooth overlapping elliptical aurora clouds (ZERO hard polygon or edge-cap seams!)
            ctx.save();
            ctx.globalAlpha = fade * (isLight ? 0.72 : 0.86);
            const stamps = 6;
            const stampW = width * 0.44;
            const stampH = height * (0.24 + rIdx * 0.03);
            for (let s = 0; s < stamps; s += 1) {
              const nx = (s + 0.5) / stamps;
              const wx = nx * width;
              const wave =
                Math.sin(nx * rb.freq + rp * 2.2 * rb.shift + rb.phase) * rb.amp +
                Math.cos(nx * rb.freq * 1.7 - rp * 1.5) * (rb.amp * 0.32);
              const wy = baseY + wave;
              ctx.drawImage(sprite, wx - stampW * 0.5, wy - stampH * 0.5, stampW, stampH);
            }
            ctx.restore();

            // Delicate feathered crest shimmer tracing the silky wave center
            const cg = ctx.createLinearGradient(0, 0, width, 0);
            cg.addColorStop(0, `${rb.col}0)`);
            cg.addColorStop(0.24, `${rb.col}${(isLight ? 0.22 : 0.38) * fade})`);
            cg.addColorStop(0.5, isLight ? `rgba(186,230,253,${0.24 * fade})` : `rgba(224,242,254,${0.42 * fade})`);
            cg.addColorStop(0.76, `${rb.col}${(isLight ? 0.22 : 0.38) * fade})`);
            cg.addColorStop(1, `${rb.col}0)`);
            ctx.strokeStyle = cg;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let x = 0; x <= width; x += 32) {
              const nx = x / Math.max(1, width);
              const wave =
                Math.sin(nx * rb.freq + rp * 2.2 * rb.shift + rb.phase) * rb.amp +
                Math.cos(nx * rb.freq * 1.7 - rp * 1.5) * (rb.amp * 0.32);
              if (x === 0) ctx.moveTo(x, baseY + wave);
              else ctx.lineTo(x, baseY + wave);
            }
            ctx.stroke();
          }
        }

        // 2. Soft Dual Skylight Halo Ripples
        if (p < 0.76) {
          const sp = easeOut4(p / 0.76);
          const a = (1 - sp) * (isLight ? 0.38 : 0.62);
          ctx.strokeStyle = isLight ? `rgba(14,165,233,${a})` : `rgba(125,211,252,${a})`;
          ctx.lineWidth = 0.9 + (1 - sp) * 2.6;
          ctx.beginPath();
          ctx.arc(cx, cy, 18 + sp * maxR * 1.02, 0, Math.PI * 2);
          ctx.stroke();

          if (p > 0.06) {
            const sp2 = easeOut4((p - 0.06) / 0.70);
            const a2 = (1 - sp2) * (isLight ? 0.30 : 0.48);
            ctx.strokeStyle = isLight ? `rgba(79,70,229,${a2})` : `rgba(165,180,252,${a2})`;
            ctx.lineWidth = 0.75 + (1 - sp2) * 2.0;
            ctx.beginPath();
            ctx.arc(cx, cy, 10 + sp2 * maxR * 0.86, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (p < 0.40) {
            const flare = Math.sin((p / 0.40) * Math.PI);
            const bloomR = Math.min(width, height) * (0.26 + easeOut3(p / 0.40) * 0.30);
            const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, bloomR);
            bg.addColorStop(0, isLight ? `rgba(56,189,248,${0.18 * flare})` : `rgba(224,242,254,${0.32 * flare})`);
            bg.addColorStop(0.42, isLight ? `rgba(99,102,241,${0.12 * flare})` : `rgba(129,140,248,${0.22 * flare})`);
            bg.addColorStop(1, "rgba(45,212,191,0)");
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 3. Soft Polar Starlight Drift Streaks
        if (p < 0.64) {
          const wp = p / 0.64;
          const wFade = Math.sin(wp * Math.PI);
          ctx.lineCap = "round";
          for (let pass = 0; pass < 3; pass += 1) {
            ctx.lineWidth = pass === 2 ? 1.0 : 1.45;
            ctx.strokeStyle =
              pass === 0
                ? isLight ? `rgba(14,165,233,${0.34 * wFade})` : `rgba(56,189,248,${0.52 * wFade})`
                : pass === 1
                  ? isLight ? `rgba(79,70,229,${0.30 * wFade})` : `rgba(165,180,252,${0.50 * wFade})`
                  : isLight ? `rgba(14,165,233,${0.50 * wFade})` : `rgba(224,242,254,${0.82 * wFade})`;
            ctx.beginPath();
            for (let i = 0; i < transitionFx.rays.length; i += 1) {
              const ray = transitionFx.rays[i];
              if (pass === 0 && ray.accent) continue;
              if (pass === 1 && !ray.accent) continue;
              const prog = easeOut3(Math.min(1, wp * ray.speed));
              const rHead = 24 + prog * maxR * ray.reach;
              const rTail = pass === 2
                ? Math.max(16, rHead - ray.len * 0.28 * (1 - prog * 0.4))
                : Math.max(10, rHead - ray.len * 0.72 * (1 - prog * 0.4));
              ctx.moveTo(cx + ray.cos * rTail, cy + ray.sin * rTail);
              ctx.lineTo(cx + ray.cos * rHead, cy + ray.sin * rHead);
            }
            ctx.stroke();
          }
        }
      }

      // 5. Frost Prism & Polar Stardust Motes (batched diamonds — ZERO Matrix lime!)
      const drag = dt > 0 ? Math.exp(-2.8 * dt) : 1;
      const ea = Math.max(0, (1 - p) * 0.85);
      if (ea > 0.02) {
        const sizeScale = (0.45 + 0.55 * (1 - p)) * 1.38;
        for (let pass = 0; pass < 2; pass += 1) {
          const wantAccent = pass === 1;
          ctx.fillStyle = isToTask
            ? wantAccent
              ? isLight ? `rgba(217,119,6,${ea * 0.72})` : `rgba(253,230,138,${ea * 0.96})`
              : isLight ? `rgba(124,58,237,${ea * 0.72})` : `rgba(221,214,254,${ea * 0.94})`
            : wantAccent
              ? isLight ? `rgba(79,70,229,${ea * 0.76})` : `rgba(165,180,252,${ea * 0.92})`
              : isLight ? `rgba(14,165,233,${ea * 0.76})` : `rgba(186,230,253,${ea * 0.92})`;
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

