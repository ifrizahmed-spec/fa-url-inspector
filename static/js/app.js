const strings = {
  ar:{dir:'rtl',lang:'ar',brand:'FA URL Inspector',heroTitle:'فاحص الروابط السيبراني',
      heroSub:'واجهة آمنة وثنائية اللغة لفحص الروابط قبل زيارتها.',
      urlLabel:'أدخل الرابط المراد فحصه',scan:'فحص الرابط',clear:'مسح',ready:'جاهز للفحص',
      hint:'سيتم إرسال الرابط بشكل آمن. ننصح باستخدام HTTPS.',
      k:{protocol:'البروتوكول',ssl:'شهادة SSL',status:'رمز الاستجابة',ip:'عنوان IP'},
      aboutTitle:'عن المشروع',
      aboutText:'واجهة سايبر ثنائية اللغة متكاملة مع Flask لعرض نتائج الفحص. يمكن فرض HTTPS عبر Let’s Encrypt أو Cloudflare.',
      verdict:{ok:'آمن',warn:'مشبوه',bad:'ضار'}},
  en:{dir:'ltr',lang:'en',brand:'FA URL Inspector',heroTitle:'Cyber URL Inspector',
      heroSub:'A secure, bilingual interface to check URLs before visiting.',
      urlLabel:'Enter a URL to scan',scan:'Scan URL',clear:'Clear',ready:'Ready to scan',
      hint:'Your URL will be sent securely. HTTPS is recommended.',
      k:{protocol:'Protocol',ssl:'SSL Certificate',status:'Status Code',ip:'IP Address'},
      aboutTitle:'About',
      aboutText:'Cyber-themed bilingual UI integrated with Flask to show scan results. Enforce HTTPS via Let’s Encrypt or Cloudflare.',
      verdict:{ok:'Safe',warn:'Suspicious',bad:'Malicious'}}
};
let current='ar';
function setLang(lang){
  current=lang; const s=strings[lang];
  document.documentElement.setAttribute('dir', s.dir);
  document.documentElement.setAttribute('lang', s.lang);
  Q('brand').textContent=s.brand; Q('brand-mini').textContent=s.brand;
  Q('hero-title').textContent=s.heroTitle; Q('hero-sub').textContent=s.heroSub;
  Q('url-label').textContent=s.urlLabel; Q('scan-text').textContent=s.scan;
  Q('status').textContent=s.ready; Q('hint').textContent=s.hint;
  Q('k-protocol').textContent=s.k.protocol; Q('k-ssl').textContent=s.k.ssl;
  Q('k-status').textContent=s.k.status; Q('k-ip').textContent=s.k.ip;
  Q('about-title').textContent=s.aboutTitle; Q('about-text').textContent=s.aboutText;
  Q('btn-ar').classList.toggle('active',lang==='ar'); Q('btn-en').classList.toggle('active',lang==='en');
  Q('url').className = (lang==='ar')?'rtl':'ltr'; Q('btn-clear').textContent=s.clear;
}
function Q(id){return document.getElementById(id)}
function clearForm(){ Q('url').value=''; setStatus('ready'); Q('result').hidden=true; }
function setStatus(state,msg){
  const dot=Q('dot'), st=Q('status'); st.textContent = msg || strings[current].ready;
  if(state==='loading'){ st.textContent=(current==='ar')?'جاري الفحص…':'Scanning…';
    dot.animate([{opacity:.2},{opacity:1},{opacity:.2}],{duration:1200,iterations:Infinity});
  } else { dot.getAnimations().forEach(a=>a.cancel()); }
}
function setVerdict(level){
  const el=Q('verdict'); el.className='badge';
  if(level==='ok')el.classList.add('ok'); if(level==='warn')el.classList.add('warn'); if(level==='bad')el.classList.add('bad');
  el.textContent = strings[current].verdict[level] || '—';
}
document.addEventListener('DOMContentLoaded',()=>{
  setLang('ar');
  Q('scan-form').addEventListener('submit', async (e)=>{
    e.preventDefault();
    const url=Q('url').value.trim();
    if(!/^https?:\/\/.+/.test(url)){
      setVerdict('bad'); Q('result').hidden=false;
      ['protocol','ssl','status','ip'].forEach(k=>Q('v-'+k).textContent='—');
      setStatus('idle',(current==='ar')?'صيغة الرابط غير صحيحة.':'Invalid URL format.'); return;
    }
    setStatus('loading'); Q('btn-scan').setAttribute('disabled','true');
    try{
      const res=await fetch('/api/scan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})});
      const data=await res.json();
      Q('result').hidden=false;
      Q('v-protocol').textContent=data.protocol||'—';
      Q('v-ssl').textContent=data.ssl?'Valid':'Invalid';
      Q('v-status').textContent=data.status||'—';
      Q('v-ip').textContent=data.ip||'—';
      Q('v-location').textContent = data.location ? data.location : '—';
      Q('v-duration').textContent = data.duration ? data.duration + ' ثانية' : '—';
      setVerdict(data.level||'warn');
      setStatus('idle',(current==='ar')?'اكتمل الفحص.':'Scan complete.');
    }catch{
      Q('result').hidden=false; setVerdict('warn');
      setStatus('idle',(current==='ar')?'تعذر الاتصال بالخادم.':'Could not reach server.');
    }finally{ Q('btn-scan').removeAttribute('disabled'); }
  });
});
