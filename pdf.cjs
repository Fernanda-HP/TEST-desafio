const PDFDocument=require('pdfkit');
const fs=require('node:fs');
const path=require('node:path');
async function generarPDF({resumen,pruebas}){
 const doc=new PDFDocument({size:'A4',margin:44,bufferPages:true});
 const stream=fs.createWriteStream('informe_pruebas.pdf');doc.pipe(stream);
 const done=new Promise((resolve,reject)=>{stream.on('finish',resolve);stream.on('error',reject);doc.on('error',reject);});
 const orange='#B65028',ink='#30343B',green='#18783C',red='#B91C1C',gray='#64748B',w=507;
 const text=(s,size=10,color=ink,bold=false)=>doc.font(bold?'Helvetica-Bold':'Helvetica').fontSize(size).fillColor(color).text(String(s),{lineGap:3});
 const heading=s=>{doc.moveDown(.6);text(s,16,orange,true);doc.moveDown(.3);};
 const page=()=>doc.addPage();
 const ensure=h=>{if(doc.y+h>doc.page.height-60)page();};
 const labels={id_cliente:'ID cliente',rut:'RUT',nombre:'Nombre',apellido:'Apellido',correo:'Correo',telefono:'Teléfono',saldo:'Saldo',estado:'Estado',fecha_registro:'Fecha registro',id:'ID',valor:'Valor'};
 const types={ID_DUPLICADO:'ID duplicado',RUT_DUPLICADO:'RUT duplicado',CORREO_INVALIDO:'Correo inválido',CORREO_VACIO:'Correo vacío',DIFERENCIA_SALDO:'Diferencia de saldo',SALDO_VACIO:'Saldo vacío',SALDO_INVALIDO:'Saldo inválido',CLIENTE_FALTANTE:'Cliente faltante',CLIENTE_ADICIONAL:'Cliente adicional',DATO_MODIFICADO:'Dato modificado'};
 const fmt=v=>v===undefined?'No disponible':v===null?'Sin registro':typeof v==='string'?(v.trim()===''?(v.length?'Solo espacios':'Vacío'):v):Array.isArray(v)?(v.length?v.map(fmt).join('\n'):'Sin registros'):typeof v==='object'?Object.entries(v).map(([k,x])=>`${labels[k]||k.replaceAll('_',' ')}: ${fmt(x)}`).join(' | '):String(v);
 const findings=v=>Array.isArray(v)?v:v?.inconsistencias;
 const outcome=v=>{const a=findings(v);return !a?'Sin evidencia disponible':!a.length?'Sin inconsistencias':a.map(x=>`${types[x.tipo]||x.tipo} — ID ${x.id_cliente}; ${labels[x.campo]||x.campo}: ${fmt(x.original)} → ${fmt(x.actual)}`).join('\n');};
 const pct=n=>resumen.total?(100*n/resumen.total).toFixed(1)+'%':'0%';
 const status=p=>({passed:'APROBADA',failed:'FALLIDA',skipped:'OMITIDA',timedOut:'TIEMPO AGOTADO',interrupted:'INTERRUMPIDA'}[p.estado]||p.estado);
 const field=(label,value)=>{text(label,9,gray,true);text(value);doc.moveDown(.3);};
 text('QA-04 | Informe ejecutivo',25,orange,true);text('Detector de inconsistencias en datos migrados',15,ink,true);text('Fecha de generación: '+new Date().toISOString());
 heading('1. Resumen ejecutivo');text('Problema: tras migrar clientes pueden aparecer duplicados, correos inválidos y diferencias de saldos.');text('Desafío: automatizar la comparación de los CSV de origen y destino con apoyo de IA.');text('Entregable: detector ejecutable, pruebas Playwright e informe de calidad.');text('Validación: identificar errores sembrados y distinguir diferencias aceptables.');
 heading('2. Flujo de automatización');
 const steps=['CSV origen + destino','Detector de inconsistencias','Pruebas Playwright','Resultados aprobados / fallidos','Generación y descarga del PDF'];
 for(let i=0;i<steps.length;i++){const y=doc.y;doc.roundedRect(100,y,395,27,5).fill('#F1F3F5');doc.font('Helvetica-Bold').fontSize(10).fillColor(ink).text(steps[i],100,y+8,{width:395,align:'center'});doc.y=y+30;if(i<steps.length-1){const yy=doc.y;doc.moveTo(297,yy).lineTo(297,yy+9).stroke(gray);doc.moveTo(293,yy+5).lineTo(297,yy+9).lineTo(301,yy+5).stroke(gray);doc.y=yy+12;}}
 heading('3. Resultados generales');
 text(`Planificadas: ${resumen.total} | Registradas: ${resumen.ejecutadas} | No ejecutadas: ${resumen.no_ejecutadas}`);
 text(`Aprobadas: ${resumen.aprobadas} (${pct(resumen.aprobadas)})`,12,green,true);text(`Fallidas: ${resumen.fallidas} (${pct(resumen.fallidas)})`,12,red,true);text(`Otros estados: ${resumen.otras}`);
 const y=doc.y+6;let x=44;for(const [n,c] of [[resumen.aprobadas,green],[resumen.fallidas,red],[resumen.otras+resumen.no_ejecutadas,gray]]){const z=w*n/(resumen.total||1);if(z>0)doc.rect(x,y,z,14).fill(c);x+=z;}doc.y=y+23;
 text('Estado de ejecución: '+(resumen.estado_general==='passed'?'Aprobada':resumen.estado_general==='failed'?'No aprobada':resumen.estado_general));
 page();heading('4. Criterios de aceptación');
 for(const s of ['Cada ID de cliente debe existir una sola vez en destino y corresponder al origen.','El RUT no debe repetirse entre clientes distintos. Se admiten puntos, espacios y cambios de mayúsculas.','El correo debe estar informado, tener formato válido y conservar su valor, ignorando mayúsculas y espacios externos.','El saldo debe ser numérico, finito, no negativo y equivalente al original, sin tolerancia monetaria.','Los demás datos deben conservarse, ignorando espacios externos. El orden de filas no afecta la comparación.','Cada prueba se aprueba si no presenta inconsistencias; las diferencias aceptables no deben generar hallazgos.']){text('• '+s);doc.moveDown(.3);}
 heading('5. Plan de pruebas');text('35 casos: 11 validaciones de errores sembrados, 8 controles de registros, 3 validaciones generales y 13 casos borde.');text('Los casos borde utilizan datos independientes en memoria. Los casos de listas vacías no validan la lectura física del CSV.');
 for(const [i,p] of pruebas.entries()){ensure(28);text(`${String(i+1).padStart(2,'0')}. ${p.prueba} — ${status(p)}`,9,p.estado==='passed'?green:p.estado==='failed'?red:gray);}
 heading('6. Conclusiones');text(resumen.fallidas?'La ejecución presenta pruebas fallidas. Revisar las inconsistencias y los posibles errores de ejecución detallados a continuación.':resumen.otras||resumen.no_ejecutadas?'La ejecución no permite concluir que todas las validaciones se aprobaron.':'No se registraron pruebas fallidas en esta ejecución.');text('Los fallos de los casos borde son escenarios independientes; no equivalen a nuevos errores del CSV base.');text('Alcance: no se valida el dígito verificador del RUT ni la existencia real del correo. Los clientes adicionales se reportan por presencia.');
 page();heading('7. Detalle de resultados por prueba');
 for(const [i,p] of pruebas.entries()){
 ensure(130);text(`${i+1}. ${p.prueba}`,12,orange,true);text(status(p),10,p.estado==='passed'?green:p.estado==='failed'?red:gray,true);
 const a=p.dato_original,b=p.dato_migrado;
 if(Array.isArray(a)&&Array.isArray(b)&&Math.max(a.length,b.length)>5){field('Dato original',`${a.length} registros`);field('Dato migrado',`${b.length} registros`);text('Comparación global: el detalle de registros individuales se encuentra en los casos específicos y en el informe JSON.');}else{field('Dato original',fmt(a));field('Dato migrado',fmt(b));}
 field('Resultado esperado',typeof p.resultado_esperado==='string'?p.resultado_esperado:fmt(p.resultado_esperado));field('Resultado obtenido',outcome(p.resultado_obtenido));
 if(p.error)text(findings(p.resultado_obtenido)?.length?'La aserción de calidad no se cumplió.':'Playwright registró un error de ejecución; consultar el informe nativo para el detalle técnico.',9,gray);
 doc.moveDown(.4);ensure(15);doc.moveTo(44,doc.y).lineTo(551,doc.y).stroke('#D8DDE3');doc.moveDown(.6);
 }
 page();heading('8. Anexo técnico | Scripts');text('Código fuente utilizado en el proyecto. Esta sección concentra el contenido técnico.');
 for(const name of ['detector.js','migracion.spec.js']){page();heading(name);const source=fs.readFileSync(path.join(__dirname,name),'utf8');doc.font('Courier').fontSize(7.5).fillColor(ink).text(source,{width:w,lineGap:2});}
 const range=doc.bufferedPageRange();for(let i=range.start;i<range.start+range.count;i++){doc.switchToPage(i);doc.font('Helvetica').fontSize(8).fillColor(gray).text(`QA-04 | ${i+1} / ${range.count}`,44,doc.page.height-30,{lineBreak:false});}doc.end();await done;
}
module.exports=generarPDF;
if(require.main===module)generarPDF(JSON.parse(fs.readFileSync('informe_pruebas.json','utf8'))).catch(e=>{console.error(e);process.exitCode=1;});
