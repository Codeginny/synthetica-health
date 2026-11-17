"""Genera respuestas SIMULADAS de la encuesta a clínicas para probar el análisis.

Se reemplazan por el CSV real exportado de Google Forms (mismas columnas).
"""
import csv
import random
from pathlib import Path

random.seed(23)
SALIDA = Path(__file__).resolve().parent.parent / "02-sintesis" / "respuestas_SIMULADAS.csv"

COLUMNAS = ["rol", "profesionales", "como_mide", "frecuencia_revision", "ausentismo_estimado",
            "sabe_perdida", "acciones", "horas_reportes", "ver_primero", "dispositivo",
            "confianza_sin_calculo", "confianza_con_calculo", "comentario", "acepta_test"]

COMENTARIOS = {
    "Dirección": [
        "Sé que faltan, pero no sé cuánto dinero es",
        "Quiero que me digan qué hacer, no otro gráfico",
        "Lo miro entre paciente y paciente, desde el celular",
        "Si no entiendo de dónde sale el número, no lo uso",
    ],
    "Administración": [
        "Armo el Excel de fin de mes a mano y me lleva la tarde",
        "Cruzo la agenda con la facturación para ver qué no se cobró",
        "Cada profesional me pide sus números por separado",
    ],
    "Recepción": [
        "Confirmo uno por uno por WhatsApp el día anterior",
        "Los lunes temprano es cuando más faltan",
        "No sé qué turnos ofrecer cuando alguien cancela",
    ],
    "Profesional": [
        "Me entero de las faltas cuando ya estoy esperando",
        "Quisiera ver mis números del mes sin pedírselos a nadie",
        "Una seña para los turnos de primera hora ayudaría",
    ],
}


def elegir(opciones, pesos):
    return random.choices(opciones, weights=pesos)[0]


def fila(rol):
    f = dict.fromkeys(COLUMNAS, "")
    f["rol"] = rol
    f["profesionales"] = elegir(["1 a 3", "4 a 10", "11 a 30"], [3, 5, 2])
    f["como_mide"] = elegir(["No lo mide", "A ojo", "Planilla de Excel", "Reporte del sistema de turnos"], [4, 4, 5, 2])
    f["frecuencia_revision"] = elegir(["Nunca", "Una vez por mes", "Una vez por semana", "Todos los días"], [3, 6, 3, 1])
    f["ausentismo_estimado"] = elegir(["Menos de 10 %", "10 a 20 %", "20 a 30 %", "Más de 30 %", "No sé"], [2, 5, 4, 1, 3])
    f["sabe_perdida"] = elegir(["Sí", "No"], [2, 8])
    acciones = ["Recordatorio manual por WhatsApp", "Recordatorio automático", "Seña previa", "Sobreturnos", "Nada"]
    f["acciones"] = ";".join(sorted(set(random.choices(acciones, weights=[8, 2, 2, 3, 3], k=2))))
    f["horas_reportes"] = elegir(["0", "1 a 2", "3 a 5", "Más de 5"], [2, 4, 4, 2] if rol == "Administración" else [5, 4, 2, 1])
    f["ver_primero"] = elegir(
        ["Cuánto dinero pierdo", "Qué franja falla más", "Qué hacer para mejorar", "Rendimiento por profesional"],
        {"Dirección": [4, 1, 5, 2], "Administración": [4, 2, 2, 4], "Recepción": [1, 6, 3, 1], "Profesional": [2, 3, 3, 4]}[rol],
    )
    f["dispositivo"] = elegir(["Celular", "Computadora", "Los dos"], [5, 3, 3] if rol in ("Dirección", "Profesional") else [2, 6, 2])
    f["confianza_sin_calculo"] = str(elegir([1, 2, 3, 4, 5], [2, 5, 4, 1, 0]))
    f["confianza_con_calculo"] = str(elegir([1, 2, 3, 4, 5], [0, 1, 3, 6, 3]))
    f["comentario"] = random.choice(COMENTARIOS[rol])
    f["acepta_test"] = elegir(["Sí", "No"], [3, 2])
    return f


filas = [fila(r) for r, n in [("Dirección", 7), ("Administración", 8), ("Recepción", 8), ("Profesional", 5)] for _ in range(n)]
with SALIDA.open("w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=COLUMNAS)
    w.writeheader()
    w.writerows(filas)
print(f"{len(filas)} respuestas simuladas → {SALIDA}")
