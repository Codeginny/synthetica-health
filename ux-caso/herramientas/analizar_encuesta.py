"""Resume la encuesta a clínicas en tablas por pregunta (Markdown).

Uso: python analizar_encuesta.py [respuestas.csv]  (por defecto, las SIMULADAS)
"""
import csv
import sys
from collections import Counter
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent / "02-sintesis"
ENTRADA = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / "respuestas_SIMULADAS.csv"
SIMULADO = "SIMULADAS" in ENTRADA.name
SALIDA = BASE / ("resultados_SIMULADOS.md" if SIMULADO else "resultados.md")

filas = list(csv.DictReader(ENTRADA.open(encoding="utf-8")))
n = len(filas)
out = ["# Resultados de la encuesta a clínicas", ""]
if SIMULADO:
    out += ["> ⚠️ **DATOS SIMULADOS** — sólo para probar el análisis. Se reemplazan por las respuestas reales.", ""]
roles = Counter(f["rol"] for f in filas)
out += [f"Total: {n} respuestas · " + " · ".join(f"{r}: {c}" for r, c in roles.items()), ""]


def tabla(titulo, valores, total):
    out.extend([f"**{titulo}** (n = {total})", "", "| Respuesta | n | % |", "|---|---|---|"])
    for v, c in Counter(valores).most_common():
        out.append(f"| {v} | {c} | {round(100 * c / total)} % |")
    out.append("")


tabla("¿Cómo mide hoy el ausentismo?", [f["como_mide"] for f in filas], n)
tabla("¿Cada cuánto revisa los números?", [f["frecuencia_revision"] for f in filas], n)
tabla("Ausentismo estimado", [f["ausentismo_estimado"] for f in filas], n)
tabla("¿Sabe cuánto dinero pierde por faltas?", [f["sabe_perdida"] for f in filas], n)
tabla("Qué hace hoy contra el ausentismo (hasta 2)", [a for f in filas for a in f["acciones"].split(";")], n)
adm = [f for f in filas if f["rol"] == "Administración"]
tabla("Horas por semana armando reportes (Administración)", [f["horas_reportes"] for f in adm], len(adm))
tabla("¿Qué necesita ver primero?", [f["ver_primero"] for f in filas], n)
dire = [f for f in filas if f["rol"] == "Dirección"]
tabla("¿Qué necesita ver primero? (Dirección)", [f["ver_primero"] for f in dire], len(dire))
movil = [f for f in filas if f["rol"] in ("Dirección", "Profesional")]
tabla("¿Dónde lo miraría? (Dirección y profesionales)", [f["dispositivo"] for f in movil], len(movil))
sin = sum(int(f["confianza_sin_calculo"]) for f in filas) / n
con = sum(int(f["confianza_con_calculo"]) for f in filas) / n
out += [f"Confianza en una recomendación **sin** ver el cálculo: **{sin:.1f} / 5**", "",
        f"Confianza **viendo** el cálculo: **{con:.1f} / 5**", "",
        f"Aceptan participar del test: **{sum(f['acepta_test'] == 'Sí' for f in filas)}**", "", "## Comentarios", ""]
for rol in roles:
    out.append(f"**{rol}**")
    out += [f"- «{c}» ({k})" for c, k in Counter(f["comentario"] for f in filas if f["rol"] == rol).most_common()]
    out.append("")
SALIDA.write_text("\n".join(out), encoding="utf-8")
print("\n".join(out))
