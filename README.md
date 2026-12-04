# QA-04: calidad de datos migrados

1. Abrir la carpeta QA-04 en un entorno Node.js (por ejemplo GitHub Codespaces).
2. Ejecutar `npm install`.
3. Ejecutar `npm run detectar` para generar informe_calidad.json.
4. Ejecutar `npm test`. Playwright debe marcar FAILED cuando exista una inconsistencia y PASSED cuando no exista. El codigo de salida 1 es esperado para los datos sembrados.
5. Ejecutar `npx playwright show-report --host 0.0.0.0` en un comando separado. Abrir el puerto 9323 si se usa Codespaces.

Cada test imprime y adjunta los valores originales, migrados, esperados y obtenidos antes de la asercion. Abrir el detalle y buscar Comparacion visible.

Esperado: 13 PASSED, 22 FAILED (incluye 1 prueba global y 10 bordes invalidos). Los CSV base contienen 11 hallazgos. No se usa test.fail ni se invierte el resultado esperado: se exige ausencia de inconsistencias. Los bordes se prueban en memoria. Los saldos negativos son invalidos.

La ejecucion real de Playwright requiere instalar dependencias; no se ha confirmado en este entorno.

## Informe consolidado
Al ejecutar `npm test`, se generan `informe_pruebas.html` (abrir directamente en el navegador, con filtros por estado) y `informe_pruebas.json` (detalle estructurado), además del reporte HTML nativo de Playwright. Se incluyen los estados reales de ejecución, valores originales y migrados, resultados esperados y obtenidos, y errores de aserción. Los informes se generan incluso si hay pruebas fallidas. No se incluyen resultados de ejecución simulados.

## Informe PDF
`npm test` genera también `informe_pruebas.pdf` automáticamente, incluso con pruebas fallidas. No requiere navegador ni correo. Descargar el PDF desde el explorador de Codespaces. Para regenerarlo desde los resultados existentes: `npm run pdf`. La generación utiliza PDFKit instalado mediante npm install.

El PDF ejecutivo contiene resumen, diagrama de flujo, criterios de aceptación, plan, resultados reales, conclusiones y detalle funcional por prueba. El código fuente del detector y de Playwright se incluye exclusivamente en el anexo técnico. Las comparaciones globales muestran cantidades y remiten al JSON para los registros completos.
