# QA-04 – Plan de pruebas

Objetivo: detectar inconsistencias sembradas y evitar falsos positivos.
Precondiciones: Node.js 20 o superior, npm, archivos CSV y dependencias instaladas (`npm install`). No requiere navegador ni aplicación web.

## Ejecución
1. Ejecutar `npm run detectar`.
2. Revisar `informe_calidad.json`.
3. Ejecutar `npm test`.
4. Verificar 13 pruebas aprobadas y 22 fallidas en modo calidad; 11 hallazgos en CSV base.

| Caso | Condición / acción | Resultado esperado |
|---|---|---|
| 01 | Comparar ID 1 | ID_DUPLICADO, 2 registros |
| 02 | Comparar RUT de ID 1 y 2 | RUT_DUPLICADO, un grupo |
| 03 | Validar correo ID 3 | CORREO_INVALIDO |
| 04 | Validar correo ID 4 | CORREO_INVALIDO |
| 05 | Comparar saldo ID 5 | DIFERENCIA_SALDO: 50000 a 51000 |
| 06 | Comparar saldo ID 6 | DIFERENCIA_SALDO: 60000 a 59000 |
| 07 | Buscar ID 7 en destino | CLIENTE_FALTANTE |
| 08 | Validar correo ID 8 | CORREO_VACIO |
| 09 | Validar saldo ID 9 | SALDO_VACIO |
| 10 | Validar saldo ID 10 | SALDO_INVALIDO |
| 11 | Buscar ID 99 en origen | CLIENTE_ADICIONAL |
| 12 | Comparar correo ID 11 | Sin hallazgo: mayúsculas |
| 13 | Comparar nombre ID 12 | Sin hallazgo: espacios |
| 14 | Comparar RUT ID 13 | Sin hallazgo: puntos |
| 15 | Comparar saldo ID 14 | Sin hallazgo: decimales equivalentes |
| 16–19 | Comparar ID 15 a 18 | Sin hallazgos: registros intactos |
| 20 | Revisar informe completo | 18 filas origen, 19 destino, 11 hallazgos exactos |
| 21 | Comparar origen contra origen | Cero hallazgos |
| 22 | Comparar origen contra origen invertido | Cero hallazgos |

## Reglas y alcance
Origen confiable con ID único. Comparación por ID, no por posición. RUT duplicado entre ID distintos; duplicado de ID reportado una vez por grupo. Se admite normalización de correo, espacios externos, puntos del RUT y formato numérico del saldo; tolerancia monetaria cero. No se valida dígito verificador ni existencia real del correo. Los registros adicionales se reportan por su presencia, sin validar sus demás campos. Un cambio de RUT que produce colisión se reporta como duplicidad, sin duplicar el hallazgo. POC de montos pequeños; no contempla precisión monetaria arbitraria ni validación integral de esquema.

## Criterio de aprobación
Modo calidad: 13 aprobadas y 22 fallidas (11 errores base, 10 bordes invalidos y 1 informe global). La ejecución del detector termina con código 0 si genera el informe, aunque existan hallazgos; Playwright en modo calidad falla si hay inconsistencias.

## Ampliacion: 13 casos borde (35 pruebas en total)
Cada prueba imprime y adjunta al reporte HTML los datos originales, migrados, resultado esperado y obtenido, antes de las aserciones. Los casos borde usan registros aislados en memoria y no modifican los CSV base. Los casos de archivos vacios prueban el detector con listas vacias, no el parser CSV.

| Caso | Original | Migrado | Esperado |
|---|---|---|---|
| 23 | 0 | 0.00 | Sin hallazgo |
| 24 | 10000 | 10001 | DIFERENCIA_SALDO |
| 25 | -1 | -1.00 | SALDO_INVALIDO |
| 26 | 1 | -1 | SALDO_INVALIDO |
| 27 | 10000 | Espacios | SALDO_VACIO |
| 28 | 10000 | Infinity | SALDO_INVALIDO |
| 29 | a@example.com | Espacios | CORREO_VACIO |
| 30 | a@example.com | Correo con espacios externos | Sin hallazgo |
| 31 | a@example.com | a@@example.com | CORREO_INVALIDO |
| 32 | a@example.com | b@example.com | DATO_MODIFICADO |
| 33 | Sin registros | Sin registros | Sin hallazgo |
| 34 | Un registro | Sin registros | CLIENTE_FALTANTE |
| 35 | Sin registros | Un registro | CLIENTE_ADICIONAL |

Los saldos migrados negativos son invalidos, incluso si coinciden con el origen. Solo se admiten saldos numericos, finitos y mayores o iguales a cero. Un saldo negativo se reporta como SALDO_INVALIDO, no como diferencia de saldo. Ejecutar `npx playwright test --workers=1 --reporter=list,html` y abrir `npx playwright show-report`. El criterio actualizado en modo calidad es 13 aprobadas y 22 fallidas. Ejecucion Playwright pendiente de confirmacion.
