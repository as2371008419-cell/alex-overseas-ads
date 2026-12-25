// A single high-resolution JPEG on an A4 landscape page. Browser-rendered
// glyphs keep Chinese names intact even on systems without Chinese fonts.
export function savePdf(canvas:HTMLCanvasElement,base:string){
  const bytes=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',0.98).split(',')[1]),c=>c.charCodeAt(0))
  const parts:Uint8Array[]=[],offsets=[0]
  let size=0
  function add(p:string|Uint8Array){
    const v=typeof p==='string'?new TextEncoder().encode(p):p
    parts.push(v);size+=v.length
  }
  function start(i:number){offsets.push(size);add(i+' 0 obj\n')}
  add('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n')
  start(1);add('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  start(2);add('<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n')
  start(3);add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Cert 4 0 R >> >> /Contents 5 0 R >>\nendobj\n')
  start(4);add('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream\nendobj\n')
  const ops='q\n842 0 0 595 0 0 cm\n/Cert Do\nQ\n'
  start(5);add('<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream\nendobj\n')
  const offset=size
  add('xref\n0 6\n0000000000 65535 f\r\n')
  offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n\r\n'))
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(parts,{type:'application/pdf'}));link.download=base+'.pdf';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
