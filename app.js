
const $=s=>document.querySelector(s);

// One-tap appearance switch. Dark mode shows the uploaded moving background.
const themeToggle=$('#themeToggle');
function applyTheme(light){
  document.body.classList.toggle('light-theme',light);
  themeToggle.textContent=light?'☾':'☀';
  themeToggle.setAttribute('aria-label','Ganti tampilan');
  document.querySelector('meta[name="theme-color"]').setAttribute('content',light?'#ffffff':'#08080d');
}
themeToggle.addEventListener('click',()=>applyTheme(!document.body.classList.contains('light-theme')));
applyTheme(false);

function showPage(pageId){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===pageId));document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.page===pageId));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>showPage(btn.dataset.page)));
document.querySelectorAll('[data-open-page]').forEach(btn=>btn.addEventListener('click',()=>showPage(btn.dataset.openPage)));
$('#tiktokShortcut').addEventListener('click',()=>showPage('tools'));
const audio=$('#music'),musicBtn=$('#musicToggle');musicBtn.addEventListener('click',async()=>{if(audio.paused){try{await audio.play();musicBtn.textContent='Ⅱ Jeda musik';$('#musicState').textContent='Sedang diputar';}catch(e){$('#musicState').textContent='Tidak dapat memutar audio';}}else{audio.pause();musicBtn.textContent='▶ Putar musik';$('#musicState').textContent='Dijeda';}});audio.addEventListener('ended',()=>{musicBtn.textContent='▶ Putar musik';});
let products=[];fetch('/products.json').then(r=>r.json()).then(data=>{products=data;renderProducts();});
function renderProducts(){const q=$('#search').value.trim().toLowerCase(),f=$('#filter').value;const list=products.filter(p=>(p.id.includes(q))&&(f==='all'||(f==='sold'?p.price==='SOLD':p.price!=='SOLD')));$('#productGrid').innerHTML=list.map(p=>{let sold=p.price==='SOLD';return `<article class="product"><div class="product-id">${p.id}</div><div class="product-bottom"><span class="price">${sold?'—':p.price}</span><span class="status ${sold?'sold':'available'}">${sold?'SOLD':'TERSEDIA'}</span></div><button class="buy" ${sold?'disabled':''} data-id="${p.id}" data-price="${p.price}">${sold?'Sudah terjual':'Beli via WhatsApp'}</button></article>`}).join('');$('#count').textContent=`Menampilkan ${list.length} dari ${products.length} item`;document.querySelectorAll('.buy:not(:disabled)').forEach(b=>b.addEventListener('click',()=>{const msg=encodeURIComponent(`Halo Admin BOS DANZ13, saya mau membeli ID ${b.dataset.id} dengan harga ${b.dataset.price}. Apakah masih tersedia?`);window.open(`https://wa.me/6283140364721?text=${msg}`,'_blank','noopener');}));}
$('#search').addEventListener('input',renderProducts);$('#filter').addEventListener('change',renderProducts);
$('#fetchBtn').addEventListener('click',async()=>{const url=$('#tiktokUrl').value.trim(),out=$('#downloadResult'),btn=$('#fetchBtn');if(!url){out.innerHTML='<p class="hint">Masukkan link TikTok terlebih dahulu.</p>';return;}if(!/tiktok\.com/i.test(url)){out.innerHTML='<p class="hint">Link harus berasal dari TikTok.</p>';return;}btn.disabled=true;btn.textContent='Memproses...';out.innerHTML='<p class="hint">Sedang mengambil informasi video...</p>';try{const r=await fetch('/api/tiktok?url='+encodeURIComponent(url));const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Gagal mengambil video.');const safeVideo=String(d.video||'');out.innerHTML=`<div class="result-box"><strong>${escapeHtml(d.title||'Video TikTok')}</strong><p class="hint">Video siap diunduh tanpa watermark.</p><div class="download-actions"><button class="primary" id="downloadVideo" type="button">⬇ Download Video Tanpa Watermark</button></div><p id="downloadHint" class="hint">File MP4 akan diunduh. Di Android, cek folder Download atau Galeri.</p></div>`;$('#downloadVideo').addEventListener('click',()=>{const hint=$('#downloadHint');hint.textContent='Mengirim file MP4 ke pengelola unduhan Android...';const downloadUrl='/api/tiktok-download?url='+encodeURIComponent(safeVideo);const a=document.createElement('a');a.href=downloadUrl;a.setAttribute('download','BOS-DANZ13-TikTok.mp4');a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();a.remove();hint.textContent='Permintaan unduhan dikirim ke browser. Periksa notifikasi unduhan atau folder Download. Jika muncul konfirmasi, pilih Download.';});}catch(e){out.innerHTML=`<p class="hint">${escapeHtml(e.message)}. Coba lagi beberapa saat.</p>`;}finally{btn.disabled=false;btn.textContent='Proses';}});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function escapeAttr(s){return escapeHtml(s).replace(/`/g,'&#96;');}


// EPEP nickname generator: render the nickname into the yellow lobby nameplate.
(()=>{
 const canvas=document.querySelector('#epepCanvas');
 if(!canvas) return;
 const ctx=canvas.getContext('2d');
 const nameInput=document.querySelector('#epepName');
 const lobbySelect=document.querySelector('#epepLobby');
 const downloadBtn=document.querySelector('#epepDownload');
 const horizontalInput=document.querySelector('#epepHorizontal');
 const horizontalValue=document.querySelector('#epepHorizontalValue');
 const verticalInput=document.querySelector('#epepVertical');
 const verticalValue=document.querySelector('#epepVerticalValue');
 const resetPosition=document.querySelector('#epepResetPosition');
 const hint=document.querySelector('#epepHint');
 const lobbyImages={};
 // Center point of the yellow nickname plate for each source lobby image (864x1536 reference).
 // Each image has a slightly different plate position, so do not use one global Y offset.
 const nameplateCenters={
   // Center each name in the usable dark area of its own yellow plate
   // (between the flag on the left and any rank badge on the right).
   1:{x:460,y:1223,maxWidth:270}, 2:{x:460,y:1223,maxWidth:245},
   3:{x:470,y:1223,maxWidth:250}, 4:{x:455,y:1223,maxWidth:285},
   5:{x:445,y:1223,maxWidth:270}, 6:{x:475,y:1239,maxWidth:275},
   7:{x:478,y:1234,maxWidth:280}, 8:{x:460,y:1223,maxWidth:275},
   9:{x:455,y:1223,maxWidth:280}, 10:{x:455,y:1223,maxWidth:280},
   11:{x:455,y:1223,maxWidth:280}, 12:{x:455,y:1223,maxWidth:280},
   13:{x:455,y:1223,maxWidth:280}, 14:{x:455,y:1223,maxWidth:280},
   15:{x:455,y:1223,maxWidth:280}, 16:{x:455,y:1223,maxWidth:280},
   17:{x:455,y:1223,maxWidth:280},
   18:{x:455,y:1223,maxWidth:280}, 19:{x:455,y:1223,maxWidth:280},
   20:{x:455,y:1223,maxWidth:280}, 21:{x:455,y:1223,maxWidth:280},
   22:{x:455,y:1223,maxWidth:280}, 23:{x:455,y:1223,maxWidth:280}
 };
 let currentImage=null;
 Array.from({length:23},(_,i)=>i+1).forEach(n=>{
   const img=new Image();
   img.src=`/media/epep-lobby-${n}.jpg`;
   img.onload=()=>{lobbyImages[n]=img;if(String(n)===lobbySelect.value) render();};
 });
 function render(){
   const img=lobbyImages[lobbySelect.value];
   if(!img) return;
   currentImage=img;
   canvas.width=img.naturalWidth; canvas.height=img.naturalHeight;
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const name=(nameInput.value.trim()||'NICKNAME KAMU').replace(/\s+/g,' ');
   let size=36;
   ctx.textAlign='center'; ctx.textBaseline='middle';
   const plate=nameplateCenters[Number(lobbySelect.value)]||{x:canvas.width*.5,y:canvas.height*.8};
   const scaleX=canvas.width/864, scaleY=canvas.height/1536;
   const maxWidth=(plate.maxWidth||canvas.width*.42)*scaleX;
   const family='"Teuton Normal", "Arial Narrow", sans-serif';
   do{
     ctx.font=`${size}px ${family}`;
     if(ctx.measureText(name).width<=maxWidth) break;
     size-=1;
   }while(size>14);
   const horizontalOffset=Number(horizontalInput?.value||0);
   const verticalOffset=Number(verticalInput?.value||0);
   const x=(plate.x+horizontalOffset)*scaleX, y=(plate.y+verticalOffset)*scaleY;
   ctx.save();
   ctx.lineJoin='round';
   ctx.shadowColor='rgba(0,0,0,.95)';ctx.shadowBlur=5;ctx.shadowOffsetY=2;
   ctx.lineWidth=4;ctx.strokeStyle='rgba(30,18,5,.95)';
   ctx.strokeText(name,x,y,maxWidth);
   const grad=ctx.createLinearGradient(0,y-size/2,0,y+size/2);
   grad.addColorStop(0,'#fff6c7');grad.addColorStop(.28,'#fffdf0');
   grad.addColorStop(.52,'#ffe889');grad.addColorStop(1,'#ffc72e');
   ctx.shadowColor='rgba(255,190,35,.45)';ctx.shadowBlur=8;
   ctx.fillStyle=grad;ctx.fillText(name,x,y,maxWidth);
   ctx.restore();
 }
 nameInput.addEventListener('input',render);
 lobbySelect.addEventListener('change',render);
 horizontalInput.addEventListener('input',()=>{
   const offset=Number(horizontalInput.value);
   horizontalValue.textContent=offset===0?'Tengah':`${offset>0?'+':''}${offset} px`;
   render();
 });
 verticalInput.addEventListener('input',()=>{
   const offset=Number(verticalInput.value);
   verticalValue.textContent=offset===0?'Tengah':`${offset>0?'+':''}${offset} px`;
   render();
 });
 resetPosition.addEventListener('click',()=>{
   horizontalInput.value='0';horizontalValue.textContent='Tengah';
   verticalInput.value='0';verticalValue.textContent='Tengah';
   render();
 });
 downloadBtn.addEventListener('click',()=>{
   if(!currentImage){hint.textContent='Lobby sedang dimuat, tunggu sebentar.';return;}
   render();
   canvas.toBlob(blob=>{
     if(!blob){hint.textContent='Gagal membuat gambar. Coba lagi.';return;}
     const url=URL.createObjectURL(blob);
     const a=document.createElement('a');
     a.href=url;a.download='BOS-DANZ13-EPEP-Nickname.png';
     document.body.appendChild(a);a.click();a.remove();
     setTimeout(()=>URL.revokeObjectURL(url),1500);
     hint.textContent='Gambar PNG berhasil disiapkan. Cek folder Download atau Galeri.';
   },'image/png');
 });
})();

// BOS DANZ13 Free Fire top-up order flow.
(()=>{
 const select=$('#ffNominal'),grid=$('#ffNominalGrid'),idInput=$('#ffPlayerId');
 if(!select)return;
 const items=[
  ['💎 5 Diamond','1.000'],['💎 12 Diamond','2.000'],['💎 50 Diamond','10.000'],['💎 70 Diamond','13.000'],['💎 91 Diamond','17.000'],['💎 140 Diamond','23.000'],['💎 355 Diamond','55.000'],['💎 720 Diamond','110.000'],['💎 1.400 Diamond','215.000'],['💎 2.100 Diamond','310.000'],['💎 3.600 Diamond','520.000'],['💎 7.200 Diamond','1.015.000'],['💎 MEMBERSHIP MINGGUAN LITE','19.000'],['💎 MEMBERSHIP MINGGUAN','31.000'],['💎 MEMBERSHIP BULANAN','90.000']
 ];
 items.forEach((item,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=`${item[0]} — Rp ${item[1]}`;select.appendChild(o);const b=document.createElement('button');b.type='button';b.className='topup-nominal';b.dataset.index=String(i);b.setAttribute('aria-pressed','false');const name=item[0].replace(/^💎\s*/, '').replace(' Diamond','');b.innerHTML=`<span class="nominal-gem">💎</span><span class="nominal-name">${name}</span><small>Rp ${item[1]}</small>`;b.addEventListener('click',()=>{select.value=String(i);grid.querySelectorAll('.topup-nominal').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});select.dispatchEvent(new Event('change',{bubbles:true}))});grid.appendChild(b)});
 let order=null;
 const selected=$('#ffSelected'),payment=$('#ffPayment'),summary=$('#ffOrderSummary'),status=$('#ffPaymentStatus');
 select.addEventListener('change',()=>{const item=items[Number(select.value)];selected.textContent=item?`${item[0]} • Rp ${item[1]}`:'Pilih nominal untuk melihat harga.'});
 $('#ffPay').addEventListener('click',()=>{
  const playerId=idInput.value.trim(),index=select.value;
  if(!/^\d{5,15}$/.test(playerId)){alert('Masukkan ID Free Fire berupa 5–15 angka.');idInput.focus();return;}
  if(index===''){alert('Pilih nominal diamond atau membership terlebih dahulu.');grid.scrollIntoView({behavior:'smooth',block:'center'});return;}
  const item=items[Number(index)];order={playerId,item:item[0],price:item[1]};
  summary.textContent=`ID: ${order.playerId}\n${order.item} • Rp ${order.price}`;
  payment.hidden=false;status.textContent='';payment.scrollIntoView({behavior:'smooth',block:'start'});
 });
 $('#ffTransferred').addEventListener('click',()=>{
  if(!order)return;
  status.textContent='Pembayaran berhasil dicatat. Mohon tunggu sebentar, admin akan memeriksa transfer dan memproses pesanan.';
  const message=[
   'HALO ADMIN BOS DANZ13, SAYA SUDAH TRANSFER TOP UP FREE FIRE.',
   `ID Free Fire: ${order.playerId}`,
   `Pesanan: ${order.item}`,
   `Total: Rp ${order.price}`,
   'Mohon cek pembayaran dan proses pesanan saya. Terima kasih.'
  ].filter(Boolean).join('\n');
  window.open(`https://wa.me/6283140364721?text=${encodeURIComponent(message)}`,'_blank','noopener');
 });
})();
