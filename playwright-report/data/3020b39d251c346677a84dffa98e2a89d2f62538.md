# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: migracion.spec.js >> Informe completo
- Location: migracion.spec.js:14:1

# Error details

```
Error: La migracion contiene inconsistencias

expect(received).toHaveLength(expected)

Expected length: 0
Received length: 11
Received array:  [{"actual": 2, "campo": "id_cliente", "id_cliente": "1", "original": 1, "tipo": "ID_DUPLICADO"}, {"actual": "99", "campo": "id_cliente", "id_cliente": "99", "original": null, "tipo": "CLIENTE_ADICIONAL"}, {"actual": "12000001-2", "campo": "rut", "id_cliente": "1,2", "original": null, "tipo": "RUT_DUPLICADO"}, {"actual": "cliente3.example.com", "campo": "correo", "id_cliente": "3", "original": "cliente3@example.com", "tipo": "CORREO_INVALIDO"}, {"actual": "cliente4@dominio", "campo": "correo", "id_cliente": "4", "original": "cliente4@example.com", "tipo": "CORREO_INVALIDO"}, {"actual": "51000", "campo": "saldo", "id_cliente": "5", "original": "50000", "tipo": "DIFERENCIA_SALDO"}, {"actual": "59000", "campo": "saldo", "id_cliente": "6", "original": "60000", "tipo": "DIFERENCIA_SALDO"}, {"actual": null, "campo": "id_cliente", "id_cliente": "7", "original": "7", "tipo": "CLIENTE_FALTANTE"}, {"actual": "", "campo": "correo", "id_cliente": "8", "original": "cliente8@example.com", "tipo": "CORREO_VACIO"}, {"actual": "", "campo": "saldo", "id_cliente": "9", "original": "90000", "tipo": "SALDO_VACIO"}, …]
```

# Test source

```ts
  1  | const {test,expect}=require('@playwright/test');
  2  | const {execFileSync}=require('node:child_process');
  3  | const fs=require('node:fs');
  4  | const {detectar,read}=require('./detector');
  5  | const esperado=[['ID_DUPLICADO','1','id_cliente'],['RUT_DUPLICADO','1,2','rut'],['CORREO_INVALIDO','3','correo'],['CORREO_INVALIDO','4','correo'],['DIFERENCIA_SALDO','5','saldo'],['DIFERENCIA_SALDO','6','saldo'],['CLIENTE_FALTANTE','7','id_cliente'],['CORREO_VACIO','8','correo'],['SALDO_VACIO','9','saldo'],['SALDO_INVALIDO','10','saldo'],['CLIENTE_ADICIONAL','99','id_cliente']];
  6  | const calidad=true; // Quality assertions always require zero inconsistencies.
  7  | let informe,o,d;
  8  | test.beforeAll(()=>{execFileSync(process.execPath,['detector.js']);informe=JSON.parse(fs.readFileSync('informe_calidad.json','utf8'));o=read('clientes_origen.csv');d=read('clientes_destino.csv');});
  9  | async function evidencia(info,original,migrado,esperado,obtenido){const e={dato_original:original,dato_migrado:migrado,resultado_esperado:calidad?'Sin inconsistencias':esperado,resultado_obtenido:obtenido,estado_calidad:(Array.isArray(obtenido)?obtenido.length:obtenido.total_inconsistencias)===0?'PASSED':'FAILED'};const body=JSON.stringify(e,null,2);console.log(info.title+'\n'+body);await info.attach('Comparacion de datos',{body,contentType:'application/json'}); await info.attach('Comparacion visible',{body,contentType:'text/plain'});}
  10 | const filas=(a,id)=>a.filter(r=>id.split(',').includes(r.id_cliente));
  11 | const valores=(a,id,campo)=>filas(a,id).map(r=>({id:r.id_cliente,valor:r[campo]}));
  12 | for(const [tipo,id,campo] of esperado)test(`Validar calidad: ${tipo} (ID ${id})`,async({},info)=>{const h=informe.inconsistencias.filter(e=>e.tipo===tipo&&e.id_cliente===id);await evidencia(info,valores(o,id,campo),valores(d,id,campo),tipo,h);if(calidad){expect(h,`Inconsistencia detectada: ${tipo} (ID ${id})`).toHaveLength(0);return;}expect(h).toHaveLength(1);expect(h[0].campo).toBe(campo);if(!['ID_DUPLICADO','RUT_DUPLICADO','CLIENTE_FALTANTE','CLIENTE_ADICIONAL'].includes(tipo)){expect(h[0].original).toBe(filas(o,id)[0][campo]);expect(h[0].actual).toBe(filas(d,id)[0][campo]);}});
  13 | for(const id of ['11','12','13','14','15','16','17','18'])test(`Sin falso positivo: ${id}`,async({},info)=>{const h=informe.inconsistencias.filter(e=>e.id_cliente.split(',').includes(id));await evidencia(info,filas(o,id),filas(d,id),[],h);expect(h).toHaveLength(0);});
> 14 | test('Informe completo',async({},info)=>{await evidencia(info,o,d,esperado,informe);if(calidad){expect(informe.inconsistencias,"La migracion contiene inconsistencias").toHaveLength(0);return;}expect(informe.total_inconsistencias).toBe(11);expect(informe.inconsistencias.map(e=>[e.tipo,e.id_cliente].join(':')).sort()).toEqual(esperado.map(e=>e.slice(0,2).join(':')).sort());expect(informe.registros_origen).toBe(18);expect(informe.registros_destino).toBe(19);});
     |                                                                                                                                                                         ^ Error: La migracion contiene inconsistencias
  15 | for(const invertido of [false,true])test(invertido?'Orden invertido':'Origen contra origen',async({},info)=>{const b=invertido?[...o].reverse():o;const r=detectar(o,b);await evidencia(info,o,b,[],r);expect(r.total_inconsistencias).toBe(0);});
  16 | const bordes=[['Saldo cero','saldo','0','0.00',null],['Diferencia minima CLP','saldo','10000','10001','DIFERENCIA_SALDO'],['Saldo negativo equivalente','saldo','-1','-1.00','SALDO_INVALIDO'],['Saldo migrado negativo','saldo','1','-1','SALDO_INVALIDO'],['Saldo solo espacios','saldo','10000','   ','SALDO_VACIO'],['Saldo infinito','saldo','10000','Infinity','SALDO_INVALIDO'],['Correo solo espacios','correo','a@example.com','   ','CORREO_VACIO'],['Correo con espacios externos','correo','a@example.com',' a@example.com ',null],['Correo con doble arroba','correo','a@example.com','a@@example.com','CORREO_INVALIDO'],['Correo valido diferente','correo','a@example.com','b@example.com','DATO_MODIFICADO']];
  17 | for(const [nombre,campo,a,b,tipo] of bordes)test(`Borde: ${nombre}`,async({},info)=>{const x={...o[0],[campo]:a},y={...x,[campo]:b};const r=detectar([x],[y]);await evidencia(info,x,y,tipo?[tipo]:[],r);if(calidad){expect(r.inconsistencias,"Datos migrados inconsistentes").toHaveLength(0);return;}expect(r.inconsistencias.map(e=>e.tipo)).toEqual(tipo?[tipo]:[]);if(tipo){expect(r.inconsistencias[0].original).toBe(a);expect(r.inconsistencias[0].actual).toBe(b);}});
  18 | for(const [nombre,aa,bb,tipos] of [['Ambos vacios',false,false,[]],['Destino vacio',true,false,['CLIENTE_FALTANTE']],['Origen vacio',false,true,['CLIENTE_ADICIONAL']]])test(`Borde: ${nombre}`,async({},info)=>{const a=aa?[o[0]]:[],b=bb?[o[0]]:[];const r=detectar(a,b);await evidencia(info,a,b,tipos,r);expect(r.inconsistencias.map(e=>e.tipo)).toEqual(calidad?[]:tipos);});
  19 | 
```