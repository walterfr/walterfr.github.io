/* mostra as 3 postagens mais novas do blog; se o blog não responder, a seção fica escondida */
(function(){
 var lista=document.querySelector('.posts'),secao=document.getElementById('blog');
 if(!lista)return;
 var BLOG='https://blog.walterfr.com.br/',cb='postsCaderno'+Date.now();
 function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
 function link(entry){var l=(entry.link||[]).filter(function(x){return x.rel==='alternate'})[0];return l&&l.href.indexOf(BLOG)===0?l.href:null}
 function resumo(html){var d=new DOMParser().parseFromString((html||'').replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/blockquote)\b[^>]*>/gi,' $&'),'text/html');var t=(d.body.textContent||'').replace(/\s+/g,' ').trim();return t.length>220?t.slice(0,t.lastIndexOf(' ',220))+'…':t}
 function foto(entry,html){var u=entry.media$thumbnail&&entry.media$thumbnail.url;if(!u){var d=new DOMParser().parseFromString(html||'','text/html'),i=d.querySelector('img[src]');u=i&&i.getAttribute('src')}
  if(!u||!/^https:\/\//.test(u))return null;return u.replace(/\/s72-c\//,'/w640-h360-c/').replace(/=s72-c$/,'=w640-h360-c')}
 window[cb]=function(dados){
  try{
   var itens=(dados.feed&&dados.feed.entry)||[],n=0;
   itens.slice(0,3).forEach(function(e){
    var href=link(e);if(!href)return;
    var html=(e.content||e.summary||{}).$t,li=el('li','post'),c=el('div','corpo');
    var img=foto(e,html);if(img){var im=el('img','foto');im.src=img;im.alt='';im.loading='lazy';li.appendChild(im)}
    var data=new Date(e.published.$t),t=el('time',null,data.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Fortaleza'}));t.dateTime=e.published.$t;
    var h=el('h3'),a=el('a',null,e.title.$t);a.href=href;h.appendChild(a);
    var ler=el('a','ler','Ler no blog →');ler.href=href;ler.setAttribute('aria-label','Ler '+e.title.$t+' no blog');
    c.appendChild(t);c.appendChild(h);var r=resumo(html);if(r)c.appendChild(el('p',null,r));c.appendChild(ler);li.appendChild(c);lista.appendChild(li);n++;
   });
   if(n){lista.classList.add(['','um','dois','tres'][n]);secao.hidden=false}
  }catch(err){}
  delete window[cb];
 };
 var s=document.createElement('script');
 s.src=lista.dataset.feed+'?alt=json-in-script&max-results=3&callback='+cb;s.async=true;
 document.body.appendChild(s);
})();
