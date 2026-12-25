// Simulator tolok tekanan rendah R32
// Kandungan modul: MODS, PARTS, V. Soalan penilaian: newExam. Sudut skala: A0, A1.
{
const $=i=>document.getElementById(i),K=14.5038,A0=28.6,A1=.7195;
const ang=p=>A0+A1*p,bar=p=>p/K,fx=(n,d)=>n.toFixed(d).replace('-','−');
// suhu tepu (°C) pada tekanan tolok p (psi), interpolasi jadual setiap 1°C
const sat=(p,g='R32')=>{const [t0,a]=PT[g];if(p<a[0]||p>a[a.length-1])return null;let i=1;while(i<a.length-1&&a[i]<p)i++;return t0+i-1+(p-a[i-1])/(a[i]-a[i-1])};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const MODS=[
['kenali','Kenali tolok','Nama dan fungsi setiap bahagian','<path d="M8 20a12 12 0 1 1 16 4M20 20l-6-8"/><circle cx="20" cy="20" r="1.5"/><path d="M12 28h16M20 9v2M10 19h2M28 19h2"/>'],
['skala','Cara membaca skala','Nilai garisan dan langkah membaca','<path d="M7 14h26v12H7zM12 14v5M16.300 14v7M20.600 14v5M25 14v7M29 14v5"/>'],
['simulasi','Simulasi jarum','Gerakkan jarum, lihat semua unit','<path d="M8 13h13M27 13h5M8 20h4M18 20h14M8 27h11M25 27h7"/><circle cx="24" cy="13" r="3"/><circle cx="15" cy="20" r="3"/><circle cx="22" cy="27" r="3"/>'],
['penukaran','Penukaran unit','psi kepada bar dan MPa','<path d="M9 16h21l-5-5M31 24H10l5 5"/>'],
['suhu','Suhu tepu R32','Hubungan tekanan dengan suhu','<path d="M15 22V11a3 3 0 0 1 6 0v11a5 5 0 1 1-6 0zM18 15v10M25 11h5M25 16h3M25 21h5"/>'],
['latihan','Latihan bacaan','Soalan rawak dan semakan automatik','<path d="M10 30l2-7L26 9l5 5-14 14zM23 12l5 5M21 31h10"/>'],
['penilaian','Penilaian','10 soalan, 100 markah','<path d="M15 11h-4v20h18V11h-4M15 9h10v5H15zM15 22l4 4 7-8"/>'],
['keselamatan','Keselamatan dan had','R32 kelas A2L dan had bacaan','<path d="M20 8l11 4v8c0 7-5 10-11 13C14 30 9 27 9 20v-8zM20 15v8M20 27v.2"/>']];
const PARTS=[
['Muka tolok','Plat yang memaparkan semua skala. Pandang tepat dari hadapan supaya tiada ralat paralaks.',0,505],
['Jarum penunjuk','Bergerak ikut arah jam apabila tekanan meningkat. Satu kedudukan jarum memberi bacaan pada semua skala serentak.','n'],
['Skala tekanan psi','Nombor di luar jalur biru, setiap 50 psi. Garisan panjang 10 psi, garisan pendek 5 psi.',421,490],
['Skala tekanan bar','Nombor di dalam jalur biru, setiap 5 bar. Garisan panjang 1 bar, garisan pendek 0.5 bar.',360,421],
['Skala suhu R32','Lengkung hitam yang paling dalam. Memberi suhu tepu R32 dalam °C.',158,212],
['Skala bahan pendingin lain','Biru: R134a. Hijau: R410A. Jalur kuning: R407C. Jangan guna skala ini untuk sistem R32.',213,365],
['Kawasan vakum','Dari 0 hingga −30 inHg (−1 bar), iaitu di bawah tekanan atmosfera. Tidak dilatih dalam simulator ini.','v'],
['Kawasan RETARD','Skala termampat dari kira-kira 360 hingga 550 psi. Jarum bergerak lebih sedikit bagi setiap psi, jadi kawasan ini bukan untuk bacaan tepat.','r']];
const rail=a=>a.map(([k,t,d,i])=>`<a href="#${k}"${k===S.view?' aria-current="page"':''}><svg viewBox="0 0 40 40" aria-hidden="true"><path class="hex" d="M20 .5L37 10.300V29.700L20 39.500 3 29.700V10.300Z" vector-effect="non-scaling-stroke"/><g class="ic" transform="translate(4 4) scale(.8)">${i}</g>${seen[k]?'<g class="tick"><circle cx="34" cy="8" r="5"/><path d="M31.500 8l2 2 3-4"/></g>':''}</svg><b>${t}</b><small>${k==='penilaian'&&seen.best!=null?`Markah terbaik ${seen.best}%`:d}</small></a>`).join('');
const fresh=()=>({view:'menu',p:120,part:4,step:0,ex:85,hide:false,zoom:false,focus:false,cv:120,cvA:'',cvF:null,lat:null,lvl:'mudah',unit:'semua',score:[0,0],exam:null,name:''});
let S=fresh();
let seen={};try{seen=JSON.parse(localStorage.getItem('r32seen'))||{}}catch{}
const mark=(k,v=1)=>{seen[k]=v;try{localStorage.setItem('r32seen',JSON.stringify(seen))}catch{}};

// ---- Muka tolok ----
const P=(r,a)=>{a*=Math.PI/180;return [(-r*Math.sin(a)).toFixed(1),(r*Math.cos(a)).toFixed(1)]};
const ln=(r1,r2,a,c,w)=>`<path d="M${P(r1,a)}L${P(r2,a)}" stroke="${c}" stroke-width="${w}"/>`;
const arc=(r,a,b)=>`M${P(r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${P(r,b)}`;
const tx=(r,a,s,c,z,f=180)=>{const [x,y]=P(r,a);return `<text x="${x}" y="${y}" transform="rotate(${(a+f).toFixed(2)} ${x} ${y})" fill="${c}" font-size="${z}" text-anchor="middle" dominant-baseline="central">${s}</text>`};
const B='#164a94',G='#5c9c10',N='#1a1a1a',D='#1d3557';
{const lug=[0,45,90,135,180,225,270,315].map(a=>a===180?'':`<g transform="rotate(${a})"><path d="M-92-606Q0-624 92-606L104-560H-104Z" fill="url(#gl)"/><path d="M-86-603Q0-620 86-603" fill="none" stroke="#8fc0ff" stroke-width="4" opacity=".7"/></g>`).join('');
 let h=`<defs><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4f9bff"/><stop offset=".35" stop-color="#1259c9"/><stop offset="1" stop-color="#062a6e"/></linearGradient><linearGradient id="gl" gradientUnits="userSpaceOnUse" x1="0" y1="-620" x2="0" y2="-556"><stop stop-color="#3b86ee"/><stop offset="1" stop-color="#0b44a4"/></linearGradient><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".3" stop-color="#8e9db2"/><stop offset=".55" stop-color="#e9eff7"/><stop offset="1" stop-color="#66758c"/></linearGradient><linearGradient id="br" x1="0" x2="1"><stop stop-color="#6d4a12"/><stop offset=".3" stop-color="#ffe3a0"/><stop offset=".6" stop-color="#c8953a"/><stop offset="1" stop-color="#5a3b0c"/></linearGradient><linearGradient id="gs" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0a1a33" stop-opacity=".55"/><stop offset=".5" stop-color="#0a1a33" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient><radialGradient id="gf" cx=".4" cy=".32" r=".8"><stop stop-color="#fff"/><stop offset=".7" stop-color="#fbfcfe"/><stop offset="1" stop-color="#e3e9f2"/></radialGradient><radialGradient id="gc" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".45" stop-color="#a9b4c4"/><stop offset="1" stop-color="#3b4658"/></radialGradient><radialGradient id="sh"><stop offset=".86" stop-color="#010814" stop-opacity=".75"/><stop offset="1" stop-color="#010814" stop-opacity="0"/></radialGradient></defs>
 <circle cx="14" cy="30" r="660" fill="url(#sh)"/><path d="M-44 570H44V650H-44Z" fill="url(#br)"/><path d="M-62 640H62V705H-62Z" fill="url(#br)"/><path d="M-30 640V705M30 640V705" stroke="#5a3b0c" stroke-width="3" opacity=".6"/>
 <g transform="translate(10 18)" opacity=".95"><circle r="588" fill="#041d4d"/></g>${lug}<circle r="586" fill="url(#gb)"/><circle r="583" fill="none" stroke="#9cc8ff" stroke-width="3" opacity=".55"/><path d="M-104 548H104L84 612Q0 628-84 612Z" fill="url(#gb)" stroke="#6aaaf8" stroke-width="2"/><text y="594" text-anchor="middle" font-family="'Barlow Condensed','Arial Narrow',sans-serif" font-weight="700" font-size="42" fill="#fff">R32</text>
 <circle r="536" fill="url(#gm)"/><circle r="516" fill="#0a1a33"/><circle r="508" fill="url(#gf)"/><path id="hi" fill="none" stroke="#ffdf8a"/><g font-family="'Barlow Condensed','Arial Narrow',sans-serif" font-weight="600" fill="none">`;
 h+=`<path d="${arc(422,16.6,289.4)}" stroke="${B}" stroke-width="52"/><path d="${arc(446,289,343)}${arc(399,289,343)}" stroke="${B}" stroke-width="5"/>`+ln(396,449,342.5,B,8)+`<path d="${arc(421,18,288)}" stroke="#fff" stroke-width="3"/>`;
 for(let p=0;p<=360;p+=5)h+=ln(421,p%10?433:441,ang(p),'#fff',3);
 for(let b=-1;b<=24.5;b+=.5)h+=ln(421,b%1?410:402,ang(b*K),'#fff',3);
 for(let p=0;p<=350;p+=50)h+=tx(472,ang(p),p,B,36);
 for(let b=0;b<=25;b+=5)h+=tx(376,ang(b*K),b,B,34);
 h+=tx(472,18,'−30',B,32)+tx(376,18,'−1',B,28)+tx(472,342,550,B,34)+tx(376,342,38,B,32);
 [...'DRATER'].forEach((c,i)=>h+=tx(422,298+i*7.6,c,N,32,0));
 const scale=(g,r,dir,c,fine,lab,z,skip=[])=>{const [t0,a]=PT[g];let s=`<path d="${arc(r,ang(a[0]),ang(a[a.length-1]))}" stroke="${c}" stroke-width="3"/>`;
  a.forEach((p,i)=>{const t=t0+i,st=t<-30?5:t<fine?2:1;if(t%st)return;const M=t%10===0;s+=ln(r,r+dir*(M?18:11),ang(p),c,M?4:2.5);if(M&&!skip.includes(t))s+=tx(lab,ang(p),(''+t).replace('-','−'),c,z)});return s};
 const c7=PT.R407C[1];
 h+=`<g id="others"><path d="${arc(329,ang(c7[0]),ang(c7[c7.length-1]))}" stroke="#eebf45" stroke-width="20"/>`+scale('R407C',320,1,D,-10,354,25,[-40])+scale('R410A',313,-1,G,-10,278,25,[-50])+scale('R134a',216,1,B,30,249,25,[-20])+`</g>`;
 h+=scale('R32',206,-1,N,20,174,27,[-50,-30]);
 h+=`<g text-anchor="middle"><text y="-68" font-size="44" fill="${B}">R32</text><text y="86" font-size="34" fill="${N}">Kelas 1.6</text><text y="128" font-size="32" fill="${N}">°C</text><g font-size="27"><text y="222" fill="${N}">R32</text><g id="legend"><text y="256" fill="${B}">R134a</text><text y="290" fill="${G}">R410A</text><text y="324" fill="${D}">R407C</text></g><text y="392" fill="${B}" font-size="32">bar</text><text y="438" fill="${B}" font-size="32">psi</text></g></g>`;
 h+=`</g><circle r="502" fill="none" stroke="url(#gs)" stroke-width="13"/><path d="M-9-96L-7 0-1.600 432H1.600L7 0 9-96Z" id="nsh" fill="#0a1a33" opacity=".22"/><circle cx="7" cy="11" r="36" fill="#0a1a33" opacity=".3"/><g id="ndl"><path d="M-11-96L-8 0-3 424 0 440 3 424 8 0 11-96Z" fill="#d81e16" stroke="#fff" stroke-width=".8"/><path d="M-11-96L-8 0-3 424 0 440V-96Z" fill="#ff5445"/></g><circle r="34" fill="url(#gc)" stroke="#2a3444" stroke-width="2"/><circle r="13" fill="url(#br)"/><path d="M-470-150A493 493 0 0 1-150-470" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>`;
 $('dial').innerHTML=h}
let cur=S.p,raf=0;
const place=p=>{cur=p;$('ndl').setAttribute('transform',`rotate(${ang(p)})`);$('nsh').setAttribute('transform',`translate(7 11) rotate(${ang(p)})`);const [x,y]=P(300,ang(p));$('dial').setAttribute('viewBox',S.zoom?`${x-215} ${y-215} 430 430`:'-625 -625 1250 1330')};
const needle=(p,quick)=>{cancelAnimationFrame(raf);if(quick||matchMedia('(prefers-reduced-motion:reduce)').matches)return place(p);const a=cur,t0=performance.now();const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/600)),e=1-(1-k)**3;place(a+(p-a)*e);if(k<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
const hi=(r1,r2)=>{const e=$('hi');if(r1==null){e.setAttribute('d','');return}
 if(r1==='n')r1=[0,440,ang(S.p)-3,ang(S.p)+3];else if(r1==='v')r1=[360,490,16,28.6];else if(r1==='r')r1=[360,490,289,344];else r1=[r1,r2,14,346];
 const [a,b,c,d]=r1;e.setAttribute('d',arc((a+b)/2,c,d));e.setAttribute('stroke-width',b-a)};

// ---- Soalan ----
const U={psi:['psi',2.5,0],bar:['bar',.25,2],MPa:['MPa',.025,3],C:['°C',1,1]};
const val=(p,u)=>u==='psi'?p:u==='bar'?bar(p):u==='MPa'?bar(p)/10:sat(p);
const num=s=>{s=String(s).trim().replace(/−/g,'-').replace(',','.');return s===''||isNaN(s)?null:+s};
const good=(a,p,u,tol)=>Math.abs(a-val(p,u))<=(tol??U[u][1])+1e-6;
const how=(p,u)=>{const v=fx(val(p,u),U[u][2]);
 if(u==='psi'){const m=Math.floor(p/50)*50,n=Math.floor((p-m)/5),r=p-m-n*5;return `Nombor utama sebelum jarum: ${m}. Tambah ${n} garisan × 5 psi${r?`, kemudian anggar ${r} psi antara garisan`:''}. Bacaan: ${p} psi.`}
 if(u==='bar')return `Baca pada skala dalam jalur biru, setiap garisan pendek 0.5 bar. Semakan: ${p} ÷ 14.5038 = ${v} bar.`;
 if(u==='MPa')return `${p} ÷ 14.5038 = ${fx(bar(p),2)} bar. Kemudian ÷ 10 = ${v} MPa.`;
 return `Baca pada lengkung hitam paling dalam, bukan skala berwarna. Suhu tepu: ${v} °C.`};
const why=(a,p,u)=>{
 if(u==='C'){if(good(-a,p,u))return 'Semak tanda negatif atau positif.';for(const g of['R410A','R407C','R134a']){const t=sat(p,g);if(t!=null&&Math.abs(a-t)<=1)return `Nilai ini sepadan dengan skala ${g}. Gunakan skala R32.`}if(good(a,p,'psi'))return 'Itu bacaan tekanan, bukan suhu.'}
 else{for(const o of['psi','bar','MPa'])if(o!==u&&good(a,p,o,o==='MPa'?.01:undefined))return `Itu nilai dalam ${o}, bukan ${u}.`;if(u==='psi'&&Math.abs(a-p)<=12)return 'Hampir betul. Kira semula garisan: setiap garisan pendek ialah 5 psi.'}
 return 'Tentukan skala dahulu, kemudian kira garisan dari nombor utama sebelum jarum.'};
const newLat=()=>{const u=S.unit==='semua'?pick(['psi','bar','MPa','C']):S.unit;let p;do p=S.lvl==='mudah'?rnd(10,40)*5:rnd(20,300);while(S.lat&&p===S.lat.p);S.lat={p,u,a:'',f:null,t:0}};
const ask=u=>u==='C'?'Berapakah suhu tepu R32 pada kedudukan jarum ini?':u==='MPa'?'Baca tekanan, kemudian tukarkan kepada MPa.':`Berapakah bacaan tekanan dalam ${u}?`;
const newExam=()=>{const q=(l,t,right,wrong,e)=>({l,t,o:mix([right,...wrong]),r:right,e}),n=(l,t,p,u,show,tol)=>({l,t,p,u,show,tol});
 const c1=pick([80,100,120,140]),c2=pick([50,160,180,200]),v=mix(Array.from({length:23},(_,i)=>50+i*5));
 S.exam={i:0,a:[],end:false,q:[
 q(1,'Tolok manakah digunakan untuk membaca tekanan bahagian sedutan?','Tolok biru di sebelah kiri',['Tolok merah di sebelah kanan','Mana-mana tolok, bacaannya sama','Tolok merah apabila sistem beroperasi'],'Tolok tekanan rendah berwarna biru dan disambung pada bahagian sedutan.'),
 q(1,'Lihat muka tolok. Yang manakah skala suhu tepu R32?','Lengkung hitam yang paling dalam',['Lengkung hijau di tengah','Jalur kuning di tengah','Lengkung biru bernombor hingga 80'],'R32 ditulis hitam. Hijau ialah R410A, kuning R407C dan biru R134a.'),
 n(2,'Berapakah bacaan tekanan dalam psi?',v[0],'psi',1),n(2,'Berapakah bacaan tekanan dalam bar?',v[1],'bar',1),
 n(2,`Tukarkan ${c1} psi kepada bar.`,c1,'bar',0,.05),n(2,`Tukarkan ${c2} psi kepada MPa.`,c2,'MPa',0,.005),
 n(3,'Berapakah suhu tepu R32 pada kedudukan jarum ini?',v[2],'C',1),
 q(3,'Apakah maksud suhu tepu R32?','Suhu cecair dan wap berada dalam keseimbangan pada tekanan tertentu',['Suhu udara yang keluar daripada unit dalaman pada kelajuan kipas tertentu','Suhu sebenar permukaan paip sedutan pada bila-bila masa','Suhu maksimum yang dibenarkan pada pemampat'],'Suhu tepu bergantung pada tekanan. Ia bukan suhu udara atau suhu paip.'),
 q(3,'Tekanan tepu R32 naik dari 100 psi ke 140 psi. Apakah yang berlaku kepada suhu tepu?','Naik daripada kira-kira −0.9 °C kepada 8.8 °C',['Turun daripada kira-kira 8.8 °C kepada −0.9 °C','Kekal kerana jenis bahan pendingin tidak berubah','Naik daripada kira-kira 6.9 °C kepada 9.7 °C'],'Tekanan tepu dan suhu tepu naik bersama. Nilai 6.9 dan 9.7 ialah tekanan dalam bar.'),
 q(3,'Bacaan sedutan ialah 80 psi. Bolehkah anda terus mengesahkan sistem kekurangan bahan pendingin?','Tidak, perlu juga suhu paip, aliran udara dan beban',['Ya, setiap bacaan di bawah 100 psi bermaksud kurang gas','Ya, jika jarum tidak bergerak selama satu minit','Tidak, kerana tolok biru hanya mengukur vakum'],'Tekanan rendah juga boleh berpunca daripada penapis kotor, aliran udara lemah atau beban rendah.')]}};
const right=(q,a)=>q.o?a===q.r:good(a,q.p,q.u,q.tol);

// ---- Paparan modul ----
const read=()=>{const t=sat(S.p),m=S.hide;return [['psi',S.p],['bar',fx(bar(S.p),2)],['MPa',fx(bar(S.p)/10,3)],['°C suhu tepu R32',t==null?'–':fx(t,1)]].map(([u,v])=>`<div><b>${m?'?':v}</b><span>${u}</span></div>`).join('')};
const curve=()=>{const X=p=>40+p*1.02,Y=t=>205-(t+55)*1.9,[t0,a]=PT.R32,t=sat(S.p),pts=a.map((p,i)=>[p,t0+i]).filter(z=>z[0]>=0&&z[0]<=350);
 return `<svg viewBox="0 0 410 240" width="100%" role="img" aria-label="Lengkung tekanan melawan suhu tepu R32" font-size="13" fill="var(--mute)">${[-40,-20,0,20,40].map(v=>`<path d="M40 ${Y(v)}H400" stroke="var(--line)"/><text x="34" y="${Y(v)+4}" text-anchor="end">${(''+v).replace('-','−')}</text>`).join('')}${[0,100,200,300].map(v=>`<text x="${X(v)}" y="222" text-anchor="middle">${v}</text>`).join('')}<text x="400" y="237" text-anchor="end">Tekanan, psi (tolok)</text><text x="40" y="12">Suhu tepu, °C</text><path d="M${pts.map(z=>X(z[0]).toFixed(1)+' '+Y(z[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--blue)" stroke-width="3"/>${t==null?'':`<path d="M${X(S.p)} 205V${Y(t)}H40" fill="none" stroke="var(--ink)" stroke-dasharray="4 4"/><circle cx="${X(S.p)}" cy="${Y(t)}" r="7" fill="var(--yel)" stroke="var(--ink)" stroke-width="2"/>`}</svg>`};
const live={simulasi:()=>`<div class="read">${read()}</div>`,
 suhu:()=>`${sat(S.p)==null?`<p>Pada ${S.p} psi, jarum melepasi hujung skala R32.</p>`:`<p>Pada <b>${S.p} psi</b>, suhu tepu R32 ialah <b>${fx(sat(S.p),1)} °C</b>.</p>`}${curve()}<table><thead><tr><th>psi (tolok)</th><th>bar</th><th>Suhu tepu °C</th></tr></thead><tbody>${[60,80,100,120,140,160,180,200].map(p=>`<tr class="${p===S.p?'on':''}"><td>${p}</td><td>${fx(bar(p),2)}</td><td>${fx(sat(p),1)}</td></tr>`).join('')}</tbody></table>`};
const btn=(a,v,t,on)=>`<button data-a="${a}" data-v="${v}"${on==null?'':` aria-pressed="${!!on}"`}>${t}</button>`;
const V={
menu:()=>'',
kenali:()=>`<h2>Kenali tolok</h2><p>Tekan nama bahagian. Kawasannya akan diserlahkan pada tolok.</p><div class="row">${PARTS.map((x,i)=>btn('part',i,x[0],i===S.part)).join('')}</div><div class="note"><h3 style="margin:0">${PARTS[S.part][0]}</h3><p>${PARTS[S.part][1]}</p></div>`,
skala:()=>{const p=S.ex,m=Math.floor(p/50)*50,n=(p-m)/5,s=[`Pandang tepat dari hadapan, sejajar dengan hujung jarum.`,`Pilih skala: psi berada di luar jalur biru.`,`Cari nombor utama sebelum jarum: <b>${m}</b>.`,`Kira garisan selepas ${m}: ${n} garisan × 5 psi = <b>${n*5}</b>.`,`Jumlahkan dan tulis unit: ${m} + ${n*5} = <b>${p} psi</b>.`];
 return `<h2>Cara membaca skala</h2><ol class="steps">${s.slice(0,S.step+1).map((x,i)=>`<li class="${i===S.step?'on':''}">${x}</li>`).join('')}</ol><div class="row">${S.step<4?'<button class="go" data-a="step" data-v="1">Langkah seterusnya</button>':'<button class="go" data-a="newex">Contoh lain</button>'}${S.step?btn('step',-1,'Kembali'):''}</div>
 <h3>Nilai setiap garisan</h3><table><thead><tr><th>Skala</th><th>Nombor</th><th>Garisan panjang</th><th>Garisan pendek</th></tr></thead><tbody><tr><td>psi</td><td>50</td><td>10</td><td>5</td></tr><tr><td>bar</td><td>5</td><td>1</td><td>0.5</td></tr><tr><td>R32 °C</td><td>10</td><td>10</td><td>2, atau 1 selepas 20 °C</td></tr></tbody></table><p>Di bawah −30 °C, garisan pendek skala R32 bernilai 5 °C. Jika jarum berhenti antara dua garisan, anggar separuh atau suku sela.</p>`},
simulasi:()=>`<h2>Simulasi jarum</h2><p>Gerakkan peluncur, atau pilih nilai tekanan.</p><div class="row">${[80,100,120,140,160].map(p=>btn('set',p,p+' psi')).join('')}${btn('rand',0,'Rawak')}</div><div id="live"></div><div class="row"><button class="go" data-a="hide">${S.hide?'Tunjukkan bacaan':'Sembunyikan bacaan'}</button></div><p>Untuk latihan dalam kelas: sembunyikan bacaan, tekan Rawak, minta pelajar membaca jarum, kemudian tunjukkan jawapan.</p>`,
penukaran:()=>`<h2>Penukaran unit</h2><div class="note"><p><b>bar = psi ÷ 14.5038</b></p><p><b>MPa = bar ÷ 10</b></p></div><p>Contoh: 120 psi ÷ 14.5038 = 8.27 bar. Kemudian 8.27 ÷ 10 = 0.827 MPa.</p><h3>Cuba sendiri</h3><p>Tukarkan <b>${S.cv} psi</b> kepada bar, dua tempat perpuluhan.</p><form class="row" data-f="cv"><input class="ans" id="cvA" inputmode="decimal" autocomplete="off" aria-label="Jawapan dalam bar" value="${esc(S.cvA)}"><span>bar</span><button class="go">Semak</button><button type="button" data-a="cvnew">Nilai lain</button></form>${S.cvF?`<p class="fb ${S.cvF[0]?'ok':'bad'}">${S.cvF[1]}</p>`:''}<h3>Jadual rujukan</h3><table><thead><tr><th>psi</th><th>bar</th><th>MPa</th></tr></thead><tbody>${[50,80,100,120,140,160,180,200].map(p=>`<tr><td>${p}</td><td>${fx(bar(p),2)}</td><td>${fx(bar(p)/10,3)}</td></tr>`).join('')}</tbody></table>`,
suhu:()=>`<h2>Suhu tepu R32</h2><p>Pada suhu tepu, cecair dan wap R32 berada dalam keseimbangan. Tekanan naik, suhu tepu naik. Ini bukan suhu paip atau suhu udara.</p><p>Cara membaca: ikut jarum dari skala psi terus ke lengkung hitam yang paling dalam.</p><div id="live"></div><p>Jadual ini menggunakan tekanan tolok (psig), iaitu tekanan yang ditunjukkan oleh jarum, bukan tekanan mutlak (psia).</p>`,
latihan:()=>{const L=S.lat,pill=(a,v,t,c)=>btn(a,v,t,c===v);return `<h2>Latihan bacaan</h2><div class="row">${pill('lvl','mudah','Jarum pada garisan',S.lvl)}${pill('lvl','susah','Antara garisan',S.lvl)}</div><div class="row">${[['semua','Semua'],['psi','psi'],['bar','bar'],['MPa','MPa'],['C','Suhu tepu']].map(x=>pill('unit',x[0],x[1],S.unit)).join('')}</div><h3>${ask(L.u)}</h3><form class="row" data-f="lat"><input class="ans" id="latA" autocomplete="off" aria-label="Jawapan" value="${esc(L.a)}" ${L.f?.[0]?'disabled':''}><span>${U[L.u][0]}</span>${L.f?.[0]?'':'<button class="go">Semak</button>'}</form>${L.f?`<p class="fb ${L.f[0]?'ok':'bad'}">${L.f[1]}</p>`:''}<div class="row">${L.f?.[0]||L.show?'<button class="go" data-a="next">Soalan seterusnya</button>':btn('show',0,'Tunjuk jalan kira')}</div>${L.f?.[0]||L.show?`<div class="note"><p>${how(L.p,L.u)}</p></div>`:''}<p>Betul pada cubaan pertama: <b>${S.score[0]}</b> daripada <b>${S.score[1]}</b> soalan. Jawapan diterima dalam lingkungan ±${U[L.u][1]} ${U[L.u][0]}.</p>`},
penilaian:()=>{const E=S.exam;
 if(!E)return `<h2>Penilaian</h2><p>10 soalan, 10 markah setiap satu. Jawapan dan penerangan dipaparkan selepas soalan terakhir.</p><table><thead><tr><th>Tahap</th><th>Kemahiran</th><th>Markah</th></tr></thead><tbody><tr><td>1</td><td>Mengenal komponen dan skala</td><td>20</td></tr><tr><td>2</td><td>Membaca tekanan dan menukar unit</td><td>40</td></tr><tr><td>3</td><td>Mentafsir tekanan dan suhu tepu R32</td><td>40</td></tr></tbody></table><p><label for="name">Nama pelajar</label><br><input class="ans name" id="name" value="${esc(S.name)}"></p><button class="go" data-a="start">Mula penilaian</button>`;
 if(E.end){const ok=E.q.map((q,i)=>right(q,E.a[i])),tot=ok.filter(Boolean).length*10,lv=l=>[E.q.filter((q,i)=>q.l===l&&ok[i]).length*10,[20,40,40][l-1]];
 return `<h2>${S.name?esc(S.name)+': ':'Markah: '}${tot}%</h2>${['Komponen dan skala','Bacaan dan penukaran unit','Tafsiran tekanan dan suhu tepu'].map((t,i)=>{const [a,b]=lv(i+1);return `<div class="lvl">${t}: <b>${a}/${b}</b><div><div style="width:${a/b*100}%"></div></div></div>`}).join('')}<div class="row"><button class="go" data-a="start">Cuba set baharu</button><button data-a="copy">Salin keputusan</button><span id="cp" role="status"></span></div><h3>Semakan jawapan</h3>${E.q.map((q,i)=>`<div class="q"><p><b>${i+1}. ${q.t}</b></p><p class="${ok[i]?'ok':'bad'}">${ok[i]?'Betul':'Salah'}. Jawapan anda: ${q.o?q.o.includes(E.a[i])?E.a[i]:'':String(E.a[i]).replace('-','−')+' '+U[q.u][0]}</p><p>${q.o?(ok[i]?'':`Jawapan: ${q.r}. `)+q.e:q.show?how(q.p,q.u):how(q.p,q.u).replace(/^Baca[^.]*0\.5 bar\. Semakan: /,'')}</p></div>`).join('')}`}
 const q=E.q[E.i];return `<h2>Soalan ${E.i+1} daripada 10</h2><h3>${q.t}</h3>${q.o?`<div class="opts">${q.o.map((o,i)=>btn('opt',i,o)).join('')}</div>`:`<form class="row" data-f="exam"><input class="ans" id="exA" autocomplete="off" aria-label="Jawapan"><span>${U[q.u][0]}</span><button class="go">Hantar</button></form><p id="exE" class="bad"></p>${q.show?'<p>Rujuk jarum pada tolok. Zum boleh digunakan.</p>':''}`}`},
keselamatan:()=>`<h2>Keselamatan dan had</h2><ul><li><b>R32 ialah bahan pendingin A2L</b>, mudah terbakar pada tahap rendah. Elakkan punca nyalaan, pastikan pengudaraan baik dan ikut prosedur bengkel.</li><li><b>Tekanan sahaja tidak mengesahkan kerosakan.</b> Semak juga suhu paip, suhu udara, aliran udara dan beban.</li><li><b>Suhu tepu bukan suhu paip sedutan.</b> Perbezaan kedua-duanya digunakan untuk mengira superheat.</li><li><b>Tekanan tolok bukan tekanan mutlak.</b> Tekanan mutlak ≈ tekanan tolok + 14.7 psi pada aras laut.</li><li><b>Tolok analog ada ralat.</b> Kelas 1.6 bermaksud ralat dibenarkan ialah 1.6% daripada skala penuh, bukan daripada nilai yang dibaca.</li></ul><div class="note"><p>Simulator ini ialah bahan bantu mengajar. Ia tidak menggantikan pengukuran sebenar atau jadual P-T pengeluar, dan tidak merangkumi pengecasan, pemvakuman, recovery atau pump down.</p></div>`};

const testing=()=>S.view==='latihan'||S.view==='penilaian'&&S.exam&&!S.exam.end;
const target=()=>{if(S.view==='skala')return S.ex;if(S.view==='latihan')return S.lat.p;if(testing()){const q=S.exam.q[S.exam.i];return q.show?q.p:0}return S.p};
const glow=()=>{if(S.view==='kenali')hi(PARTS[S.part][2],PARTS[S.part][3]);else if(S.view==='skala'&&S.step)hi(421,490);else if(S.view==='suhu')hi(158,212);else hi()};
const drawLive=()=>{const e=$('live');if(e)e.innerHTML=live[S.view]()};
const panel=()=>{$('press').value=S.p;$('press').setAttribute('aria-valuetext',S.view==='simulasi'&&S.hide?'disembunyikan':S.p+' psi');$('slide').hidden=testing()||S.view==='skala';$('zoom').setAttribute('aria-pressed',S.zoom);$('focus').setAttribute('aria-pressed',S.focus);$('dial').classList.toggle('zoom',S.zoom);
 const ex=S.view==='penilaian'&&testing();$('focus').hidden=ex;$('others').style.opacity=$('legend').style.opacity=S.focus&&!ex?.12:1;$('legend').parentNode.style.opacity=1};
const draw=()=>{if(S.view==='latihan'&&!S.lat)newLat();
 document.body.classList.toggle('home',S.view==='menu');$('L').innerHTML=rail(MODS.slice(0,4));$('R').innerHTML=rail(MODS.slice(4));
 $('view').innerHTML=(S.view==='menu'?'':'<a class="bk" href="#menu">‹ Menu utama</a>')+V[S.view]();drawLive();panel();glow();needle(target())};
const setP=(p,quick)=>{S.p=Math.max(0,Math.min(350,p));panel();needle(S.p,quick);drawLive();glow()};
const go=()=>{const v=location.hash.slice(1);S.view=V[v]?v:'menu';if(v&&V[v])mark(v);draw();scrollTo(0,0)};
const answer=a=>{const E=S.exam;E.a.push(a);if(++E.i===10){E.end=true;const t=E.q.filter((q,i)=>right(q,E.a[i])).length*10;mark('best',Math.max(seen.best||0,t))}draw();$('exA')?.focus()};
const act={part:v=>{S.part=+v;draw()},step:v=>{S.step+=+v;draw()},newex:()=>{let n;do n=rnd(11,45)*5;while(n===S.ex||n%50===0);S.ex=n;S.step=0;draw()},set:v=>setP(+v),rand:()=>setP(rnd(30,300)),hide:()=>{S.hide=!S.hide;draw()},
 cvnew:()=>{let n;do n=rnd(6,40)*5;while(n===S.cv);S.cv=n;S.cvA='';S.cvF=null;draw();$('cvA').focus()},
 lvl:v=>{S.lvl=v;newLat();draw()},unit:v=>{S.unit=v;newLat();draw()},next:()=>{newLat();draw();$('latA').focus()},show:()=>{const L=S.lat;if(!L.t){S.score[1]++;L.t=1}L.show=true;draw()},
 start:()=>{newExam();draw()},opt:v=>answer(S.exam.q[S.exam.i].o[v]),
 copy:()=>{const E=S.exam,k=l=>E.q.filter((q,i)=>q.l===l&&right(q,E.a[i])).length*10,d=new Date;navigator.clipboard.writeText(`Penilaian tolok tekanan rendah R32\nNama: ${S.name||'-'}\nTarikh: ${d.toLocaleDateString('ms-MY')}\nMarkah: ${k(1)+k(2)+k(3)}%\nTahap 1: ${k(1)}/20, Tahap 2: ${k(2)}/40, Tahap 3: ${k(3)}/40`).then(()=>$('cp').textContent='Disalin',()=>$('cp').textContent='Tidak dapat menyalin. Ambil tangkapan skrin.')}};
$('view').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const{a,v}=b.dataset;act[a](v);if(!document.contains(b)&&!['next','cvnew'].includes(a))document.querySelector(`#view [data-a="${a}"][data-v="${v??''}"]`)?.focus({preventScroll:true})}});
$('view').addEventListener('input',e=>{const t=e.target;if(t.id==='name')S.name=t.value;if(t.id==='cvA')S.cvA=t.value;if(t.id==='latA')S.lat.a=t.value});
$('view').addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f,a=num(e.target.querySelector('input').value),no='Masukkan nombor sahaja, contohnya 8.27.';
 if(f==='exam'){if(a==null)$('exE').textContent=no;else answer(a);return}
 if(f==='cv'){S.cvF=a==null?[0,no]:good(a,S.cv,'bar',.05)?[1,`Betul. ${S.cv} psi = ${fx(bar(S.cv),2)} bar = ${fx(bar(S.cv)/10,3)} MPa.`]:[0,good(a,S.cv,'MPa',.005)?'Itu nilai dalam MPa. Jawapan diminta dalam bar.':Math.abs(a-S.cv*K)<S.cv?'Anda mendarab. Bahagikan psi dengan 14.5038.':`Belum tepat. Kira ${S.cv} ÷ 14.5038.`];draw();$('cvA').focus();return}
 const L=S.lat;if(a==null){L.f=[0,no];draw();$('latA').focus();return}
 const k=good(a,L.p,L.u);if(!L.t){S.score[1]++;if(k)S.score[0]++}L.t++;L.f=[k?1:0,k?'Betul.':why(a,L.p,L.u)];draw();(k?document.querySelector('[data-a=next]'):$('latA'))?.focus()});
$('press').addEventListener('input',e=>setP(+e.target.value,1));$('dn').onclick=()=>setP(S.p-1,1);$('up').onclick=()=>setP(S.p+1,1);
$('zoom').onclick=()=>{S.zoom=!S.zoom;panel();place(cur);needle(target())};$('focus').onclick=()=>{S.focus=!S.focus;panel()};
// ---- Anak panah penunjuk: hujung tajam di (0,0) ----
let px=0,py=0,grab=null;
const tip=(x,y)=>{px=Math.max(0,Math.min(innerWidth-24,x));py=Math.max(0,Math.min(innerHeight-24,y));$('ptr').style.transform=`translate(${px}px,${py}px)`};
const ptr=on=>{S.ptr=on;$('ptr').toggleAttribute('hidden',!on);document.body.classList.toggle('pon',on);$('pt').setAttribute('aria-pressed',on);if(on){const b=$('dial').getBoundingClientRect();tip(b.left+b.width*.62,Math.max(60,b.top+b.height*.3))}};
$('pt').onclick=()=>ptr(!S.ptr);
addEventListener('keydown',e=>{if(e.key==='Escape'&&S.ptr)ptr(false)});
addEventListener('resize',()=>S.ptr&&tip(px,py));
// jari: hujung berada 62px di kiri atas jari; tetikus atau pen: tepat pada kursor
const off=e=>e.pointerType==='touch'?62:0;
const down=(e,g)=>{if(!S.ptr||!e.isPrimary)return;e.preventDefault();grab=g;e.currentTarget.setPointerCapture(e.pointerId);tip(e.clientX-g[0],e.clientY-g[1])};
$('ptr').addEventListener('pointerdown',e=>down(e,[e.clientX-px,e.clientY-py]));
$('dial').addEventListener('pointerdown',e=>down(e,[off(e),off(e)]));
for(const i of['ptr','dial']){$(i).addEventListener('pointermove',e=>{if(S.ptr&&grab&&e.isPrimary)tip(e.clientX-grab[0],e.clientY-grab[1])});for(const v of['pointerup','pointercancel'])$(i).addEventListener(v,()=>grab=null)}
addEventListener('hashchange',go);
go();
}
