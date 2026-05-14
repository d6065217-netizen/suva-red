/**
 * SUVA — dashboard.js
 * Lógica del panel de control de red.
 * Maneja: historial en localStorage, estadísticas, UI del formulario.
 */

const Dashboard = (() => {

    // ── Constantes ──────────────────────────────────────────────────────────
    const HISTORY_KEY = "suva_history";
    const MAX_HISTORY = 20;

    // ── Clasificación de latencia ────────────────────────────────────────────
    function classify(latencia, estado) {
        if (estado !== "n") {
            return { tipo: "err", texto: "LA UNIVERSIDAD NO PERMITE EL USO DE DNS O VPN" };
        }
        if (latencia <= 50)  return { tipo: "ok",   texto: "Internet en buen estado" };
        if (latencia <= 150) return { tipo: "warn",  texto: "Internet intermedio — cancelar descargas activas" };
        return                      { tipo: "err",   texto: "Internet bajo — limitar uso de otras aplicaciones" };
    }

    // ── Historial (localStorage) ─────────────────────────────────────────────
    function loadHistory() {
        try {
            return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveHistory(history) {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }

    function addEntry(latencia, estado, resultado) {
        const history = loadHistory();
        history.unshift({
            ts: new Date().toISOString(),
            latencia,
            estado,
            tipo: resultado.tipo,
            texto: resultado.texto
        });
        saveHistory(history.slice(0, MAX_HISTORY));
    }

    function clearHistory() {
        saveHistory([]);
    }

    // ── Stats ────────────────────────────────────────────────────────────────
    function calcStats(history) {
        const validas = history.filter(e => e.estado === "n");
        const total   = history.length;
        const avg     = validas.length
            ? Math.round(validas.reduce((s, e) => s + e.latencia, 0) / validas.length)
            : "—";
        const buenas  = validas.filter(e => e.tipo === "ok").length;
        const pct     = validas.length
            ? Math.round((buenas / validas.length) * 100)
            : "—";
        const bloq    = history.filter(e => e.estado !== "n").length;

        return { total, avg, pct, bloq };
    }

    // ── Render historial ─────────────────────────────────────────────────────
    function fmtDate(iso) {
        const d = new Date(iso);
        return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short" })
             + " " + d.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
    }

    function latencyBarPct(lat) {
        // 0 ms → 0%, 300+ ms → 100%
        return Math.min(100, Math.round((lat / 300) * 100));
    }

    function renderHistory() {
        const history = loadHistory();
        const tbody   = document.getElementById("historyBody");
        const empty   = document.getElementById("historyEmpty");

        if (!tbody) return;

        if (history.length === 0) {
            tbody.innerHTML = "";
            if (empty) empty.style.display = "block";
            return;
        }

        if (empty) empty.style.display = "none";

        tbody.innerHTML = history.map(e => {
            const pct      = e.estado !== "n" ? 100 : latencyBarPct(e.latencia);
            const fillClass = e.tipo === "ok" ? "" : e.tipo === "warn" ? "warn" : "err";
            const estadoLabel = e.estado !== "n" ? "VPN/DNS" : "Directa";
            const latDisplay  = e.estado !== "n" ? "—" : `${e.latencia} ms`;

            return `
            <tr>
                <td class="text-muted">${fmtDate(e.ts)}</td>
                <td>
                    <div class="latency-bar-wrap">
                        <span>${latDisplay}</span>
                        <div class="latency-bar">
                            <div class="latency-bar-fill ${fillClass}" style="width:${e.estado !== "n" ? 100 : pct}%"></div>
                        </div>
                    </div>
                </td>
                <td>${estadoLabel}</td>
                <td><span class="badge badge-${e.tipo}">${e.tipo.toUpperCase()}</span></td>
                <td class="text-secondary" style="font-size:11px;">${e.texto}</td>
            </tr>`;
        }).join("");
    }

    function renderStats() {
        const history = loadHistory();
        const s = calcStats(history);

        const set = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        set("statTotal",   s.total);
        set("statAvg",     typeof s.avg === "number" ? s.avg + " ms" : s.avg);
        set("statPct",     typeof s.pct === "number" ? s.pct + "%" : s.pct);
        set("statBloq",    s.bloq);
    }

    // ── Resultado del servidor (Flask) ────────────────────────────────────────
    function applyServerResult() {
        // El servidor inyecta datos en el DOM vía atributos data-*
        const resultBox = document.getElementById("resultBox");
        if (!resultBox) return;

        const tipo  = resultBox.dataset.tipo  || "";
        const texto = resultBox.dataset.texto || "";

        if (!tipo) {
            resultBox.classList.add("idle");
            resultBox.textContent = "Ingrese latencia y estado de red para analizar.";
            return;
        }

        resultBox.classList.add(tipo);
        const icons = { ok: "✅", warn: "⚠️", err: "❌" };
        resultBox.innerHTML = `<span>${icons[tipo] || ""}</span><span>${texto}</span>`;
    }

    // ── Formulario: guardar en historial tras submit ───────────────────────────
    function bindForm() {
        const form = document.getElementById("analyzerForm");
        if (!form) return;

        form.addEventListener("submit", () => {
            // El submit es normal (POST → Flask).
            // Guardamos ANTES de que el navegador recargue, usando los valores del form.
            const latInput = form.querySelector("[name='latencia']");
            const estInput = form.querySelector("[name='estado']:checked");

            if (!latInput || !estInput) return;

            const latencia = parseInt(latInput.value, 10);
            const estado   = estInput.value;

            if (isNaN(latencia)) return;

            const resultado = classify(latencia, estado);
            addEntry(latencia, estado, resultado);
        });
    }

    // ── Clear button ─────────────────────────────────────────────────────────
    function bindClear() {
        const btn = document.getElementById("clearHistory");
        if (!btn) return;
        btn.addEventListener("click", () => {
            if (confirm("¿Borrar todo el historial?")) {
                clearHistory();
                renderHistory();
                renderStats();
            }
        });
    }

    // ── Init ─────────────────────────────────────────────────────────────────
    function init() {
        applyServerResult();
        renderHistory();
        renderStats();
        bindForm();
        bindClear();
    }

    return { init };

})();

document.addEventListener("DOMContentLoaded", Dashboard.init);
