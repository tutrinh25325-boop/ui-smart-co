/* Smart C/O – heuristic document processing, no remote AI service. */
function detectDocument(text, name=''){
 const s=String(text).slice(0,18000), n=name.toLowerCase();
 if(/products consigned from/i.test(s)&&/form\s*e|certificate of origin/i.test(s))return 'C/O Form E';
 if(/\bpacking\s+list\b/i.test(s)||/packing[-_ ]?list/.test(n))return 'Packing List';
 if(/\bbill of lading\b|\bsea waybill\b/i.test(s)||/bill[-_ ]?of[-_ ]?lading/.test(n))return 'Bill of Lading';
 if(/tờ khai hàng hóa|tờ khai hải quan|customs declaration/i.test(s))return 'Tờ khai hải quan';
 if(/bảng kê (?:nguyên|nguy[eê]n)|bill of materials|material list/i.test(s))return 'Bảng kê nguyên liệu';
 if(/\b(?:commercial\s+)?invoice\b/i.test(s)||/invoice/.test(n))return 'Invoice';
 return 'Khác';
}
function universalInvoice(pages){
 const data={}, items=[];let totals=[], notes=[];
 const clean=s=>String(s??'').replace(/\s+/g,' ').trim();
 const numeric=s=>/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(s)?s.replace(/,/g,''):'';
 const unitRe='KGS?|PCS|PIECES?|SETS?|UNITS?|CARTONS?|CTNS?|BOXES?|BAGS?|ROLLS?|PACKAGES?|MT|TONS?|M2|M3';
 const currencies='USD|EUR|VND|CNY|THB|JPY|GBP|AUD|CAD|SGD|HKD|KRW|MYR|IDR|RMB';
 const co=/\b(?:CONG TY|CÔNG TY|CO\.?\s*,?\s*LTD\.?|LIMITED|CORPORATION|COMPANY|INC\.?|LLC)\b/i;
 for(let p=0;p<pages.length;p++){
  const words=pages[p].words.filter(w=>clean(w.text)), lines=visualLines(words);
  const title=lines.find(l=>/^(?:(?:COMMERCIAL|PROFORMA|TAX)\s+)?INVOICE$/i.test(l.text));
  const head=words.find(w=>/description\s*(?:of\s*goods)?|goods\s*description|product\s*description|tên hàng/i.test(w.text));
  const q=words.find(w=>/^(?:Q['’]?TY|QUANTITY|Số lượng)$/i.test(clean(w.text)));
  const price=words.find(w=>/unit\s*price|đơn giá/i.test(w.text));
  const amount=words.find(w=>/^(?:total\s*)?amount\b|thành tiền/i.test(clean(w.text)));
  const headers=lines.filter(l=>!head||l.y<head.y-.006);
  if(p===0){
   if(title){const names=[...new Set(lines.filter(l=>l.y<title.y&&co.test(l.text)).map(l=>l.text))];if(names.length===1)data.exporter=names[0];}
   const get=re=>{let a=[...new Set(headers.map(l=>l.text.match(re)?.[1]?.trim()).filter(Boolean))];return a.length===1?a[0]:''};
   const patterns={invoice:/\b(?:INVOICE\s*(?:NO\.?|NUMBER|#))\s*[:：]?\s*([A-Z0-9][A-Z0-9./_-]*\d[A-Z0-9./_-]*)/i,invoiceDate:/\b(?:INVOICE\s+)?DATE\s*[:：]\s*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{1,2}[- /][A-Z]{3,9}[- /]\d{2,4}|\d{4}-\d{2}-\d{2})\b/i,shipTo:/^SHIP\s+TO\s*[:：]\s*(.+?)(?=\s+INVOICE\s*(?:NO|NUMBER)|$)/i,buyer:/^(?:TO|BUYER|BILL TO)\s*[:：]\s*(.+?)(?=\s+INVOICE\s*(?:NO|NUMBER)|$)/i,consignee:/^CONSIGNEE\s*[:：]\s*(.+)$/i,etd:/^ETD\s*[:：]\s*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/i,pol:/^PORT OF LOADING\s*[:：]\s*(.+)$/i,pod:/^PORT OF DISCHARGE\s*[:：]\s*(.+)$/i,po:/\bPO\s*#?\s*[:：]\s*([A-Z0-9./_-]+)/i};
   for(const [k,re] of Object.entries(patterns)){let v=get(re);if(v)data[k]=v;}
   const po=lines.map(l=>l.text.match(patterns.po)?.[1]).filter(Boolean);if(new Set(po).size===1)data.po=po[0];
   const from=get(/^FROM\s*[:：]\s*(.+?)(?=\s+TO\s+|$)/i);if(from&&!data.pol)data.pol=from;
   const dest=get(/^FROM\s*[:：].*?\s+TO\s+(.+)$/i);if(dest)data.destination=dest;
  }
  if(!head||!q||!price||!amount||!(head.x<q.x&&q.x<price.x&&price.x<amount.x))continue;
  const top=Math.max(head.y,q.y,price.y,amount.y), itemHeader=words.find(w=>/^(?:ITEM(?:\s*(?:NO|CODE))?|NO\.?|STT|MÃ HÀNG)$/i.test(clean(w.text))&&Math.abs(w.y-head.y)<.06);
  const descMin=itemHeader? (itemHeader.x+head.x)/2-.07:Math.max(0,head.x-.14), qtyMin=q.x-.055;
  const unitWord=words.find(w=>new RegExp('^\\(?('+unitRe+')\\)?$','i').test(clean(w.text))&&Math.abs(w.y-q.y)<.06&&Math.abs(w.x-q.x)<.07);
  const headUnit=unitWord?clean(unitWord.text).replace(/[()]/g,'').toUpperCase():'';
  const currWords=words.filter(w=>Math.abs(w.y-top)<.07&&w.x>q.x&&new RegExp('\\b('+currencies+')\\b','i').test(w.text)).map(w=>w.text.match(new RegExp('\\b('+currencies+')\\b','i'))[1].toUpperCase());
  if(new Set(currWords).size===1)data.currency=currWords[0];
  const term=words.find(w=>/\b(?:FOB|CIF|CFR|C&F|EXW|FCA|CPT|CIP|DAP|DDP|DPU)\b/i.test(w.text)&&Math.abs(w.y-top)<.08);if(term)data.terms=clean(term.text);
  const foot=lines.find(l=>l.y>top+.02&&/^(?:SAY\b|AMOUNT IN WORDS|PAYMENT\b|TOTAL\b|GRAND TOTAL)/i.test(l.text));
  const end=foot?.y??1;
  const body=lines.filter(l=>l.y>top+.02&&l.y<end-.003);
  const rightPattern=new RegExp('^([\\d,.]+)\\s*(?:('+unitRe+')\\s+)?([\\d,.]+)\\s+([\\d,.]+)$','i');
  const rows=[];
  for(const l of body){const right=clean(l.words.filter(w=>w.x>=qtyMin).map(w=>w.text).join(' '));let m=right.match(rightPattern);if(!m||![m[1],m[3],m[4]].every(n=>numeric(n)))continue;
   let qty=numeric(m[1]),up=numeric(m[3]),value=numeric(m[4]);
   if(Math.abs(Number(qty)*Number(up)-Number(value))>Math.max(.025,Number(value)*.0001))continue;
   rows.push({y:l.y,qty,unit:m[2]?.toUpperCase()||headUnit,unitPrice:up,amount:value});
  }
  for(let i=0;i<rows.length;i++){
   const r=rows[i], near=words.filter(w=>Math.abs(w.y-r.y)<.009&&w.x<qtyMin);
   // Infer description start from leftmost item column; include wrapped text near the row.
   let left=near.filter(w=>itemHeader&&w.x<descMin);let desc=near.filter(w=>!itemHeader||w.x>=descMin);
   if(itemHeader&&left.length===0){let min=near.reduce((v,w)=>Math.min(v,w.x),1);let a=near.find(w=>Math.abs(w.x-min)<.004&&Math.abs(w.y-r.y)<.004&&/^[\w./-]+$/.test(clean(w.text)));if(a&&near.some(w=>w.x>a.x+.04)){left=[a];desc=near.filter(w=>w!==a);}}
   const description=visualLines(desc).map(l=>l.text).join(' ').trim();
   if(!description||!/[A-Za-zÀ-ỹ]/.test(description))continue;
   const itemCode=left.map(w=>clean(w.text)).join(' ');
   items.push({no:String(items.length+1),itemCode,description,hs:'',qty:r.qty,unit:r.unit,unitPrice:r.unitPrice,amount:r.amount});
  }
  // Read printed total when available; don't require the word TOTAL (some invoices omit it).
  const tail=lines.filter(l=>l.y>(rows.at(-1)?.y??top)+.005&&l.y<end+.004);
  for(const l of tail){let s=clean(l.words.filter(w=>w.x>=qtyMin).map(w=>w.text).join(' '));const m=s.match(new RegExp('^([\\d,.]+)\\s*(?:('+unitRe+')\\s*)?(?:('+currencies+')\\s*)?([\\d,.]+)$','i'));if(m&&numeric(m[1])&&numeric(m[4]))totals.push({qty:numeric(m[1]),unit:m[2]?.toUpperCase()||headUnit,value:numeric(m[4]),currency:m[3]?.toUpperCase()||data.currency||''});}
 }
 if(items.length){const units=[...new Set(items.map(x=>x.unit).filter(Boolean))];const sq=items.reduce((a,x)=>a+Number(x.qty),0),sv=items.reduce((a,x)=>a+Number(x.amount),0);const t=totals.at(-1);if(t){data.qty=t.qty;data.value=t.value; if(t.unit)data.qtyUnit=t.unit;if(t.currency)data.currency=t.currency; if(Math.abs(sq-Number(t.qty))>.001||Math.abs(sv-Number(t.value))>.02)notes.push('Tổng các dòng nhận diện khác tổng in trên Invoice – cần kiểm tra dòng bị thiếu.');else notes.push('Tổng dòng nhận diện khớp tổng in trên Invoice.');}else notes.push('Chưa nhận diện tổng in trên Invoice; kiểm tra độ đầy đủ của bảng.');if(units.length===1&&items.every(x=>x.unit))data.qtyUnit=units[0];if(items.length===1){data.description=items[0].description;data.unitPrice=items[0].unitPrice;} }
 return {data,items,notes};
}
let autoDetectNext=false;
async function nextQueuedFile(confirmSkip){if(pdfBusy||officeBusy||!fileQueue.length||queueCase!==selected)return;if(confirmSkip&&extractName&&!confirm('Bỏ qua tệp đang mở mà chưa lưu?'))return;await openDocument(fileQueue.shift());}
function loadDocLibrary(url,globalName){if(window[globalName])return Promise.resolve(window[globalName]);return new Promise((res,rej)=>{let s=document.createElement('script');s.src=url;s.onload=()=>window[globalName]?res(window[globalName]):rej(Error('Không tìm thấy thư viện'));s.onerror=()=>{s.remove();rej(Error('Không tải được thư viện. Kiểm tra Internet.'))};document.head.append(s);});}
async function openDocument(file){
 if(pdfBusy||officeBusy)return;resetFormE();extractFile=file;extractName=file.name;extractText='';extractData={};activeDocType=detectDocument('',file.name);render();autoDetectNext=true;
 if(/\.pdf$/i.test(file.name)){await readPDF(false);return;}
 const cid=selected;let text='';try{
  officeBusy=true;if(file.size>20*1024*1024)throw Error('Tệp vượt quá 20 MB');
  if(/\.(txt|csv|json)$/i.test(file.name))text=await file.text();
  else if(/\.docx$/i.test(file.name)){const lib=await loadDocLibrary('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js','mammoth');text=(await lib.extractRawText({arrayBuffer:await file.arrayBuffer()})).value;}
  else if(/\.xlsx?$/i.test(file.name)){const lib=await loadDocLibrary('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js','XLSX');const wb=lib.read(await file.arrayBuffer());text=wb.SheetNames.slice(0,20).map(n=>lib.utils.sheet_to_csv(wb.Sheets[n])).join('\n\n');}
  else if(file.type.startsWith('image/')){officeBusy=false;await imageOCR();return;}
  else throw Error('Định dạng chưa hỗ trợ. Hãy lưu lại dưới dạng PDF hoặc DOCX.');
  if(page!==4||selected!==cid||extractFile!==file)return;
  extractText=text;const detected=detectDocument(text,file.name);if(detected!=='Khác')activeDocType=detected;$('#docType').value=activeDocType;$('#extractText').value=text;extractData=extractForType(text,activeDocType);fillExtractFields();$('#pdfStatus').textContent='Đã đọc văn bản; nhận diện '+Object.keys(extractData).length+' trường. Bảng phức tạp cần kiểm tra thủ công.';
 }catch(e){if(page===4&&selected===cid&&extractFile===file)$('#pdfStatus').textContent=e.message;}finally{officeBusy=false;autoDetectNext=false;}
}
function savedItemEditor(items){if(!items?.length)return '';return items.map((r,i)=>'<div class="panel"><b>Dòng '+(i+1)+'</b>'+grid(Object.keys(r).map(k=>field(({no:'STT',itemCode:'Mã hàng',description:'Mô tả',hs:'HS',qty:'Số lượng',unit:'ĐVT',unitPrice:'Đơn giá',amount:'Thành tiền',criterion:'Tiêu chí',invoice:'Invoice',date:'Ngày'})[k]||k,'line_'+i+'_'+k,r[k])).join(''))+'</div>').join('');}
function readSavedItems(items,data){return (items||[]).map((r,i)=>Object.fromEntries(Object.keys(r).map(k=>{let key='line_'+i+'_'+k;let v=data[key]??r[k];delete data[key];return [k,v]})));}
function compareDocumentTotals(c){
 const ds=c.documents.filter(d=>d.items?.length);if(!ds.length)return '';
 const normalizedUnit=u=>({PIECE:'PCS',PIECES:'PCS',PC:'PCS',KGS:'KG'})[u.toUpperCase()]||u.toUpperCase();
 const sums=d=>{const by={};for(const r of d.items){const m=String(r.qty||'').trim().match(/^(\d+(?:\.\d+)?)\s*([A-Za-z]+)?$/);if(!m)return null;const u=normalizedUnit(r.unit||m[2]||'');if(!u)return null;by[u]=(by[u]||0)+Number(m[1]);}return by;};
 const rows=[];for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){let a=ds[i],b=ds[j];if(!['Invoice','Packing List','C/O Form E','Bản nháp C/O'].includes(a.type)||!['Invoice','Packing List','C/O Form E','Bản nháp C/O'].includes(b.type))continue;let x=sums(a),y=sums(b);if(!x||!y||Object.keys(x).length!==1||Object.keys(y).length!==1||Object.keys(x)[0]!==Object.keys(y)[0])continue;let u=Object.keys(x)[0];rows.push([esc(a.name),esc(b.name),esc(x[u]+' '+u),esc(y[u]+' '+u),Math.abs(x[u]-y[u])<.0001?badge('Khớp tổng nhận diện','green'):badge('Cần xác minh','amber')]);}
 return panel('Đối chiếu tổng số lượng theo đơn vị',note('Chỉ so sánh tổng dòng đã xác nhận cùng đơn vị. Không tự ghép SKU với các dòng C/O đã gộp, không xác nhận xuất xứ.')+table(['Chứng từ A','Chứng từ B','Tổng A','Tổng B','Kết quả'],rows));
}
// Delimited tables exported from spreadsheets or copied from office documents.
function parseDelimitedRows(text){
 const lines=String(text||'').split(/\r?\n/).filter(x=>x.trim());
 const split=(line,sep)=>{let out=[],s='',quoted=false;for(let i=0;i<line.length;i++){let c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"'){s+='"';i++;}else quoted=!quoted;}else if(c===sep&&!quoted){out.push(s.trim());s='';}else s+=c;}out.push(s.trim());return out;};
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
 const aliases={itemCode:['item','itemcode','sku','productcode','materialcode','mahang','masanpham','manguyenlieu'],description:['description','descriptionofgoods','goodsdescription','productdescription','productname','materialname','tenhang','tenhanghoa','tennguyenlieu','mota'],hs:['hs','hscode','hsnumber','mahs','masohs'],qty:['qty','quantity','soluong','dinhmuc'],unit:['unit','uom','dvt','donvitinh'],unitPrice:['unitprice','dongia','unitpriceusd'],amount:['amount','totalamount','totalvalue','thanh tien','thanhtien','trigia','amountusd']};
 const lookup=Object.fromEntries(Object.entries(aliases).flatMap(([k,a])=>a.map(v=>[norm(v),k])));let best=[];
 for(let sep of ['\t',',',';'])for(let h=0;h<Math.min(lines.length,100);h++){let keys=split(lines[h],sep).map(v=>lookup[norm(v)]||'');if(!keys.includes('description')||!keys.includes('qty'))continue;let rows=[];for(let i=h+1;i<lines.length&&rows.length<1000;i++){let a=split(lines[i],sep);if(a.length!==keys.length)break;let o=Object.fromEntries(keys.map((k,j)=>[k,a[j]]).filter(([k])=>k));if(!o.description||/^(?:total|grand total|tổng|cộng)$/i.test(o.description)||!/^\d[\d,.]*$/.test(o.qty||''))break;if(o.hs&&!/^\d{6}(?:\d{2})?$/.test(o.hs.replace(/\./g,'')))o.hs='';rows.push({no:String(rows.length+1),itemCode:'',description:'',hs:'',qty:'',unit:'',unitPrice:'',amount:'',...o});}if(rows.length>best.length)best=rows;}
 return best;
}
