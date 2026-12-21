import {zipSync,strToU8} from 'fflate'
export function save(file,data){
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export function excel(title,rows){
let z={},add=(k,s)=>z[k]=strToU8('<?xml version="1.0" encoding="UTF-8"?>'+s),ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main'
add('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
for(let [path,type,target] of [['_rels/.rels','officeDocument','xl/workbook.xml'],['xl/_rels/workbook.xml.rels','worksheet','worksheets/sheet1.xml']])add(path,'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+type+'" Target="'+target+'"/></Relationships>')
add('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="SIKAD" sheetId="1" r:id="rId1"/></sheets></workbook>')
add('xl/worksheets/sheet1.xml','<worksheet xmlns="'+main+'"><cols><col min="1" max="15" width="24" customWidth="1"/></cols><sheetData>'+rows.map(r=>'<row>'+r.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
save(title+'.xlsx',zipSync(z))
}
