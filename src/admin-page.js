import { htmlResponse } from "./http.js";
import { createChatdogAdminConsole } from "./admin-runtime.js";

let cachedAdminClientScript = null;
function getAdminClientScript() {
  if (!cachedAdminClientScript) {
    cachedAdminClientScript = `(${createChatdogAdminConsole.toString()})();`;
  }
  return cachedAdminClientScript;
}

export function renderAdminPage(backHref = "/", { fragment = false } = {}) {
  const safeHref = backHref === "/api/app/" ? "/api/app/" : "/";
  const routeCurtainHtml = fragment
    ? ""
    : `  <div class="route-transition" id="admin-route-transition" role="status" aria-live="polite">
    <video class="route-transition__video" src="/admin-transition-bg.mp4" poster="/admin-transition-poster.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>
    <div class="route-transition__scrim" aria-hidden="true"></div>
    <section class="route-transition__card">
      <p class="route-transition__eyebrow">CHATDOG · STUDIO</p>
      <h2 class="route-transition__title"><span class="route-transition__enter">正在進入管理後台</span><span class="route-transition__return">正在返回 ChatDOG</span></h2>
      <p class="route-transition__detail"><span class="route-transition__enter">切換至 Studio 管理空間</span><span class="route-transition__return">切換回 AI 對話工作區</span></p>
      <div class="route-transition__track" aria-hidden="true"><span></span></div>
    </section>
  </div>\n`;
  const clientScriptTag = fragment ? "" : `  <script>${getAdminClientScript()}</script>\n`;
  const standaloneHeadTags = fragment
    ? ""
    : `  <link rel="icon" type="image/jpeg" href="/avatar.jpg">
  <script>(function(){try{var t=localStorage.getItem("chatdog.theme.v1");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}})();</script>
  <script>(function(){try{if(sessionStorage.getItem("chatdog-admin-transition")==="1"){sessionStorage.removeItem("chatdog-admin-transition");document.documentElement.dataset.adminRouteTransition="loading";}}catch(e){}})();</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Noto+Sans+TC:wght@400;500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">\n`;
  const html = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>ChatDOG 管理後台 // Studio Command Console</title>
${standaloneHeadTags}  <style>
    :root{
      color-scheme:dark light;
      --bg:#050812;
      --surface:rgba(12,17,31,.92);
      --surface-solid:#0c111f;
      --surface-2:rgba(18,25,44,.94);
      --surface-hover:rgba(30,41,68,.55);
      --border:rgba(148,163,184,.16);
      --border-strong:rgba(148,163,184,.28);
      --text:#f1f5f9;
      --muted:#94a3b8;
      --dim:#64748b;
      --lime:#d9f16c;
      --cyan:#38bdf8;
      --indigo:#818cf8;
      --emerald:#34d399;
      --amber:#fbbf24;
      --rose:#fb7185;
      --table-head:rgba(15,23,42,.92);
      --table-bg:rgba(7,11,22,.68);
      --input-bg:rgba(7,11,22,.88);
      --vault-bg:linear-gradient(135deg, rgba(12,34,28,.92) 0%, rgba(13,22,40,.94) 100%);
      --vault-text:#ecfdf5;
      --vault-border:rgba(52,211,153,.52);
      --vault-chip-bg:rgba(217,241,108,.18);
      --vault-chip-text:#d9f16c;
      --vault-chip-border:rgba(217,241,108,.5);
      --vault-cd-bg:rgba(52,211,153,.16);
      --vault-cd-text:#6ee7b7;
      --vault-cd-border:rgba(52,211,153,.42);
      --vault-code-bg:rgba(4,9,14,.85);
      --vault-track-bg:rgba(255,255,255,.12);
      --shadow-lg:0 24px 56px rgba(0,0,0,.52);
      --font-sans:"Space Grotesk","Noto Sans TC",system-ui,-apple-system,sans-serif;
      --font-mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
    }

    @media (prefers-color-scheme: light){
      :root:not([data-theme="dark"]){
        color-scheme:light;
        --bg:#f3f6fc;
        --surface:rgba(255,255,255,.95);
        --surface-solid:#ffffff;
        --surface-2:#f8fafd;
        --surface-hover:#eef3fb;
        --border:rgba(15,23,42,.11);
        --border-strong:rgba(15,23,42,.22);
        --text:#0f172a;
        --muted:#475569;
        --dim:#64748b;
        --lime:#65a30d;
        --cyan:#0284c7;
        --indigo:#4f46e5;
        --emerald:#059669;
        --amber:#d97706;
        --rose:#e11d48;
        --table-head:#f1f5fb;
        --table-bg:#ffffff;
        --input-bg:#ffffff;
        --vault-bg:linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%);
        --vault-text:#064e3b;
        --vault-border:#34d399;
        --vault-chip-bg:#dcfce7;
        --vault-chip-text:#166534;
        --vault-chip-border:#86efac;
        --vault-cd-bg:#d1fae5;
        --vault-cd-text:#047857;
        --vault-cd-border:#6ee7b7;
        --vault-code-bg:#0f172a;
        --vault-track-bg:rgba(15,23,42,.1);
        --shadow-lg:0 18px 44px rgba(15,23,42,.08);
      }
    }

    html[data-theme="light"]{
      color-scheme:light;
      --bg:#f3f6fc;
      --surface:rgba(255,255,255,.95);
      --surface-solid:#ffffff;
      --surface-2:#f8fafd;
      --surface-hover:#eef3fb;
      --border:rgba(15,23,42,.11);
      --border-strong:rgba(15,23,42,.22);
      --text:#0f172a;
      --muted:#475569;
      --dim:#64748b;
      --lime:#65a30d;
      --cyan:#0284c7;
      --indigo:#4f46e5;
      --emerald:#059669;
      --amber:#d97706;
      --rose:#e11d48;
      --table-head:#f1f5fb;
      --table-bg:#ffffff;
      --input-bg:#ffffff;
      --vault-bg:linear-gradient(135deg, #ecfdf5 0%, #eff6ff 100%);
      --vault-text:#064e3b;
      --vault-border:#34d399;
      --vault-chip-bg:#dcfce7;
      --vault-chip-text:#166534;
      --vault-chip-border:#86efac;
      --vault-cd-bg:#d1fae5;
      --vault-cd-text:#047857;
      --vault-cd-border:#6ee7b7;
      --vault-code-bg:#0f172a;
      --vault-track-bg:rgba(15,23,42,.1);
      --shadow-lg:0 18px 44px rgba(15,23,42,.08);
    }

    *,*::before,*::after{box-sizing:border-box}
    html,body{min-height:100%}
    body{
      margin:0;
      background:var(--bg);
      color:var(--text);
      font:15px/1.55 var(--font-sans);
      -webkit-font-smoothing:antialiased;
      overflow-x:hidden;
      transition:background .22s ease, color .22s ease;
    }

    .ambient-backdrop{
      position:fixed;
      inset:0;
      pointer-events:none;
      z-index:0;
      overflow:hidden;
    }
    .ambient-backdrop::before{
      content:"";
      position:absolute;
      inset:-20%;
      background:
        radial-gradient(680px circle at 12% 8%, rgba(99,102,241,.16), transparent 60%),
        radial-gradient(620px circle at 88% 12%, rgba(56,189,248,.13), transparent 60%),
        radial-gradient(560px circle at 52% 94%, rgba(16,185,129,.11), transparent 62%);
      filter:blur(28px);
    }
    body[data-rgb="flow"] .ambient-backdrop::before{
      animation:rgbAuroraDrift 24s ease-in-out infinite alternate;
      will-change:transform,opacity;
    }
    .ambient-backdrop::after{
      content:"";
      position:absolute;
      inset:0;
      background-image:radial-gradient(rgba(148,163,184,.16) 1px, transparent 1px);
      background-size:28px 28px;
      mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 28%, transparent 92%);
      -webkit-mask-image:radial-gradient(ellipse 85% 65% at 50% 18%, #000 28%, transparent 92%);
    }

    @keyframes rgbAuroraDrift{
      0%{transform:translate3d(-1.2%,-.5%,0) scale(1.02);opacity:.78}
      50%{transform:translate3d(.8%,1%,0) scale(1.08);opacity:.98}
      100%{transform:translate3d(1.2%,-.7%,0) scale(1.04);opacity:.86}
    }
    @keyframes pulseDot{
      0%,100%{transform:scale(1);opacity:1}
      50%{transform:scale(1.35);opacity:.62}
    }

    .studio-frame{
      position:relative;
      border-radius:18px;
      border:1px solid var(--border);
      background:var(--surface);
      /* The surface fill already separates text from the moving ambient layer. */
      box-shadow:var(--shadow-lg);
    }
    body[data-rgb="flow"] .studio-frame{
      border-color:transparent;
      background-image:
        linear-gradient(180deg, var(--surface), var(--surface)),
        linear-gradient(125deg, rgba(129,140,248,.40) 0%, rgba(56,189,248,.32) 38%, rgba(52,211,153,.30) 72%, rgba(129,140,248,.36) 100%);
      background-origin:border-box;
      background-clip:padding-box, border-box;
      background-size:100% 100%, 220% 220%;
      box-shadow:0 18px 48px rgba(2,6,23,.34),0 0 0 1px rgba(129,140,248,.12),0 0 28px rgba(56,189,248,.08);
    }

    .shell{
      position:relative;
      z-index:1;
      width:min(1180px, calc(100% - 32px));
      margin:24px auto 64px;
      display:grid;
      gap:18px;
    }

    .topbar{
      overflow:hidden;
      padding:20px 24px 18px;
    }
    .hero-laser{
      position:absolute;
      top:0;left:0;right:0;
      height:2px;
      background:linear-gradient(90deg, var(--indigo), var(--cyan), var(--emerald), var(--cyan), var(--indigo));
      background-size:220% 100%;
      opacity:.68;
    }

    .top-row{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:16px;
      flex-wrap:wrap;
    }
    .brand-lockup{
      display:flex;
      align-items:center;
      gap:14px;
      min-width:0;
    }
    .brand-icon-wrap{
      width:48px;
      height:48px;
      border-radius:14px;
      padding:2px;
      flex:none;
      display:grid;
      place-items:center;
      background:linear-gradient(135deg, rgba(129,140,248,.82), rgba(56,189,248,.72), rgba(52,211,153,.62));
      background-size:100% 100%;
      box-shadow:0 5px 16px rgba(56,189,248,.18),0 0 18px rgba(129,140,248,.11);
    }
    .brand-icon{
      width:100%;
      height:100%;
      border-radius:12px;
      background:#090c14;
      object-fit:cover;
      display:block;
    }
    .brand-text{min-width:0}
    .eyebrow-row{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
      margin-bottom:3px;
    }
    .eyebrow-pill{
      display:inline-flex;
      align-items:center;
      gap:7px;
      padding:2px 10px;
      border-radius:999px;
      font:700 10.5px/1.4 var(--font-mono);
      letter-spacing:.065em;
      color:var(--muted);
      background:rgba(129,140,248,.1);
      border:1px solid var(--border);
    }
    .live-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--emerald);
      box-shadow:0 0 7px rgba(52,211,153,.62);
    }
    body[data-rgb="flow"] .live-dot{
      animation:pulseDot 3.2s ease-in-out infinite;
    }
    .sync-pill{
      font:500 11.5px/1.4 var(--font-mono);
      color:var(--dim);
    }
    h1{
      margin:0;
      font-size:23px;
      line-height:1.2;
      font-weight:700;
      letter-spacing:-.02em;
    }
    .admin-title-brand{color:var(--text);font-weight:750}
    .admin-title-label{color:var(--muted);font-weight:600}
    .lead-copy{
      margin:10px 0 0;
      color:var(--muted);
      font-size:13px;
    }

    .actions{
      display:flex;
      align-items:center;
      gap:7px;
      flex-wrap:wrap;
    }

    button, .btn-link{
      appearance:none;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:6px;
      padding:8px 13px;
      border-radius:10px;
      font:600 12.5px/1.2 var(--font-sans);
      cursor:pointer;
      text-decoration:none;
      transition:transform .15s ease, box-shadow .18s ease, border-color .18s ease, background .18s ease, opacity .15s ease;
      white-space:nowrap;
    }
    .btn-compact{padding:6px 10px;font-size:12px;border-radius:8px}
    button:active,.btn-link:active{transform:translateY(0)}
    button:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}

    .btn-primary{
      border:1px solid rgba(129,140,248,.52);
      color:#ffffff;
      background:linear-gradient(135deg, #4f46e5 0%, #0284c7 100%);
      box-shadow:0 6px 16px rgba(79,70,229,.26);
    }
    .btn-primary:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--cyan);
      box-shadow:0 8px 22px rgba(56,189,248,.28);
    }

    .btn-lime{
      border:1px solid rgba(217,241,108,.85);
      color:#08100a;
      background:linear-gradient(135deg, #e5fb82, #a3e635);
      font-weight:700;
      box-shadow:0 6px 18px rgba(163,230,53,.22);
    }
    .btn-lime:hover:not(:disabled){
      transform:translateY(-1px);
      box-shadow:0 10px 24px rgba(163,230,53,.32);
    }

    .btn-secondary,.btn-link{
      border:1px solid var(--border);
      color:var(--text);
      background:var(--surface-2);
    }
    .btn-secondary:hover:not(:disabled),.btn-link:hover{
      transform:translateY(-1px);
      border-color:var(--cyan);
      background:var(--surface-hover);
      text-decoration:none;
    }

    .btn-toggle{
      border:1px solid var(--border);
      color:var(--text);
      background:var(--surface-2);
    }
    .btn-toggle:hover{
      transform:translateY(-1px);
      border-color:var(--indigo);
    }
    .btn-toggle.is-on{
      border-color:rgba(52,211,153,.55);
      background:rgba(16,185,129,.14);
      color:var(--emerald);
    }
    .rgb-orb{
      width:9px;
      height:9px;
      border-radius:999px;
      border:1px solid rgba(255,255,255,.48);
      background:conic-gradient(from 0deg, var(--indigo), var(--cyan), var(--emerald), var(--indigo));
      box-shadow:0 0 8px rgba(56,189,248,.38),0 0 15px rgba(129,140,248,.20);
      flex:none;
    }
    
    body[data-rgb="flow"] .rgb-orb{animation:spinOrb 10s linear infinite}

    /* Soft spectral detail: keep text calm and confine motion to surfaces. */
    body[data-rgb="flow"] .studio-frame,
    body[data-rgb="flow"] .kpi-card {
      position: relative;
    }
    body[data-rgb="flow"] .studio-frame::before,
    body[data-rgb="flow"] .kpi-card::before {
      content: "";
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      padding: 1px;
      background: linear-gradient(100deg, rgba(129,140,248,.72), rgba(56,189,248,.58), rgba(52,211,153,.52), rgba(129,140,248,.72));
      background-size: 240% 100%;
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
      opacity: 0.42;
    }
    body[data-rgb="flow"] .kpi-card::after {
      content:"";
      position:absolute;
      top:1px;
      left:-55%;
      width:38%;
      height:1px;
      border-radius:999px;
      background:linear-gradient(90deg,transparent,rgba(255,255,255,.78),rgba(56,189,248,.58),transparent);
      box-shadow:0 0 8px rgba(56,189,248,.34);
      pointer-events:none;
      opacity:0;
    }

    body[data-rgb="flow"] .kpi-value {
      color:var(--text);
      text-shadow:0 0 18px rgba(129,140,248,.14);
    }

    body[data-rgb="flow"] .kpi-card {
      box-shadow:var(--shadow-lg),0 0 18px rgba(56,189,248,.055);
    }
    body[data-rgb="flow"] .kpi-card:hover {
      border-color:rgba(56,189,248,.46);
      box-shadow:0 14px 34px rgba(2,6,23,.34),0 0 0 1px rgba(56,189,248,.16),0 0 22px rgba(99,102,241,.12);
    }
    body[data-rgb="flow"] .studio-frame:hover {
      box-shadow:0 20px 54px rgba(2,6,23,.38),0 0 0 1px rgba(56,189,248,.12),0 0 30px rgba(56,189,248,.10);
    }

    body[data-rgb="flow"] .btn-primary,
    body[data-rgb="flow"] .btn-toggle.is-on {
      box-shadow:0 0 16px rgba(99,102,241,.28),0 0 28px rgba(34,211,238,.14);
    }
    body[data-rgb="flow"] .hero-laser {
      height: 3px;
      filter: blur(0.5px);
      box-shadow: 0 0 12px rgba(34,211,238,.6);
    }
    
    @keyframes spinOrb{to{transform:rotate(360deg)}}

    body[data-rgb="flow"][data-rgb-paused="true"] *,
    body[data-rgb="flow"][data-rgb-paused="true"] *::before,
    body[data-rgb="flow"][data-rgb-paused="true"] *::after{
      animation-play-state:paused !important;
    }

    /* Freeze costly border paints only while the full-screen slide is active. */
    html[data-admin-route-transition] :is(.shell,.ambient-backdrop),
    html[data-admin-route-transition] .shell *,
    html[data-admin-route-transition] .shell *::before,
    html[data-admin-route-transition] .shell *::after,
    html[data-admin-route-transition] .ambient-backdrop::before{animation-play-state:paused!important}
    .route-transition{
      position:fixed;
      inset:0;
      z-index:10000;
      display:none;
      place-items:center;
      overflow:hidden;
      color:#f8fafc;
      background:#050812;
      pointer-events:auto;
      will-change:transform;
    }
    .route-transition__video{
      position:absolute;
      inset:0;
      z-index:0;
      width:100%;
      height:100%;
      object-fit:cover;
      object-position:center 26%;
      filter:saturate(1.12) contrast(1.05) brightness(.92);
      transform:scale(1.02);
      pointer-events:none;
    }
    .route-transition__scrim{
      position:absolute;
      inset:0;
      z-index:1;
      background:
        radial-gradient(ellipse at 50% 38%,rgba(5,9,20,.06) 0%,rgba(5,9,20,.34) 68%,rgba(4,7,15,.64) 100%),
        linear-gradient(180deg,rgba(5,8,18,.22) 0%,rgba(5,8,18,.04) 44%,rgba(5,8,18,.66) 100%);
      pointer-events:none;
    }
    .route-transition::before{
      content:"";
      position:absolute;
      inset:-22%;
      z-index:1;
      background:radial-gradient(ellipse at 28% 38%,rgba(99,102,241,.1),transparent 48%),radial-gradient(ellipse at 72% 66%,rgba(34,211,238,.08),transparent 46%);
      pointer-events:none;
    }
    .route-transition__card{
      position:relative;
      z-index:2;
      align-self:end;
      justify-self:center;
      margin-bottom:clamp(26px,6vh,62px);
      width:min(352px,calc(100% - 32px));
      min-height:92px;
      padding:16px 22px 16px 96px;
      border:1px solid rgba(203,213,225,.24);
      border-radius:24px;
      background:rgba(7,11,22,.64);
      backdrop-filter:blur(14px) saturate(1.3);
      -webkit-backdrop-filter:blur(14px) saturate(1.3);
      box-shadow:0 22px 64px rgba(0,0,0,.56),inset 0 1px 0 rgba(255,255,255,.14);
    }
    .route-transition__eyebrow{margin:0 0 14px;color:#96dfff;font:600 10px/1.3 var(--font-mono);letter-spacing:.23em;text-shadow:0 2px 10px rgba(0,0,0,.55)}
    .route-transition__title{margin:0;color:#f8fafc;font-size:20px;font-weight:650;letter-spacing:-.025em;text-shadow:0 2px 14px rgba(0,0,0,.6)}
    .route-transition__detail{margin:6px 0 18px;color:#d6e2f5;font-size:13px;text-shadow:0 1px 10px rgba(0,0,0,.6)}
    .route-transition__track{height:2px;overflow:hidden;border-radius:999px;background:rgba(148,163,184,.18)}
    .route-transition__track span{display:block;width:38%;height:100%;border-radius:inherit;background:linear-gradient(90deg,#818cf8,#38bdf8,#34d399);animation:routeProgress 1.35s cubic-bezier(.45,0,.55,1) infinite}
    @keyframes routeProgress{0%{transform:translateX(-110%)}100%{transform:translateX(370%)}}
    html[data-admin-route-transition="loading"] .route-transition,
    html[data-admin-route-transition="leaving"] .route-transition,
    html[data-admin-route-transition="revealing"] .route-transition{display:grid}
    html[data-admin-route-transition="leaving"] .route-transition{animation:adminCurtainIn .42s .06s cubic-bezier(.22,1,.36,1) both}
    html[data-admin-route-transition="revealing"] .route-transition{animation:adminCurtainOut .44s cubic-bezier(.22,1,.36,1) both;pointer-events:none}
    @keyframes adminCurtainIn{from{transform:translate3d(-100%,0,0)}to{transform:translate3d(0,0,0)}}
    @media (prefers-reduced-motion:no-preference){
      html[data-admin-route-transition="leaving"] .route-transition__card{
        animation:studioReturnFocus .34s .12s cubic-bezier(.18,.86,.28,1) both;
      }
      html[data-admin-route-transition="leaving"] .shell{
        transform-origin:50% 24vh;
        transition:transform .46s cubic-bezier(.4,0,.2,1);
        transform:translate3d(10%,0,0) scale(.97);
      }
      html[data-admin-route-transition="leaving"] :is(.topbar,#status-bar,.kpi-card,.telemetry-strip){
        opacity:0;translate:36px 8px;
        transition:opacity .23s ease-in var(--exit-delay,0ms),translate .26s ease-in var(--exit-delay,0ms);
      }
      .kpi-card:nth-child(3){--exit-delay:30ms}
      .kpi-card:nth-child(2){--exit-delay:60ms}
      .kpi-card:first-child{--exit-delay:90ms}
      #status-bar{--exit-delay:120ms}
      .topbar{--exit-delay:150ms}
    }
    @keyframes studioReturnFocus{
      from{opacity:0;transform:translate3d(0,-12px,0) scale(1.08)}
      to{opacity:1;transform:none}
    }
    @keyframes adminCurtainOut{from{transform:translate3d(0,0,0)}to{transform:translate3d(-100%,0,0)}}
    html[data-admin-route-transition="revealing"] .route-transition__card{animation:studioLift .3s cubic-bezier(.4,0,.2,1) both}
    @keyframes studioLift{to{transform:translate3d(0,-12px,0) scale(1.04);opacity:0}}
    html[data-admin-route-transition="leaving"] .route-transition__enter{display:none}
    html[data-admin-route-transition="loading"] .route-transition__return,
    html[data-admin-route-transition="revealing"] .route-transition__return{display:none}


html[data-admin-route-transition] .route-transition__card{
  box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;text-align:left;padding:16px 22px 16px 96px;
}
html[data-admin-route-transition] .route-transition__card::before,html[data-admin-route-transition] .route-transition__card::after{
  content:"";display:block;border-radius:50%;pointer-events:none;
}
html[data-admin-route-transition] .route-transition__card::before{
  position:absolute;left:16px;top:50%;margin-top:-32px;width:64px;height:64px;
  background:conic-gradient(from 30deg,#5af5ff,#666bff 27%,#ff65cd 48%,#754aff 65%,#3fffc2 88%,#5af5ff);
  box-shadow:0 0 0 1px #ffffff24,0 0 16px #37caff55,0 0 38px #8761ff60;
}
html[data-admin-route-transition] .route-transition__card::after{
  position:absolute;left:19px;top:50%;margin-top:-29px;width:58px;height:58px;
  box-sizing:border-box;border:3px solid #0c1221;
  background:linear-gradient(160deg,#fff2,transparent 35%,transparent 74%,#0a102433),
             #0c1221 url("/chatdog-mark.png") center/cover no-repeat;
  background-clip:padding-box;
  box-shadow:inset 0 0 0 1px #ffffff80,inset 0 -3px 7px #070b1326,0 0 0 1px #ffffff36;
}
html[data-admin-route-transition] .route-transition__eyebrow{color:#96dfff;letter-spacing:.2em;margin:0 0 3px;font:600 9.5px/1.25 ui-monospace,monospace}
html[data-admin-route-transition] .route-transition__title{font:650 18px/1.3 system-ui,sans-serif}
html[data-admin-route-transition] .route-transition__detail{margin:3px 0 0;font:400 12.5px/1.4 system-ui,sans-serif;color:#d6e2f5}
html[data-admin-route-transition] .route-transition__track{display:none}
@media (prefers-reduced-motion:no-preference){
  html[data-admin-route-transition] .route-transition__card::before{animation:studioOrbit 1.8s linear var(--orbit-offset,0ms) infinite}
  html[data-admin-route-transition] body[data-rgb="static"] .route-transition__card::before{animation:none}
}
@keyframes studioOrbit{to{transform:rotate(1turn)}}
    .sync-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--dim);
      flex:none;
    }
    .btn-toggle.is-on .sync-dot{
      background:var(--emerald);
      box-shadow:0 0 8px var(--emerald);
    }

    .btn-danger-ghost{
      border:1px solid rgba(251,113,133,.32);
      color:var(--rose);
      background:rgba(225,29,72,.1);
    }
    .btn-danger-ghost:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--rose);
      background:rgba(225,29,72,.22);
    }

    .btn-danger-solid{
      border:1px solid rgba(251,113,133,.55);
      color:#ffffff;
      background:linear-gradient(135deg, #ef4444, #be123c);
      box-shadow:0 6px 18px rgba(225,29,72,.3);
    }
    .btn-danger-solid:hover:not(:disabled){
      transform:translateY(-1px);
      filter:brightness(1.06);
    }

    .btn-logout{
      border:1px solid rgba(251,113,133,.32);
      color:var(--rose);
      background:rgba(225,29,72,.09);
    }
    .btn-logout:hover:not(:disabled){
      transform:translateY(-1px);
      border-color:var(--rose);
      background:rgba(225,29,72,.2);
    }

    .btn-group{display:flex;gap:6px;flex-wrap:wrap;align-items:center}

    #status-bar{
      display:flex;
      align-items:center;
      gap:10px;
      min-height:40px;
      padding:9px 14px;
      border-radius:12px;
      background:var(--surface);
      border:1px solid var(--border);
      font-size:13px;
      transition:border-color .2s ease, background .2s ease;
    }
    #status-bar[data-tone="ok"]{border-color:rgba(52,211,153,.45);background:rgba(16,185,129,.1)}
    #status-bar[data-tone="error"]{border-color:rgba(251,113,133,.5);background:rgba(225,29,72,.1)}
    #status-bar[data-tone="info"]{border-color:rgba(56,189,248,.42);background:rgba(14,165,233,.1)}
    .status-indicator{width:8px;height:8px;border-radius:999px;flex:none;background:var(--dim)}
    #status-bar[data-tone="ok"] .status-indicator{background:var(--emerald);box-shadow:0 0 10px var(--emerald)}
    #status-bar[data-tone="error"] .status-indicator{background:var(--rose);box-shadow:0 0 10px var(--rose)}
    #status-bar[data-tone="info"] .status-indicator{background:var(--cyan);box-shadow:0 0 10px var(--cyan)}
    #message{margin:0;color:var(--text);font-size:13px}
    .status-link{margin-left:8px;color:var(--cyan);text-decoration:underline;font-weight:600}
    #status-bar[data-tone="idle"] #message::before{
      content:"系統待命 · 可即時審批忘記密碼申請、檢視活躍統計或安全管理 D1 帳戶";
      color:var(--dim);
    }

    .kpi-grid{
      display:grid;
      grid-template-columns:repeat(4, minmax(0, 1fr));
      gap:14px;
    }
    .kpi-card{
      width:100%;
      text-align:left;
      position:relative;
      padding:16px 18px 15px;
      border-radius:16px;
      background:var(--surface);
      border:1px solid var(--border);
      display:grid;
      gap:6px;
      overflow:hidden;
      color:inherit;
      box-shadow:var(--shadow-lg);
    }
    .kpi-card::before{
      content:"";
      position:absolute;
      top:0;left:0;right:0;
      height:2.5px;
      background:var(--kpi-accent, linear-gradient(90deg, var(--cyan), var(--indigo)));
    }
    .kpi-card:hover{
      transform:translateY(-2px);
      border-color:var(--border-strong);
    }
    .kpi-amber{--kpi-accent:linear-gradient(90deg, #f59e0b, #fb7185)}
    .kpi-cyan{--kpi-accent:linear-gradient(90deg, #38bdf8, #818cf8)}
    .kpi-violet{--kpi-accent:linear-gradient(90deg, #818cf8, #34d399)}
    .kpi-lime{--kpi-accent:linear-gradient(90deg, #a3e635, #34d399)}
    .kpi-card[data-alert="true"]{
      border-color:rgba(251,191,36,.48);
      box-shadow:0 0 28px rgba(245,158,11,.14), var(--shadow-lg);
    }
    .kpi-label{
      font-size:12.5px;
      font-weight:600;
      color:var(--muted);
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
    }
    .kpi-tag{
      font:700 10px/1 var(--font-mono);
      letter-spacing:.06em;
      padding:3px 7px;
      border-radius:6px;
      background:rgba(148,163,184,.12);
      color:var(--muted);
    }
    .kpi-value{
      font:700 28px/1.15 var(--font-mono);
      letter-spacing:-.02em;
      color:var(--text);
    }
    .kpi-sub{font-size:12px;color:var(--dim)}

    .telemetry-strip{
      display:grid;
      grid-template-columns:1.6fr 1fr 1fr 1fr;
      gap:12px;
      padding:14px 18px;
      border-radius:16px;
      background:var(--surface);
      border:1px solid var(--border);
    }
    .tele-item{display:grid;gap:4px;min-width:0}
    .tele-label{font:600 11.5px/1.2 var(--font-sans);color:var(--muted);display:flex;align-items:center;gap:6px}
    .tele-value-row{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
    .tele-val{font:700 19px/1.15 var(--font-mono);color:var(--text)}
    .tele-sub{font:500 11.5px/1.2 var(--font-mono);color:var(--dim)}
    .metric-key{display:inline-flex;align-items:center;gap:5px;font:600 12px var(--font-sans);color:var(--muted)}
    .metric-key b{color:var(--text);font-variant-numeric:tabular-nums}
    .metric-key::before{content:"";width:8px;height:8px;border-radius:50%;background:#38bdf8}
    .metric-key + .metric-key::before{background:#10b981}
    #metric-convs{font-size:24px;margin-right:4px}
    .split-bar{
      height:5px;
      border-radius:999px;
      overflow:hidden;
      display:flex;
      background:rgba(148,163,184,.16);
      margin-top:3px;
    }
    #metric-chat-bar{height:100%;background:linear-gradient(90deg, #6366f1, #38bdf8);transition:width .35s ease}
    #metric-task-bar{height:100%;background:linear-gradient(90deg, #10b981, #a3e635);transition:width .35s ease}

    #issued-code-box{
      padding:18px 22px;
      display:grid;
      gap:12px;
      border-radius:18px;
      border:1.5px solid var(--vault-border);
      background:var(--vault-bg);
      color:var(--vault-text);
      box-shadow:0 18px 46px rgba(16,185,129,.18);
    }
    #issued-code-box[hidden]{display:none}
    .vault-head{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      flex-wrap:wrap;
      font-size:14px;
    }
    .vault-head-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .vault-chip{
      font:700 10.5px/1 var(--font-mono);
      letter-spacing:.08em;
      padding:4px 9px;
      border-radius:999px;
      background:var(--vault-chip-bg);
      border:1px solid var(--vault-chip-border);
      color:var(--vault-chip-text);
    }
    .countdown-pill{
      font:700 12px/1 var(--font-mono);
      padding:5px 10px;
      border-radius:999px;
      background:var(--vault-cd-bg);
      border:1px solid var(--vault-cd-border);
      color:var(--vault-cd-text);
    }
    .countdown-pill[data-state="warn"]{background:rgba(245,158,11,.18);border-color:rgba(251,191,36,.5);color:var(--amber)}
    .countdown-pill[data-state="expired"]{background:rgba(225,29,72,.2);border-color:rgba(251,113,133,.5);color:var(--rose)}
    .code-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    #issued-code-value{
      font:700 23px/1.2 var(--font-mono);
      letter-spacing:.12em;
      padding:9px 16px;
      border-radius:12px;
      background:var(--vault-code-bg);
      color:#d9f16c;
      border:1px solid rgba(217,241,108,.45);
      user-select:all;
    }
    .vault-progress-track{
      height:4px;
      border-radius:999px;
      background:var(--vault-track-bg);
      overflow:hidden;
    }
    #issued-code-progress{
      height:100%;
      width:100%;
      background:linear-gradient(90deg, #34d399, #38bdf8, #d9f16c);
      transition:width .9s linear;
    }
    #issued-code-expiry{font-size:12.5px;opacity:.85}

    .panel{padding:20px 22px;display:grid;gap:15px}
    .panel-header{
      display:flex;
      justify-content:space-between;
      align-items:flex-start;
      gap:14px;
      flex-wrap:wrap;
    }
    .section-title-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    h2{margin:0;font-size:17.5px;font-weight:700;letter-spacing:-.01em}
    .section-desc{margin:5px 0 0;color:var(--muted);font-size:13px}

    .toolbar{
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
      flex-wrap:wrap;
    }
    .toolbar-right{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
      max-width:100%;
    }
    .filter-pills{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .filter-pill{
      padding:6px 11px;
      border-radius:999px;
      font-size:12px;
      font-weight:600;
      color:var(--muted);
      background:var(--surface-2);
      border:1px solid var(--border);
    }
    .filter-pill:hover{color:var(--text);border-color:var(--border-strong)}
    .filter-pill.is-active{
      color:#ffffff;
      background:linear-gradient(135deg, #4f46e5, #0284c7);
      border-color:transparent;
      box-shadow:0 4px 14px rgba(56,189,248,.24);
    }

    .search-input,.sort-select{
      padding:8px 12px;
      border-radius:10px;
      border:1px solid var(--border);
      background:var(--input-bg);
      color:var(--text);
      font:500 13px/1.3 var(--font-sans);
      outline:none;
      transition:border-color .16s ease, box-shadow .16s ease;
    }
    .search-input{width:min(260px, 100%)}
    .sort-select{cursor:pointer}
    .sort-select-compact{padding:6px 10px;font-size:12px;border-radius:10px}
    .security-soc-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
    .security-ip-input{flex:1 1 200px;max-width:280px;padding:7px 11px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);font:500 12.5px/1.2 var(--font-mono)}
    .security-subhead{font:700 12px/1.3 var(--font-mono);color:var(--muted);letter-spacing:.04em;margin:12px 0 8px}
    .security-lockouts{display:grid;gap:8px;margin-bottom:10px}
    .security-lock-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border)}
    .security-lock-meta{display:grid;gap:3px;font-size:12.5px}
    .security-lock-key{font:700 12.5px/1.2 var(--font-mono);color:var(--text)}
    .security-lock-reason{font-size:12px;color:var(--muted)}
    .search-input::placeholder{color:var(--dim)}
    .search-input:focus,.sort-select:focus{
      border-color:var(--cyan);
      box-shadow:0 0 0 3px rgba(56,189,248,.16);
    }

    .table-wrap{
      overflow-x:auto;
      border-radius:12px;
      border:1px solid var(--border);
      background:var(--table-bg);
    }
    table{width:100%;border-collapse:collapse;min-width:720px}
    thead th{
      text-align:left;
      padding:11px 14px;
      font:700 11px/1.2 var(--font-mono);
      letter-spacing:.06em;
      text-transform:uppercase;
      color:var(--muted);
      background:var(--table-head);
      border-bottom:1px solid var(--border);
      white-space:nowrap;
    }
    tbody td{
      padding:12px 14px;
      border-bottom:1px solid var(--border);
      font-size:13.5px;
      vertical-align:middle;
    }
    tbody tr:last-child td{border-bottom:0}
    tbody tr{transition:background .14s ease}
    tbody tr:hover{background:var(--surface-hover)}
    tbody tr.row-highlight{background:rgba(251,191,36,.05)}
    tbody tr.row-highlight:hover{background:rgba(251,191,36,.09)}

    .user-cell{display:inline-flex;align-items:center;gap:10px}
    .user-cell-btn{
      padding:3px 6px 3px 3px;
      margin:-3px 0 -3px -3px;
      border:1px solid transparent;
      border-radius:10px;
      background:transparent;
      color:inherit;
    }
    .user-cell-btn:hover{
      border-color:var(--border-strong);
      background:var(--surface-2);
    }
    .user-name-wrap{display:inline-flex;align-items:center;gap:6px}
    .online-dot{
      width:7px;
      height:7px;
      border-radius:999px;
      background:var(--emerald);
      box-shadow:0 0 8px var(--emerald);
      flex:none;
    }
    .avatar{
      width:30px;
      height:30px;
      border-radius:9px;
      display:grid;
      place-items:center;
      font:700 12.5px/1 var(--font-mono);
      flex:none;
    }
    .avatar-lg{width:46px;height:46px;border-radius:14px;font-size:18px}
    .av-lime{background:rgba(163,230,53,.18);border:1px solid rgba(163,230,53,.52);color:var(--lime)}
    .av-cyan{background:rgba(56,189,248,.18);border:1px solid rgba(56,189,248,.48);color:var(--cyan)}
    .av-violet{background:rgba(129,140,248,.2);border:1px solid rgba(129,140,248,.48);color:var(--indigo)}
    .av-emerald{background:rgba(52,211,153,.18);border:1px solid rgba(52,211,153,.48);color:var(--emerald)}
    .av-blue{background:rgba(59,130,246,.2);border:1px solid rgba(59,130,246,.48);color:#60a5fa}
    .user-name{font-weight:600;color:var(--text)}

    .badge-stack{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
    .activity-cell{display:grid;gap:2px}
    .activity-main{font:600 12.5px/1.3 var(--font-mono);color:var(--text)}
    .activity-online{font:600 11.5px/1.2 var(--font-sans);color:var(--emerald)}
    .note-cell{max-width:250px;overflow-wrap:anywhere;color:var(--text)}
    .mono-cell{font-family:var(--font-mono);font-size:12px;color:var(--muted);white-space:nowrap}
    .primary-time{color:var(--text);font-weight:600;font-size:12.5px}
    .sub-muted{font-size:11px;color:var(--dim);margin-top:2px}
    .sub-time{font-size:11px;color:var(--cyan);margin-top:3px;font-weight:600}
    .sub-ok{font-size:11px;color:var(--emerald);margin-top:3px}
    .sub-warn{font-size:11px;color:var(--amber);margin-top:4px;font-weight:600}
    .muted-cell{color:var(--dim);font-size:12.5px}
    .empty-cell{text-align:center;padding:28px 16px;color:var(--dim);font-size:13.5px}

    .badge{
      display:inline-flex;
      align-items:center;
      gap:5px;
      padding:3.5px 9px;
      border-radius:999px;
      font-size:11.5px;
      font-weight:600;
      white-space:nowrap;
    }
    .badge-pending{background:rgba(245,158,11,.15);color:var(--amber);border:1px solid rgba(245,158,11,.42)}
    .badge-approved{background:rgba(56,189,248,.14);color:var(--cyan);border:1px solid rgba(56,189,248,.4)}
    .badge-done{background:rgba(16,185,129,.14);color:var(--emerald);border:1px solid rgba(16,185,129,.38)}
    .badge-danger{background:rgba(225,29,72,.14);color:var(--rose);border:1px solid rgba(225,29,72,.38)}
    .badge-lime{background:rgba(163,230,53,.15);color:var(--lime);border:1px solid rgba(163,230,53,.42)}
    .badge-cyan{background:rgba(99,102,241,.14);color:var(--indigo);border:1px solid rgba(99,102,241,.36)}
    .badge-muted{background:rgba(148,163,184,.12);color:var(--muted);border:1px solid var(--border)}

    .shortcut-footer{
      display:flex;
      align-items:center;
      justify-content:center;
      gap:14px;
      flex-wrap:wrap;
      font-size:12px;
      color:var(--dim);
      padding-top:4px;
    }
    kbd{
      font:600 11px/1 var(--font-mono);
      padding:3px 6px;
      border-radius:6px;
      border:1px solid var(--border-strong);
      background:var(--surface-2);
      color:var(--text);
    }

    dialog.studio-dialog{
      padding:0;
      border:0;
      background:transparent;
      color:var(--text);
      width:min(520px, calc(100vw - 24px));
      max-width:calc(100vw - 24px);
      overflow:visible;
    }
    dialog.studio-dialog::backdrop{
      background:rgba(2,6,18,.72);
      backdrop-filter:blur(8px);
      -webkit-backdrop-filter:blur(8px);
    }
    .dialog-card{
      position:relative;
      padding:22px 24px;
      border-radius:20px;
      background:var(--surface-solid);
      border:1px solid var(--border-strong);
      box-shadow:0 28px 80px rgba(0,0,0,.6);
      display:grid;
      gap:16px;
    }
    .dialog-tag{font:700 10.5px/1 var(--font-mono);letter-spacing:.1em;color:var(--cyan)}
    .dialog-title{margin:4px 0 0;font-size:19px;font-weight:700;line-height:1.3}
    .dialog-desc{margin:0;color:var(--muted);font-size:13.5px;line-height:1.6}
    .dialog-match{display:grid;gap:7px}
    .dialog-match label{font-size:12.5px;font-weight:600;color:var(--rose)}
    .dialog-match input{
      width:100%;
      padding:10px 12px;
      border-radius:10px;
      border:1px solid rgba(251,113,133,.45);
      background:var(--input-bg);
      color:var(--text);
      font:600 14px/1.3 var(--font-mono);
    }
    .dialog-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:4px}

    .detail-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .detail-profile{display:flex;align-items:center;gap:12px;min-width:0}
    .detail-name{font-size:18px;font-weight:700;margin:0 0 4px}
    .detail-id-row{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
      padding:8px 12px;
      border-radius:10px;
      background:var(--surface-2);
      border:1px solid var(--border);
      font:500 11.5px/1.2 var(--font-mono);
      color:var(--muted);
    }
    .detail-id-code{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .detail-stats{display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:8px}
    .detail-stat{
      padding:10px;
      border-radius:12px;
      background:var(--surface-2);
      border:1px solid var(--border);
      text-align:center;
    }
    .detail-stat b{display:block;font:700 18px/1.2 var(--font-mono);color:var(--text)}
    .detail-stat small{font-size:11px;color:var(--muted)}
    .detail-meta-grid{display:grid;gap:6px;font-size:12.5px;color:var(--muted)}
    .detail-meta-grid strong{color:var(--text);font-family:var(--font-mono);font-size:12px}
    .quota-cell{display:grid;gap:4px;min-width:136px}
    .quota-line{display:flex;align-items:center;justify-content:space-between;gap:8px;font:600 12px/1.25 var(--font-mono);font-variant-numeric:tabular-nums}
    .quota-tag{color:var(--muted);font:500 11.5px/1.2 var(--font-sans)}
    .quota-val[data-level="ok"]{color:var(--emerald)}
    .quota-val[data-level="warn"]{color:var(--amber)}
    .quota-val[data-level="empty"]{color:var(--rose)}
    .detail-quota-box{
      display:grid;gap:8px;padding:10px 12px;border-radius:12px;
      background:rgba(15,23,42,.42);border:1px solid var(--border);
    }
    .detail-quota-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
    .detail-quota-field{display:grid;gap:4px;flex:1 1 130px}
    .detail-quota-field label{font-size:11px;color:var(--muted)}
    .detail-quota-input{
      width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);
      background:rgba(7,10,18,.78);color:var(--text);font:600 12.5px/1.2 var(--font-mono);
    }
    .detail-section-label{font:700 11px/1 var(--font-mono);letter-spacing:.08em;color:var(--muted);text-transform:uppercase}
    .detail-reset-list{display:grid;gap:8px;max-height:180px;overflow-y:auto}
    .detail-reset-row{
      display:flex;
      align-items:flex-start;
      gap:10px;
      padding:8px 10px;
      border-radius:10px;
      background:var(--surface-2);
      border:1px solid var(--border);
    }
    .detail-reset-info{min-width:0;flex:1}
    .detail-reset-note{font-size:12.5px;color:var(--text);overflow-wrap:anywhere}
    .detail-reset-time{font:500 11px/1.3 var(--font-mono);color:var(--dim);margin-top:2px}
    .detail-empty{font-size:12.5px;color:var(--dim);padding:10px;border-radius:10px;background:var(--surface-2);text-align:center}

    .admin-toast{
      position:fixed;
      right:20px;
      bottom:22px;
      z-index:200;
      display:inline-flex;
      align-items:center;
      gap:9px;
      padding:10px 15px;
      border-radius:12px;
      background:var(--surface-solid);
      border:1px solid var(--border-strong);
      box-shadow:0 16px 40px rgba(0,0,0,.45);
      font:600 13px/1.3 var(--font-sans);
      color:var(--text);
      opacity:0;
      transform:translateY(10px);
      transition:opacity .18s ease, transform .2s ease;
      max-width:min(380px, calc(100vw - 32px));
    }
    .admin-toast.is-visible{opacity:1;transform:translateY(0)}
    .admin-toast[hidden]{display:none}
    .toast-dot{width:8px;height:8px;border-radius:999px;background:var(--cyan);flex:none}
    .toast-dot[data-tone="ok"]{background:var(--emerald)}
    .toast-dot[data-tone="error"]{background:var(--rose)}

    @media (max-width: 960px){
      .kpi-grid{grid-template-columns:repeat(2, minmax(0, 1fr))}
      .telemetry-strip{grid-template-columns:repeat(2, minmax(0, 1fr))}
    }
    @media (max-width: 640px){
      .shell{width:calc(100% - 20px);margin:14px auto 40px;gap:14px}
      .topbar,.panel{padding:16px}
      h1{font-size:20px}
      .kpi-grid{gap:10px}
      .kpi-card{padding:13px 14px}
      .kpi-value{font-size:23px}
      .telemetry-strip{grid-template-columns:1fr 1fr;padding:12px 14px}
      .search-input{width:100%;font-size:16px}
      .detail-stats{grid-template-columns:repeat(2, minmax(0, 1fr))}
    }
    @media (pointer: coarse){
      .search-input,.sort-select,.dialog-match input{font-size:16px}
    }
    button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{
      outline:2px solid var(--cyan);
      outline-offset:2px;
    }
    @media (prefers-reduced-motion: reduce){
      *,*::before,*::after{animation:none !important;transition-duration:.01ms !important}
    }

    /* Unified GPU-composited RGB studio system (single clean layer, zero drop-shadow repaints). */
    @keyframes rgbLaserTravel {
      from { transform: translate3d(-50%,0,0); }
      to { transform: translate3d(0,0,0); }
    }
    @keyframes rgbAccentSlide {
      to { transform: translate3d(-37.5%,0,0); }
    }
    @keyframes rgbCardSweep {
      0%, 15%, 100% { transform: translate3d(0,0,0) skewX(-18deg); opacity: 0; }
      24% { opacity: .62; }
      48% { transform: translate3d(280%,0,0) skewX(-18deg); opacity: 0; }
    }
    @keyframes rgbPrismPulse {
      0%, 100% { opacity: .58; }
      50% { opacity: .88; }
    }
    @keyframes rgbMeterPulse { to { opacity: .78; } }

    body[data-rgb="flow"] .ambient-backdrop::before {
      inset: -12%;
      background:
        radial-gradient(42rem circle at 12% 10%, rgba(129,140,248,.24), transparent 64%),
        radial-gradient(38rem circle at 88% 15%, rgba(34,211,238,.19), transparent 66%),
        radial-gradient(35rem circle at 58% 92%, rgba(52,211,153,.15), transparent 67%),
        radial-gradient(28rem circle at 52% 48%, rgba(244,114,182,.08), transparent 70%);
      filter: blur(24px) saturate(128%);
      animation: rgbAuroraDrift 26s ease-in-out infinite alternate;
      opacity: .86;
      will-change: transform, opacity;
    }

    body[data-rgb="flow"] .studio-frame {
      isolation: isolate;
      border-color: transparent;
      background-image:
        linear-gradient(180deg, var(--surface), var(--surface)),
        conic-gradient(from 0deg,
          rgba(129,140,248,.8), rgba(56,189,248,.74), rgba(52,211,153,.64),
          rgba(217,241,108,.5), rgba(244,114,182,.56), rgba(129,140,248,.8));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      background-size: 100% 100%;
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.22),
        0 0 28px rgba(56,189,248,.18),
        0 0 56px rgba(129,140,248,.14);
      transition: transform .3s cubic-bezier(.22,1,.36,1), box-shadow .3s ease;
    }
    body[data-rgb="flow"] .studio-frame::before {
      content: "";
      position: absolute;
      inset: -1px;
      z-index: -1;
      border-radius: inherit;
      padding: 1.5px;
      background: conic-gradient(from 110deg, #818cf8, #38bdf8, #34d399, #d9f16c, #f472b6, #818cf8);
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      mask-composite: exclude;
      opacity: .78;
      animation: rgbPrismPulse 5.5s ease-in-out infinite;
      pointer-events: none;
    }
    body[data-rgb="flow"] .studio-frame:hover {
      transform: translateY(-1px);
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.32),
        0 0 34px rgba(56,189,248,.22),
        0 0 64px rgba(129,140,248,.16);
    }
    body[data-rgb="flow"] .topbar {
      box-shadow:
        var(--shadow-lg),
        inset 0 0 22px rgba(56,189,248,.07),
        0 0 26px rgba(129,140,248,.14);
    }
    body[data-rgb="flow"] .studio-frame h1 {
      text-shadow: 0 0 18px rgba(56,189,248,.20), 0 0 32px rgba(129,140,248,.14);
    }

    body[data-rgb="flow"] .telemetry-strip,
    body[data-rgb="flow"] .health-strip,
    body[data-rgb="flow"] #status-bar {
      border: 1px solid transparent;
      background-image:
        linear-gradient(var(--status-fill, var(--surface-solid)), var(--status-fill, var(--surface-solid))),
        conic-gradient(from 0deg,
          rgba(129,140,248,.72), rgba(56,189,248,.68), rgba(52,211,153,.58),
          rgba(244,114,182,.5), rgba(129,140,248,.72));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      box-shadow:
        var(--shadow-lg),
        0 0 0 1px rgba(56,189,248,.18),
        0 0 26px rgba(56,189,248,.14);
    }
    body[data-rgb="flow"] #status-bar[data-tone="ok"] { --status-fill: color-mix(in srgb, var(--emerald) 14%, var(--surface-solid)); }
    body[data-rgb="flow"] #status-bar[data-tone="error"] { --status-fill: color-mix(in srgb, var(--rose) 14%, var(--surface-solid)); }
    body[data-rgb="flow"] #status-bar[data-tone="info"] { --status-fill: color-mix(in srgb, var(--cyan) 14%, var(--surface-solid)); }
    body[data-rgb="flow"] .telemetry-strip .tele-val {
      text-shadow: 0 0 16px rgba(56,189,248,.28), 0 0 28px rgba(129,140,248,.18);
    }

    body[data-rgb="flow"] .kpi-card {
      isolation: isolate;
      border: 1px solid transparent;
      background-image:
        linear-gradient(var(--surface), var(--surface)),
        conic-gradient(from 0deg,
          rgba(129,140,248,.74), rgba(56,189,248,.7), rgba(52,211,153,.58),
          rgba(217,241,108,.42), rgba(244,114,182,.48), rgba(129,140,248,.74));
      background-origin: border-box;
      background-clip: padding-box, border-box;
      box-shadow: var(--shadow-lg), 0 0 26px var(--kpi-glow, rgba(56,189,248,.2)), 0 0 46px rgba(56,189,248,.1);
      transition: transform .26s cubic-bezier(.22,1,.36,1), box-shadow .28s ease;
    }
    body[data-rgb="flow"] .kpi-amber { --kpi-glow: rgba(251,191,36,.22); }
    body[data-rgb="flow"] .kpi-cyan { --kpi-glow: rgba(56,189,248,.22); }
    body[data-rgb="flow"] .kpi-violet { --kpi-glow: rgba(129,140,248,.24); }
    body[data-rgb="flow"] .kpi-lime { --kpi-glow: rgba(52,211,153,.22); }
    body[data-rgb="flow"] .kpi-card::before {
      inset: 0 0 auto;
      top: 0;
      left: 0;
      height: 3px;
      z-index: 2;
      padding: 0;
      border-radius: inherit;
      background: var(--kpi-accent, linear-gradient(90deg, var(--cyan), var(--indigo)));
      width: 160%;
      background-size: 100% 100%;
      animation: rgbAccentSlide 5.5s ease-in-out alternate infinite;
      -webkit-mask: none;
      mask: none;
      opacity: .96;
    }
    body[data-rgb="flow"] .kpi-card::after {
      content: "";
      position: absolute;
      inset: 0 auto 0 -76%;
      z-index: 0;
      width: 58%;
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(108deg, transparent 10%, rgba(255,255,255,.02) 35%, rgba(255,255,255,.16) 50%, rgba(56,189,248,.14) 58%, transparent 82%);
      pointer-events: none;
      opacity: 0;
      animation: rgbCardSweep 10s cubic-bezier(.22,1,.36,1) infinite;
    }
    body[data-rgb="flow"] .kpi-card > * { position: relative; z-index: 1; }
    body[data-rgb="flow"] .kpi-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-lg), 0 0 30px var(--kpi-glow, rgba(56,189,248,.24)), 0 0 50px rgba(129,140,248,.12);
    }
    body[data-rgb="flow"] .kpi-value {
      color: var(--text);
      text-shadow: 0 0 20px rgba(129,140,248,.24), 0 0 34px rgba(56,189,248,.12);
    }

    body[data-rgb="flow"] .brand-icon-wrap {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      box-shadow: 0 0 18px rgba(56,189,248,.22), 0 0 30px rgba(129,140,248,.12);
    }
    body[data-rgb="flow"] .brand-icon-wrap::before {
      content: "";
      position: absolute;
      inset: -25%;
      z-index: -1;
      animation: spinOrb 14s linear infinite;
      background: conic-gradient(from 0deg, #818cf8, #38bdf8, #34d399, #d9f16c, #f472b6, #818cf8);
    }
    body[data-rgb="flow"] .eyebrow-pill {
      border-color: rgba(56,189,248,.28);
      box-shadow: inset 0 0 16px rgba(56,189,248,.055), 0 0 18px rgba(129,140,248,.05);
    }
    body[data-rgb="flow"] .hero-laser {
      height: 2.5px;
      background: linear-gradient(90deg, #818cf8, #38bdf8, #34d399, #f472b6, #818cf8);
      width: 200%;
      background-size: 50% 100%;
      box-shadow: 0 0 12px rgba(56,189,248,.55), 0 0 26px rgba(129,140,248,.25);
      filter: none;
      will-change: transform;
      animation: rgbLaserTravel 8s linear infinite;
    }
    body[data-rgb="flow"] .rgb-orb {
      animation: spinOrb 8s linear infinite;
      box-shadow: 0 0 10px rgba(56,189,248,.48), 0 0 20px rgba(129,140,248,.23);
    }
    body[data-rgb="flow"] .btn-primary,
    body[data-rgb="flow"] .btn-toggle.is-on {
      box-shadow: 0 0 18px rgba(99,102,241,.30), 0 0 30px rgba(34,211,238,.16);
    }
    body[data-rgb="flow"] .btn-toggle.is-on { border-color: rgba(56,189,248,.58); }
    body[data-rgb="flow"] #metric-chat-bar,
    body[data-rgb="flow"] #metric-task-bar { animation: rgbMeterPulse 3s ease-in-out infinite alternate; }
    body[data-rgb="flow"] .studio-frame .btn-secondary,
    body[data-rgb="flow"] .studio-frame .btn-toggle {
      border-color: rgba(129,140,248,.30);
      box-shadow: inset 0 0 12px rgba(56,189,248,.06), 0 0 16px rgba(129,140,248,.10);
    }
    body[data-rgb="flow"] .studio-frame .btn-secondary:hover,
    body[data-rgb="flow"] .studio-frame .btn-toggle:hover {
      border-color: rgba(56,189,248,.64);
      box-shadow: inset 0 0 16px rgba(56,189,248,.10), 0 0 22px rgba(56,189,248,.20), 0 0 36px rgba(129,140,248,.13);
    }

    /* v2.9.0 Flagship Studio: System Health Strip, Bulk Bar, Audit Log & Sticky Mobile Column */
    .health-strip{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      flex-wrap:wrap;
      padding:12px 16px;
      border-radius:14px;
      background:var(--surface);
      border:1px solid var(--border);
      font-size:12.5px;
    }
    .health-metrics,.health-pools,.health-right{
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
    }
    .health-chip{
      display:inline-flex;
      align-items:center;
      gap:6px;
      padding:4px 9px;
      border-radius:8px;
      background:var(--surface-2);
      border:1px solid var(--border);
      font:600 11.5px/1.2 var(--font-mono);
      color:var(--muted);
      white-space:nowrap;
    }
    .health-chip b{color:var(--text)}
    .pool-pill{
      display:inline-flex;
      align-items:center;
      gap:5px;
      padding:4px 9px;
      border-radius:999px;
      font:600 11px/1.2 var(--font-mono);
      border:1px solid var(--border);
      background:var(--surface-2);
      color:var(--text);
    }
    .pool-dot{width:7px;height:7px;border-radius:50%;background:var(--emerald);box-shadow:0 0 8px var(--emerald)}
    .pool-pill[data-state="cooldown"] .pool-dot{background:var(--amber);box-shadow:0 0 8px var(--amber)}
    .pool-pill[data-state="degraded"] .pool-dot{background:var(--rose);box-shadow:0 0 8px var(--rose)}
    .users-filtered-meta{
      font:500 12px/1.2 var(--font-mono);
      color:var(--dim);
    }
    .bulk-bar{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      flex-wrap:wrap;
      padding:10px 14px;
      border-radius:12px;
      background:color-mix(in srgb, var(--indigo) 14%, var(--surface-solid));
      border:1px solid rgba(129,140,248,.45);
    }
    .bulk-bar[hidden]{display:none}
    .bulk-count{font:700 13px/1.2 var(--font-sans);color:var(--text)}
    .bulk-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .col-check{width:38px;text-align:center;padding-right:4px!important}
    .user-select-cb{
      width:16px;
      height:16px;
      accent-color:var(--cyan);
      cursor:pointer;
      vertical-align:middle;
    }
    .audit-list{
      display:grid;
      gap:8px;
      max-height:320px;
      overflow-y:auto;
    }
    .audit-row{
      display:grid;
      grid-template-columns:auto 1fr auto;
      align-items:center;
      gap:10px;
      padding:10px 12px;
      border-radius:11px;
      background:var(--surface-2);
      border:1px solid var(--border);
      font-size:12.5px;
    }
    .audit-main{min-width:0;display:grid;gap:2px}
    .audit-headline{color:var(--text);font-weight:600;overflow-wrap:anywhere}
    .audit-detail{color:var(--muted);font-size:12px;overflow-wrap:anywhere}
    .audit-time{font:500 11.5px/1.2 var(--font-mono);color:var(--dim);white-space:nowrap}

    @media (max-width: 640px) {
      body[data-rgb="flow"] .ambient-backdrop::before {
        inset: -16%;
        filter: blur(25px) saturate(118%);
      }
      body[data-rgb="flow"] .studio-frame:hover { transform: none; }
      .table-wrap th:first-child,
      .table-wrap td:first-child {
        position: sticky;
        left: 0;
        z-index: 2;
        background: var(--surface-solid);
        box-shadow: 6px 0 12px -6px rgba(0,0,0,.35);
      }
      .table-wrap thead th:first-child { background: var(--table-head); z-index: 3; }
      .audit-row{grid-template-columns:1fr;gap:6px}
    }

  </style>
</head>
<body data-rgb="flow">
${routeCurtainHtml}  <div class="ambient-backdrop" aria-hidden="true"></div>

  <main class="shell">
    <header class="topbar studio-frame">
      <div class="hero-laser" aria-hidden="true"></div>
      <div class="top-row">
        <div class="brand-lockup">
          <div class="brand-icon-wrap">
            <img class="brand-icon" src="/chatdog-mark.png" alt="ChatDOG" width="44" height="44">
          </div>
          <div class="brand-text">
            <div class="eyebrow-row">
              <span class="eyebrow-pill"><span class="live-dot" aria-hidden="true"></span>CLOUDFLARE D1 // STUDIO ADMIN</span>
              <span id="sync-meta" class="sync-pill">連線中…</span>
            </div>
            <h1><span class="admin-title-brand">ChatDOG</span> <span class="admin-title-label">管理後台</span></h1>
          </div>
        </div>

        <div class="actions">
          <button id="auto-sync-toggle" class="btn-toggle" type="button" aria-pressed="false" title="切換每 30 秒自動同步雲端資料">
            <span class="sync-dot" aria-hidden="true"></span>
            <span id="auto-sync-label">手動同步</span>
          </button>
          <button id="theme-toggle" class="btn-toggle" type="button" title="切換介面主題（自動／深色／淺色）">
            <span id="theme-toggle-label">主題：自動</span>
          </button>
          <button id="rgb-toggle" class="btn-toggle" type="button" aria-pressed="true" title="切換動態光效／靜態模式">
            <span class="rgb-orb" aria-hidden="true"></span>
            <span id="rgb-toggle-label">動態光效</span>
          </button>
          <button id="refresh" class="btn-secondary" type="button">重新整理</button>
          <a class="btn-link" href="${safeHref}">← 返回 ChatDOG</a>
          <button id="logout" class="btn-logout" type="button">登出</button>
        </div>
      </div>
      <p class="lead-copy">集中管理 Cloudflare D1 雲端帳戶、活躍數據、裝置工作階段與一次性密碼重設申請；所有高風險操作均設二次確認保護。</p>
    </header>

    <div id="status-bar" data-tone="idle" role="status" aria-live="polite">
      <span class="status-indicator" aria-hidden="true"></span>
      <p id="message"></p>
    </div>

    <section class="kpi-grid" aria-label="後台即時概覽">
      <button id="kpi-pending-card" class="kpi-card kpi-amber" type="button">
        <div class="kpi-label"><span>待處理重設申請</span><span class="kpi-tag">QUEUE</span></div>
        <div id="kpi-pending" class="kpi-value">—</div>
        <div class="kpi-sub">點擊即時篩選待核實申請</div>
      </button>
      <button id="kpi-approved-card" class="kpi-card kpi-cyan" type="button">
        <div class="kpi-label"><span>生效中重設碼</span><span class="kpi-tag">ACTIVE</span></div>
        <div id="kpi-approved" class="kpi-value">—</div>
        <div class="kpi-sub">等候會員登入完成重設</div>
      </button>
      <button id="kpi-users-card" class="kpi-card kpi-violet" type="button">
        <div class="kpi-label"><span>雲端帳戶總數</span><span class="kpi-tag">USERS</span></div>
        <div id="kpi-users" class="kpi-value">—</div>
        <div id="kpi-users-sub" class="kpi-sub">載入帳戶統計中…</div>
      </button>
      <button id="kpi-admins-card" class="kpi-card kpi-lime" type="button">
        <div class="kpi-label"><span>管理員權限</span><span class="kpi-tag">ADMIN</span></div>
        <div id="kpi-admins" class="kpi-value">—</div>
        <div id="kpi-disabled-sub" class="kpi-sub">已停用 — 戶</div>
      </button>
    </section>

    <section class="telemetry-strip" aria-label="雲端即時活躍指標">
      <div class="tele-item">
        <span class="tele-label">雲端對話與任務總量</span>
        <div class="tele-value-row">
          <span id="metric-convs" class="tele-val">—</span>
          <span class="metric-key">對話 <b id="metric-chat-count">—</b></span>
          <span class="metric-key">任務 <b id="metric-task-count">—</b></span>
        </div>
        <div class="split-bar" aria-hidden="true"><span id="metric-chat-bar" style="width:0%"></span><span id="metric-task-bar" style="width:0%"></span></div>
      </div>
      <div class="tele-item">
        <span class="tele-label"><span class="online-dot" aria-hidden="true"></span>目前在線工作階段</span>
        <div class="tele-value-row">
          <span id="metric-sessions" class="tele-val">—</span>
          <span class="tele-sub">個有效裝置</span>
        </div>
      </div>
      <div class="tele-item">
        <span class="tele-label">24 小時活躍帳戶</span>
        <div class="tele-value-row">
          <span id="metric-active24" class="tele-val">—</span>
          <span class="tele-sub">戶曾互動／在線</span>
        </div>
      </div>
      <div class="tele-item">
        <span class="tele-label">近 7 日新註冊</span>
        <div class="tele-value-row">
          <span id="metric-new7d" class="tele-val">—</span>
          <span class="tele-sub">位新會員</span>
        </div>
      </div>
    </section>

    <section class="health-strip" aria-label="雲端系統與 AI 模型池健康狀態">
      <div class="health-metrics">
        <span class="health-chip">EDGE <b id="health-colo">—</b></span>
        <span class="health-chip">D1 RTT <b id="health-latency">—</b></span>
        <span class="health-chip">儲存空間 <b id="health-storage">—</b></span>
        <span class="health-chip">過期階段 <b id="health-expired">—</b></span>
        <span class="health-chip" id="health-key-shield-chip" title="Google AI API Key 多層防護狀態">KEY 防護 <b id="health-key-shield">—</b></span>
      </div>
      <div id="health-pools" class="health-pools" aria-label="DOG AI 模型池狀態"></div>
      <div class="health-right">
        <span id="security-shield-badge" class="health-chip" title="企業級零信任防禦護盾（Edge WAF · D1 分散式防爆破 · HSTS/CORP/CSP · 原型污染防禦）">企業防禦 <b id="security-shield-level">—</b></span>
        <select id="security-defense-mode" class="sort-select sort-select-compact" aria-label="企業安全防禦等級">
          <option value="normal">標準防禦</option>
          <option value="elevated">高度戒備 · 停註冊</option>
          <option value="lockdown">緊急鎖定 · 僅管理員</option>
        </select>
        <span id="smart-quota-badge" class="health-chip" title="ChatDOG 全站智能動態配額系統（依全站今日總用量與上游限流自動調節）">智能配額 <b id="smart-quota-tier">—</b></span>
        <select id="smart-quota-mode" class="sort-select sort-select-compact" aria-label="全站智能配額模式">
          <option value="auto">自動智能</option>
          <option value="relaxed">強制充裕 (80/240)</option>
          <option value="balanced">強制平衡 (40/120)</option>
          <option value="guard">強制保護 (20/60)</option>
        </select>
        <button id="housekeeping-btn" class="btn-secondary btn-compact" type="button" title="清理過期登入工作階段與 7 日前已失效重設紀錄">清理過期階段</button>
      </div>
    </section>

    <section id="issued-code-box" hidden aria-live="polite">
      <div class="vault-head">
        <div class="vault-head-left">
          <span class="vault-chip">ONE-TIME RESET CODE</span>
          <span>已為會員 <strong id="issued-code-user"></strong> 產生一次性重設密碼碼（僅顯示一次）</span>
        </div>
        <span id="issued-code-countdown" class="countdown-pill" data-state="active">剩餘 30:00</span>
      </div>
      <div class="code-row">
        <code id="issued-code-value"></code>
        <button id="copy-code-btn" class="btn-lime" type="button">複製重設碼</button>
        <button id="copy-guide-btn" class="btn-secondary" type="button">複製會員指引</button>
        <button id="close-code-btn" class="btn-secondary" type="button">關閉提示</button>
      </div>
      <div class="vault-progress-track" aria-hidden="true"><div id="issued-code-progress"></div></div>
      <div id="issued-code-expiry"></div>
    </section>

    <section id="requests-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>忘記密碼申請</h2>
            <span id="pending-count" class="badge badge-muted">載入中…</span>
          </div>
          <p class="section-desc">核實會員身份後按「批核並發碼」，可直接按「複製會員指引」將步驟同重設碼私下交給對方。</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="申請狀態篩選">
          <button class="filter-pill is-active" type="button" data-req-filter="all" aria-pressed="true">全部</button>
          <button class="filter-pill" type="button" data-req-filter="pending" aria-pressed="false">待處理</button>
          <button class="filter-pill" type="button" data-req-filter="approved" aria-pressed="false">已批碼</button>
          <button class="filter-pill" type="button" data-req-filter="archive" aria-pressed="false">已完成／其他</button>
        </div>
        <input id="request-search" class="search-input" type="search" placeholder="搜尋用戶名或核實備註…" aria-label="搜尋忘記密碼申請">
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>用戶名</th><th>核實備註</th><th>狀態</th><th>申請時間 / 效期</th><th>操作</th></tr>
          </thead>
          <tbody id="reset-requests"></tbody>
        </table>
      </div>
    </section>

    <section id="users-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>管理帳戶</h2>
            <span id="users-count" class="badge badge-cyan">載入中…</span>
            <span id="users-filtered-meta" class="users-filtered-meta"></span>
          </div>
          <p class="section-desc">點擊任何帳戶或「詳情」可檢視對話統計、空間用量與安全操作；勾選多位會員可執行原子批次管理。</p>
        </div>
        <button id="export-users-btn" class="btn-secondary" type="button">↓ 匯出 CSV</button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="group" aria-label="帳戶類別篩選">
          <button class="filter-pill is-active" type="button" data-user-filter="all" aria-pressed="true">全部</button>
          <button class="filter-pill" type="button" data-user-filter="online" aria-pressed="false">在線中</button>
          <button class="filter-pill" type="button" data-user-filter="member" aria-pressed="false">會員</button>
          <button class="filter-pill" type="button" data-user-filter="admin" aria-pressed="false">管理員</button>
          <button class="filter-pill" type="button" data-user-filter="disabled" aria-pressed="false">已停用</button>
        </div>
        <div class="toolbar-right">
          <select id="user-sort" class="sort-select" aria-label="帳戶排序方式">
            <option value="created">排序：最新建立</option>
            <option value="active">排序：最近活躍</option>
            <option value="conversations">排序：對話數最多</option>
            <option value="quota">排序：剩餘用量最少</option>
            <option value="storage">排序：儲存空間最大</option>
            <option value="name">排序：名稱 A → Z</option>
          </select>
          <input id="user-search" class="search-input" type="search" placeholder="搜尋帳戶用戶名或 ID…" aria-label="搜尋帳戶">
        </div>
      </div>

      <div id="bulk-action-bar" class="bulk-bar" hidden role="region" aria-label="批次會員管理">
        <span id="bulk-count" class="bulk-count">已選取 0 位會員</span>
        <div class="bulk-actions">
          <button id="bulk-revoke-btn" class="btn-secondary btn-compact" type="button">批次強制登出</button>
          <button id="bulk-disable-btn" class="btn-danger-ghost btn-compact" type="button">批次停用</button>
          <button id="bulk-enable-btn" class="btn-lime btn-compact" type="button">批次啟用</button>
          <button id="bulk-clear-btn" class="btn-secondary btn-compact" type="button">取消選取</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th class="col-check"><input id="select-all-users" class="user-select-cb" type="checkbox" aria-label="全選目前篩選會員"></th>
              <th>用戶名</th><th>角色與狀態</th><th>雲端活動</th><th>今日剩餘用量</th><th>活躍與建立時間</th><th>操作</th>
            </tr>
          </thead>
          <tbody id="users"></tbody>
        </table>
      </div>
    </section>

    <section id="security-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>企業安全防禦中心（SOC）</h2>
            <span id="security-blocked-badge" class="badge badge-muted">24h 攔截 0 次</span>
          </div>
          <p class="section-desc">邊緣 WAF 掃描與注入攔截、D1 跨節點防暴力破解鎖定、緊急防禦等級與即時 IP 封鎖管理。</p>
        </div>
      </div>
      <div class="security-soc-bar">
        <input id="security-block-ip-input" class="security-ip-input" type="text" placeholder="輸入惡意 IP 位址（例如 203.0.113.5）" aria-label="手動封鎖惡意 IP">
        <button id="security-block-ip-btn" class="btn-danger btn-compact" type="button">立即封鎖 60 分鐘</button>
      </div>
      <div class="security-subhead">目前生效封鎖與防爆破鎖定</div>
      <div id="security-lockouts" class="security-lockouts"></div>
      <div class="security-subhead">近期安全威脅攔截紀錄</div>
      <div id="security-events" class="audit-list"></div>
    </section>

    <section id="audit-section" class="panel studio-frame">
      <div class="panel-header">
        <div>
          <div class="section-title-row">
            <h2>近期管理操作日誌</h2>
            <span id="audit-count" class="badge badge-muted">0 筆紀錄</span>
          </div>
          <p class="section-desc">每項核碼、停用、強制登出、批次管理與資料庫清理操作均會與 D1 交易原子同步記錄。</p>
        </div>
      </div>
      <div id="audit-logs" class="audit-list"></div>
    </section>

    <footer class="shortcut-footer">
      <span><kbd>/</kbd> 搜尋帳戶</span>
      <span><kbd>R</kbd> 立即同步</span>
      <span><kbd>Esc</kbd> 關閉彈窗</span>
    </footer>
  </main>

  <dialog id="user-detail-dialog" class="studio-dialog" aria-labelledby="detail-username">
    <div class="dialog-card">
      <div class="detail-head">
        <div class="detail-profile">
          <span id="detail-avatar" class="avatar avatar-lg av-cyan">?</span>
          <div>
            <h3 id="detail-username" class="detail-name">—</h3>
            <div id="detail-badges" class="badge-stack"></div>
          </div>
        </div>
        <button id="detail-close-btn" class="btn-secondary btn-compact" type="button" aria-label="關閉詳情">關閉</button>
      </div>

      <div class="detail-id-row">
        <span class="detail-id-code">ID: <span id="detail-user-id">—</span></span>
        <button id="detail-copy-id" class="btn-secondary btn-compact" type="button">複製 ID</button>
      </div>

      <div class="detail-stats">
        <div class="detail-stat"><b id="detail-stat-chats">0</b><small>對話</small></div>
        <div class="detail-stat"><b id="detail-stat-tasks">0</b><small>任務</small></div>
        <div class="detail-stat"><b id="detail-stat-sessions">0</b><small>在線裝置</small></div>
        <div class="detail-stat"><b id="detail-stat-resets">0</b><small>重設申請</small></div>
      </div>

      <div class="detail-meta-grid">
        <div>建立時間：<strong id="detail-created">—</strong></div>
        <div>最後活躍：<strong id="detail-last-active">—</strong></div>
        <div>雲端對話空間：<strong id="detail-storage">0 B</strong></div>
        <div>今日剩餘額度：<strong id="detail-quota-summary">—</strong></div>
      </div>

      <div class="detail-section-label">每日用量限制管理（UTC 00:00 重置）</div>
      <div class="detail-quota-box">
        <div class="detail-quota-row">
          <div class="detail-quota-field">
            <label for="detail-quota-chat-input">每日對話上限（留空＝系統預設）</label>
            <input id="detail-quota-chat-input" class="detail-quota-input" type="number" min="1" max="5000" placeholder="40 / 120">
          </div>
          <div class="detail-quota-field">
            <label for="detail-quota-image-input">每日 DOG Bark 上限（留空＝預設）</label>
            <input id="detail-quota-image-input" class="detail-quota-input" type="number" min="1" max="200" placeholder="8 / 15">
          </div>
        </div>
        <div class="detail-quota-row">
          <button id="detail-quota-save-btn" class="btn-primary btn-compact" type="button">儲存每日限額</button>
          <button id="detail-quota-reset-btn" class="btn-secondary btn-compact" type="button">重設今日已用量</button>
        </div>
      </div>

      <div class="detail-section-label">近期密碼重設紀錄</div>
      <div id="detail-reset-history" class="detail-reset-list"></div>

      <div id="detail-actions" class="dialog-actions"></div>
    </div>
  </dialog>

  <dialog id="admin-confirm-dialog" class="studio-dialog" aria-labelledby="confirm-title">
    <div class="dialog-card">
      <div>
        <div id="confirm-tag" class="dialog-tag">SECURITY CHECK</div>
        <h3 id="confirm-title" class="dialog-title">確認操作</h3>
      </div>
      <p id="confirm-desc" class="dialog-desc"></p>
      <div id="confirm-match-wrap" class="dialog-match" hidden>
        <label id="confirm-match-label" for="confirm-match-input"></label>
        <input id="confirm-match-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">
      </div>
      <div class="dialog-actions">
        <button id="confirm-cancel-btn" class="btn-secondary" type="button">取消</button>
        <button id="confirm-ok-btn" class="btn-danger-solid" type="button">確認執行</button>
      </div>
    </div>
  </dialog>

  <div id="admin-toast" class="admin-toast" hidden role="status" aria-live="polite">
    <span id="admin-toast-dot" class="toast-dot" aria-hidden="true"></span>
    <span id="admin-toast-text"></span>
  </div>

${clientScriptTag}</body>
</html>`;
  return htmlResponse(html);
}
