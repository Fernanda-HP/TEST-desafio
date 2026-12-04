const fs = require('node:fs');
const { parse } = require('csv-parse/sync');
const read = p => parse(fs.readFileSync(p), {columns:true,bom:true,skip_empty_lines:true});
const rut = s => s.replace(/[.\s]/g,'').toUpperCase();
function detectar(origen,destino){
 const errores=[]; const add=(tipo,id,campo,original,actual)=>errores.push({tipo,id_cliente:id,campo,original,actual});
 const grupos=new Map(); const ruts=new Map(); const src=new Map(origen.map(r=>[r.id_cliente,r]));
 for(const r of destino){const id=r.id_cliente; if(!grupos.has(id))grupos.set(id,[]); grupos.get(id).push(r); const k=rut(r.rut); if(!ruts.has(k))ruts.set(k,new Set());ruts.get(k).add(id);}
 for(const [id,rs] of grupos){if(rs.length>1)add('ID_DUPLICADO',id,'id_cliente',1,rs.length);if(!src.has(id))add('CLIENTE_ADICIONAL',id,'id_cliente',null,id);}
 for(const [k,ids] of ruts)if(ids.size>1)add('RUT_DUPLICADO',[...ids].sort().join(','),'rut',null,k);
 for(const [id,o] of src){const rs=grupos.get(id);if(!rs){add('CLIENTE_FALTANTE',id,'id_cliente',id,null);continue;}
 // Validate every distinct destination row, avoiding duplicate identical findings.
 for(const r of rs){const email=r.correo.trim();const saldo=r.saldo.trim();
 if(!email)add('CORREO_VACIO',id,'correo',o.correo,r.correo);else if(!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email))add('CORREO_INVALIDO',id,'correo',o.correo,r.correo);else if(email.toLowerCase()!==o.correo.trim().toLowerCase())add('DATO_MODIFICADO',id,'correo',o.correo,r.correo);
 if(!saldo)add('SALDO_VACIO',id,'saldo',o.saldo,r.saldo);else if(!/^[+-]?\d+(?:\.\d+)?$/.test(saldo)||!Number.isFinite(Number(saldo))||Number(saldo)<0)add('SALDO_INVALIDO',id,'saldo',o.saldo,r.saldo);else if(Number(saldo)!==Number(o.saldo))add('DIFERENCIA_SALDO',id,'saldo',o.saldo,r.saldo);
 for(const campo of ['nombre','apellido','telefono','estado','fecha_registro'])if(r[campo].trim()!==o[campo].trim())add('DATO_MODIFICADO',id,campo,o[campo],r[campo]);
 // A changed RUT is independently a migration error, unless already reported as a collision.
 if(rut(r.rut)!==rut(o.rut)&&ruts.get(rut(r.rut)).size===1)add('DATO_MODIFICADO',id,'rut',o.rut,r.rut);
 }}
 const unicos=[...new Map(errores.map(e=>[JSON.stringify(e),e])).values()];return {registros_origen:origen.length,registros_destino:destino.length,total_inconsistencias:unicos.length,inconsistencias:unicos};
}
if(require.main===module){const [a='clientes_origen.csv',b='clientes_destino.csv',out='informe_calidad.json']=process.argv.slice(2);try{const informe=detectar(read(a),read(b));fs.writeFileSync(out,JSON.stringify(informe,null,2));console.log(`Inconsistencias: ${informe.total_inconsistencias}`);}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={detectar,read};
