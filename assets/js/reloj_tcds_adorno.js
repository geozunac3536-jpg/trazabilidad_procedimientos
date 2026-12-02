/**
 * Ornamento Cronométrico Pasivo — Reloj Causal TCDS (Σ · UTC) v1.0
 * Ruta transversal: /assets/js/reloj_tcds_adorno.js
 * Diseño original basado en los prototipos TCDS de Genaro Carrasco Ozuna.
 *
 * Características de neutralidad y no invasividad:
 * - 100% ornamental y determinista: alimentado exclusivamente por el reloj del sistema en UTC.
 * - Cero permisos y cero sensores: no accede a acelerómetro, giroscopio, micrófono, GPS, batería ni red.
 * - Cápsula flotante discreta en esquina inferior derecha (plegable a medallón de 46px con un clic).
 * - Se oculta automáticamente al imprimir (@media print) y respeta la cortina del Gatekeeper SHA-256.
 */
(function () {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (document.getElementById("gco-tcds-clock-ornament")) return;

  const STORAGE_COLLAPSE_KEY = "gco_tcds_clock_collapsed_v1";

  const css = `
    #gco-tcds-clock-ornament {
      position: fixed;
      right: 14px;
      bottom: 14px;
      z-index: 9990;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 6px 12px 6px 7px;
      border-radius: 999px;
      background: radial-gradient(circle at 18% 20%, rgba(17, 24, 39, 0.94), rgba(2, 6, 23, 0.96));
      border: 1px solid rgba(53, 224, 255, 0.32);
      box-shadow: 0 8px 24px rgba(2, 6, 23, 0.32), 0 0 14px rgba(0, 229, 255, 0.14);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      color: #e5e7eb;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      user-select: none;
      cursor: pointer;
      opacity: 0.88;
      transition: opacity 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, padding 0.2s ease;
    }
    #gco-tcds-clock-ornament:hover {
      opacity: 1;
      transform: translateY(-1px);
      border-color: rgba(64, 255, 156, 0.55);
      box-shadow: 0 10px 28px rgba(2, 6, 23, 0.45), 0 0 18px rgba(0, 229, 255, 0.26);
    }
    #gco-tcds-clock-ornament.is-collapsed {
      padding: 5px;
      gap: 0;
    }
    #gco-tcds-clock-ornament.is-collapsed .tcds-orn-readout {
      display: none;
    }
    .tcds-orn-dial {
      width: 38px;
      height: 38px;
      flex-shrink: 0;
      display: block;
    }
    .tcds-orn-readout {
      display: flex;
      flex-direction: column;
      justify-content: center;
      line-height: 1.22;
      min-width: 178px;
    }
    .tcds-orn-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 9px;
      letter-spacing: 0.08em;
      color: #9ca3af;
      text-transform: uppercase;
    }
    .tcds-orn-head strong {
      color: #7df9ff;
      font-weight: 700;
    }
    .tcds-orn-formula {
      color: #c4b5fd;
      font-family: Georgia, "Times New Roman", serif;
      letter-spacing: 0.03em;
      text-transform: none;
      font-size: 9.5px;
    }
    .tcds-orn-utc {
      font-size: 11px;
      font-weight: 700;
      color: #f8fafc;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
      margin-top: 1px;
    }
    .tcds-orn-utc span.tz {
      color: #00e5ff;
      font-weight: 600;
      font-size: 9.5px;
    }
    .tcds-orn-meta {
      font-size: 9.2px;
      color: #94a3b8;
      font-variant-numeric: tabular-nums;
      margin-top: 1px;
      white-space: nowrap;
    }
    .tcds-orn-meta em {
      font-style: normal;
      color: #40ff9c;
    }
    @keyframes tcdsSpinSlow {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes tcdsSpinRev {
      0% { transform: rotate(360deg); }
      100% { transform: rotate(0deg); }
    }
    @keyframes tcdsCorePulse {
      0%, 100% { opacity: 0.72; r: 2.3px; }
      50% { opacity: 1; r: 3.1px; }
    }
    #tcdsOrnCage {
      transform-origin: 24px 24px;
      animation: tcdsSpinSlow 36s linear infinite;
    }
    #tcdsOrnSigmaInner {
      transform-origin: 24px 24px;
      animation: tcdsSpinRev 24s linear infinite;
    }
    #tcdsOrnCoreDot {
      animation: tcdsCorePulse 2s ease-in-out infinite;
    }
    @media (max-width: 600px) {
      #gco-tcds-clock-ornament {
        right: 10px;
        bottom: 10px;
        padding: 5px 10px 5px 6px;
      }
      .tcds-orn-dial { width: 34px; height: 34px; }
      .tcds-orn-utc { font-size: 10.2px; }
      .tcds-orn-meta { font-size: 8.7px; }
    }
    @media print {
      #gco-tcds-clock-ornament {
        display: none !important;
      }
    }
  `;

  function inyectarReloj() {
    if (document.getElementById("gco-tcds-clock-ornament")) return;

    const styleEl = document.createElement("style");
    styleEl.id = "gco-tcds-clock-styles";
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    let colapsado = false;
    try {
      colapsado = sessionStorage.getItem(STORAGE_COLLAPSE_KEY) === "1";
    } catch (_) {}

    const wrap = document.createElement("aside");
    wrap.id = "gco-tcds-clock-ornament";
    if (colapsado) wrap.classList.add("is-collapsed");
    wrap.setAttribute("aria-label", "Reloj ornamental UTC TCDS");
    wrap.title = "Reloj Causal TCDS · Hora exacta UTC y efeméride astronómica pasiva (clic para compactar/expandir)";

    wrap.innerHTML = `
      <svg class="tcds-orn-dial" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="tcdsGradRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#00E5FF"/>
            <stop offset="50%" stop-color="#40FF9C"/>
            <stop offset="100%" stop-color="#FF00FF"/>
          </linearGradient>
          <radialGradient id="tcdsGradCore" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stop-color="#111827"/>
            <stop offset="55%" stop-color="#020617"/>
            <stop offset="100%" stop-color="#000000"/>
          </radialGradient>
          <linearGradient id="tcdsGradNeedle" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#00E5FF"/>
            <stop offset="100%" stop-color="#FF6BFF"/>
          </linearGradient>
        </defs>

        <!-- Halo exterior y núcleo -->
        <circle cx="24" cy="24" r="21.5" stroke="url(#tcdsGradRing)" stroke-width="1.6" opacity="0.35"/>
        <circle cx="24" cy="24" r="20" stroke="url(#tcdsGradRing)" stroke-width="1.5" fill="url(#tcdsGradCore)"/>

        <!-- Jaula Tourbillon exterior (36s) -->
        <g id="tcdsOrnCage">
          <line x1="24" y1="4.5" x2="24" y2="8" stroke="#00E5FF" stroke-width="1.4"/>
          <line x1="43.5" y1="24" x2="40" y2="24" stroke="#00E5FF" stroke-width="1.2"/>
          <line x1="24" y1="43.5" x2="24" y2="40" stroke="#00E5FF" stroke-width="1.4"/>
          <line x1="4.5" y1="24" x2="8" y2="24" stroke="#00E5FF" stroke-width="1.2"/>
          <path d="M24 6.2 A17.8 17.8 0 0 1 39.2 14.8" stroke="#40FF9C" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2.5 2.5"/>
        </g>

        <!-- Anillo interno Sigma contrarrotante (24s) -->
        <g id="tcdsOrnSigmaInner">
          <circle cx="24" cy="24" r="12.2" stroke="rgba(64,255,156,0.58)" stroke-width="1.1" stroke-dasharray="2.2 4.2"/>
          <circle cx="24" cy="11.8" r="1.3" fill="#ffd700" opacity="0.9"/>
        </g>

        <!-- Aguja horaria/solar 24h UTC discreta -->
        <g id="tcdsOrnSolarHand" transform="rotate(0 24 24)">
          <line x1="24" y1="24" x2="24" y2="13.5" stroke="#ffd700" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
        </g>

        <!-- Aguja principal de segundo UTC / fase t_C -->
        <g id="tcdsOrnSecNeedle" transform="rotate(0 24 24)">
          <line x1="24" y1="26.5" x2="24" y2="7.2" stroke="url(#tcdsGradNeedle)" stroke-width="1.65" stroke-linecap="round"/>
        </g>

        <!-- Centro coherencial -->
        <circle id="tcdsOrnCoreDot" cx="24" cy="24" r="2.6" fill="#00E5FF"/>
      </svg>

      <div class="tcds-orn-readout">
        <div class="tcds-orn-head">
          <span><strong>Σ · TCDS</strong> CHRONOS</span>
          <span class="tcds-orn-formula">Q·Σ = φ</span>
        </div>
        <div class="tcds-orn-utc" id="tcdsOrnUtcText">----&#8209;--&#8209;-- · --:--:-- <span class="tz">UTC</span></div>
        <div class="tcds-orn-meta" id="tcdsOrnMetaText">DOY --- · JD -------.-- · <em>φ⊕ -.-- rad</em></div>
      </div>
    `;

    wrap.addEventListener("click", function () {
      const ahoraColapsado = wrap.classList.toggle("is-collapsed");
      try {
        sessionStorage.setItem(STORAGE_COLLAPSE_KEY, ahoraColapsado ? "1" : "0");
      } catch (_) {}
    });

    document.body.appendChild(wrap);

    const elUtc = document.getElementById("tcdsOrnUtcText");
    const elMeta = document.getElementById("tcdsOrnMetaText");
    const elSecNeedle = document.getElementById("tcdsOrnSecNeedle");
    const elSolarHand = document.getElementById("tcdsOrnSolarHand");

    const pad2 = (n) => String(n).padStart(2, "0");
    const pad3 = (n) => String(n).padStart(3, "0");

    function actualizarCronometro() {
      const nowMs = Date.now();
      const d = new Date(nowMs);

      const yyyy = d.getUTCFullYear();
      const mm = pad2(d.getUTCMonth() + 1);
      const dd = pad2(d.getUTCDate());
      const hh = pad2(d.getUTCHours());
      const mi = pad2(d.getUTCMinutes());
      const ss = pad2(d.getUTCSeconds());
      const ms = d.getUTCMilliseconds();

      // Aguja de segundos suaves (6° por segundo UTC)
      const degSec = (d.getUTCSeconds() + ms / 1000) * 6;
      // Aguja solar de 24 horas UTC (360° cada 86,400 s)
      const secOfDay = d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds() + ms / 1000;
      const fracDay = secOfDay / 86400;
      const degSolar = fracDay * 360;

      if (elSecNeedle) elSecNeedle.setAttribute("transform", `rotate(${degSec.toFixed(2)} 24 24)`);
      if (elSolarHand) elSolarHand.setAttribute("transform", `rotate(${degSolar.toFixed(2)} 24 24)`);

      if (elUtc) {
        elUtc.innerHTML = `${yyyy}-${mm}-${dd} · ${hh}:${mi}:${ss} <span class="tz">UTC</span>`;
      }

      if (elMeta) {
        // Datos astronómicos/matemáticos puros e inofensivos derivados solo del instante UTC:
        // 1) DOY: Día ordinal del año UTC (1..366)
        const startYearMs = Date.UTC(yyyy, 0, 1);
        const doy = Math.floor((nowMs - startYearMs) / 86400000) + 1;
        // 2) JD: Fecha Juliana astronómica continua (época Unix = JD 2440587.5)
        const jd = nowMs / 86400000 + 2440587.5;
        // 3) φ⊕: Fase armónica rotacional diurna UTC en radianes [0, 2π)
        const phiRad = fracDay * 2 * Math.PI;
        elMeta.innerHTML = `DOY ${pad3(doy)} · JD ${jd.toFixed(2)} · <em>φ⊕ ${phiRad.toFixed(2)} rad</em>`;
      }
    }

    actualizarCronometro();
    setInterval(actualizarCronometro, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", inyectarReloj);
  } else {
    inyectarReloj();
  }
})();
