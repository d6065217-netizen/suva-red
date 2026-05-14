"""
SUVA Network — app.py
Aplicación Flask: rutas y lógica de análisis de red.
"""

from flask import Flask, render_template, request

app = Flask(__name__)


# ── Lógica de negocio ────────────────────────────────────────────────────────

def analizar_red(latencia_str: str, estado: str) -> dict:
    """
    Clasifica el estado de la red.

    Retorna un dict con:
        - tipo  : "ok" | "warn" | "err"
        - texto : mensaje descriptivo
    """
    if estado != "n":
        return {
            "tipo": "err",
            "texto": "LA UNIVERSIDAD NO PERMITE EL USO DE DNS O VPN"
        }

    try:
        latencia = int(latencia_str)
    except (TypeError, ValueError):
        return {
            "tipo": "warn",
            "texto": "Solo ingrese valores numéricos"
        }

    if latencia <= 50:
        return {"tipo": "ok",   "texto": "Internet en buen estado"}
    if latencia <= 150:
        return {"tipo": "warn", "texto": "Internet intermedio — cancelar descargas activas"}

    return {"tipo": "err", "texto": "Internet bajo — limitar uso de otras aplicaciones"}


# ── Rutas ────────────────────────────────────────────────────────────────────

@app.route("/", methods=["GET", "POST"])
def home():
    resultado = ""

    if request.method == "POST":
        latencia_str = request.form.get("latencia", "")
        estado       = request.form.get("estado", "").lower()
        analisis     = analizar_red(latencia_str, estado)

        iconos = {"ok": "✅", "warn": "⚠️", "err": "❌"}
        resultado = f"{iconos.get(analisis['tipo'], '')} {analisis['texto']}"

    return render_template("index.html", resultado=resultado)


@app.route("/dashboard", methods=["GET", "POST"])
def dashboard():
    resultado_tipo  = ""
    resultado_texto = ""

    if request.method == "POST":
        latencia_str = request.form.get("latencia", "")
        estado       = request.form.get("estado", "").lower()
        analisis     = analizar_red(latencia_str, estado)

        resultado_tipo  = analisis["tipo"]
        resultado_texto = analisis["texto"]

    return render_template(
        "dashboard.html",
        resultado_tipo=resultado_tipo,
        resultado_texto=resultado_texto,
    )


# ── Entry point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(debug=True)
