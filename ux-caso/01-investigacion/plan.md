# Plan de investigación · Synthetica Health

## Objetivo
Validar si el tablero responde a cómo **dirección, administración, recepción y profesionales** deciden sobre el ausentismo, y priorizar qué mejorar primero.

## Investigación secundaria (datos reales, con fuente)
- En muchas instituciones argentinas, el ausentismo en consultorios externos está **entre el 15 y el 30 %** (CAIS 2016, 45 JAIIO · UBA): https://45jaiio.sadio.org.ar/sites/default/files/CAIS-19.pdf
- Casos puntuales: 14 % en un centro médico de Santa Fe (minería de datos) y 11,35 % en teleconsultas pediátricas (Archivos Argentinos de Pediatría, 2026).
- Los recordatorios (llamada, SMS, automáticos) bajan las faltas en promedio **un 34 %** respecto de la tasa inicial; los automáticos, un 29 %; las llamadas manuales, un 39 % (revisión sistemática): https://pmc.ncbi.nlm.nih.gov/articles/PMC3188816/
- Revisión 2023 (BMC Health Services Research): los recordatorios son la intervención más estudiada y la de mejor evidencia: https://doaj.org/article/0e86b97ed0e7434c812b16724cc9d9ac

> El supuesto del producto («los recordatorios evitan 3 de cada 10 faltas») queda **dentro** de la evidencia (29 % para recordatorios automáticos).
> La cifra «hasta un 35 % de los ingresos» de la primera portada no tenía fuente: se reemplazó por «entre el 15 y el 30 % de los turnos», con su cita, en la portada, el README y el portfolio.

## Hipótesis
| # | Hipótesis | Cómo se valida |
|---|---|---|
| H1 | Las clínicas no miden el ausentismo en dinero: lo ven como % o no lo miden | Encuesta: cómo lo mide y si sabe cuánto pierde |
| H2 | Administración pierde horas por semana armando reportes a mano | Encuesta (rol Administración) + entrevistas |
| H3 | La dirección quiere saber **qué hacer**, no sólo ver números | Encuesta: qué necesita ver primero |
| H4 | Una recomendación sin el cálculo visible no genera confianza | Confianza 1–5 sin y con el cálculo |
| H5 | Dirección y profesionales lo mirarían desde el celular | Encuesta: dispositivo |

## Métodos
1. **Encuesta segmentada por rol** (Google Forms, 4 minutos): ver `encuesta.md`.
2. **Entrevistas de 20 minutos** con 2 personas por rol que acepten en la encuesta.
3. **Auditoría heurística** del producto con capturas anotadas (leyes de UX, Gestalt, Nielsen, WCAG).
4. **Test de usabilidad** (Maze, 5 personas, 3 tareas) sobre la versión rediseñada.

## Tareas del test
1. «¿Cuánto dinero perdió la clínica por faltas en el último mes?» (éxito: lo encuentra en < 10 s).
2. «¿Qué te recomienda hacer el tablero y cómo calculó la cifra?» (éxito: abre «¿Cómo lo calculamos?»).
3. Desde el celular: «Filtrá sólo los turnos de la Dra. Ruiz» (éxito: abre los filtros y aplica).

## Métricas de éxito
- ≥ 80 % de éxito en cada tarea · tarea 1 en < 10 s · SEQ ≥ 5,5 / 7.
