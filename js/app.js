/* Catálogo de oficios de playa — lógica de la página */
(function(){
  var DATA=window.DATA;
  var $=function(s){return document.querySelector(s);};
  var S={l:'es',big:0,hc:0,of:'all',zone:'all',sort:'name',q:'',favs:[],sel:{}};
  try{Object.assign(S,JSON.parse(localStorage.getItem('catalogo-playa')||'{}'));}catch(e){}
  function save(){try{localStorage.setItem('catalogo-playa',JSON.stringify({l:S.l,big:S.big,hc:S.hc,favs:S.favs,sel:S.sel}));}catch(e){}}

  var t=function(es,en){return S.l==='es'?es:en;};
  var cop=function(n){return '$ '+n.toLocaleString('es-CO')+' COP';};
  var P=function(id){return DATA.prof.find(function(p){return p.id===id;});};
  var from=function(p){return Math.min.apply(null,p.serv.map(function(s){return s.p;}));};
  var pt=function(p,k){return S.l==='es'?p[k]:(p[k+'_en']||p[k]);};
  var ofn=function(k){return DATA.of[k][S.l==='es'?0:1];};
  var sname=function(s){return S.l==='es'?s.es:s.en;};
  var icon=function(n){return '<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';};
  var ill=function(k){return '<svg aria-hidden="true" viewBox="0 0 240 240"><use href="#ill-'+k+'"/></svg>';};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var norm=function(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();};
  var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  var MINUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>';
  var PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14M12 5v14"/></svg>';
  var HEART='<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z"/></svg>';
  var pageUrl=function(){return location.origin+location.pathname;};

  function toast(msg){var e=$('#toast');e.textContent=msg;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(function(){e.classList.remove('on');},2200);}

  function apply(){
    var h=document.documentElement;
    h.dataset.l=S.l;h.lang=S.l;h.dataset.big=S.big?'on':'off';h.dataset.hc=S.hc?'on':'off';
    $('#bLangT').textContent=S.l==='es'?'EN':'ES';
    $('#bBig').setAttribute('aria-pressed',!!S.big);$('#bHc').setAttribute('aria-pressed',!!S.hc);
    $('#q').placeholder=t('Buscar por nombre, oficio o servicio','Search by name, trade or service');
    $('#zone').innerHTML='<option value="all">'+t('Todas las zonas','All areas')+'</option><option>Bocagrande</option><option>El Laguito</option>';$('#zone').value=S.zone;
    $('#sort').innerHTML='<option value="name">'+t('Orden: nombre','Sort: name')+'</option><option value="low">'+t('Precio: menor a mayor','Price: low to high')+'</option><option value="high">'+t('Precio: mayor a menor','Price: high to low')+'</option>';$('#sort').value=S.sort;
    document.title=t('Catálogo de oficios de playa · Bocagrande y El Laguito','Beach trades catalog · Bocagrande and El Laguito');
    chips();render();ptable();updCount();
  }

  function chips(){
    var all=[['all',t('Todos','All')]].concat(Object.keys(DATA.of).map(function(k){return[k,ofn(k)];}));
    $('#chips').innerHTML=all.map(function(c){
      return '<button class="chip'+(c[0]==='all'?' all':'')+'" data-k="'+c[0]+'" aria-pressed="'+(S.of===c[0])+'">'+(c[0]==='all'?'':ill(c[0]))+c[1]+'</button>';
    }).join('');
    $('#chips').querySelectorAll('.chip').forEach(function(b){b.onclick=function(){S.of=b.dataset.k;chips();render();};});
  }

  function list(){
    var q=norm(S.q.trim());
    var r=DATA.prof.filter(function(p){return(S.of==='all'||p.of===S.of)&&(S.zone==='all'||p.zona===S.zone);});
    if(q)r=r.filter(function(p){
      return norm([p.name,DATA.of[p.of].join(' '),p.bio,p.bio_en].concat(p.serv.map(function(s){return s.es+' '+s.en;})).join(' ')).indexOf(q)>-1;
    });
    r.sort(function(a,b){return S.sort==='low'?from(a)-from(b):S.sort==='high'?from(b)-from(a):a.name.localeCompare(b.name,'es');});
    return r;
  }

  var lastKey=null;
  function render(){
    var r=list();
    /* La animación de entrada solo corre cuando cambian las tarjetas que se muestran */
    var key=r.map(function(p){return p.id;}).join(','),anim=key!==lastKey;lastKey=key;
    $('#count').textContent=r.length?t(r.length+' perfil'+(r.length>1?'es':''),r.length+' profile'+(r.length>1?'s':'')):'';
    $('#grid').innerHTML=r.length?r.map(function(p,i){
      var fav=S.favs.indexOf(p.id)>-1;
      return '<article class="card'+(anim?'':' still')+'" style="animation-delay:'+(i*60)+'ms">'+
        '<div class="ill">'+ill(p.of)+'</div>'+
        '<span class="tag">'+ofn(p.of)+'</span>'+
        '<h3>'+esc(p.name)+'</h3>'+
        '<div class="info">'+icon('pin')+'<span>'+p.zona+'</span></div>'+
        '<div class="info">'+icon('clock')+'<span>'+esc(pt(p,'hor'))+'</span></div>'+
        '<div class="info">'+icon('globe')+'<span>'+esc(pt(p,'idi'))+'</span></div>'+
        '<div class="price"><small>'+t('Precio de referencia desde','Reference price from')+'</small><b>'+cop(from(p))+'</b></div>'+
        '<div class="acts"><button class="pill deep" data-open="'+p.id+'">'+t('Ver perfil','View profile')+'</button>'+
        '<button class="heart" data-fav="'+p.id+'" aria-pressed="'+fav+'" aria-label="'+t('Guardar a ','Save ')+esc(p.name)+'">'+HEART+'</button></div>'+
      '</article>';
    }).join(''):'<div class="empty"><h3>'+t('Sin resultados','No results')+'</h3><p>'+t('Prueba otra palabra o quita los filtros.','Try another word or clear the filters.')+'</p><button class="pill deep" id="clr" style="height:46px;padding:0 1.6rem">'+t('Quitar filtros','Clear filters')+'</button></div>';
    $('#grid').querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(){openP(b.dataset.open);};});
    $('#grid').querySelectorAll('[data-fav]').forEach(function(b){b.onclick=function(){fav(b.dataset.fav);};});
    var c=$('#clr');if(c)c.onclick=function(){S.q='';S.of='all';S.zone='all';$('#q').value='';apply();};
  }

  function fav(id){
    var i=S.favs.indexOf(id);
    if(i<0){S.favs.push(id);toast(t('Guardado en Mi lista','Saved to My list'));}else S.favs.splice(i,1);
    save();syncHearts();updCount();if(isDrawerOpen())drawer(true);
  }
  /* Cambia solo los corazones, sin volver a dibujar (ni animar) las tarjetas */
  function syncHearts(){
    document.querySelectorAll('#grid [data-fav]').forEach(function(b){b.setAttribute('aria-pressed',S.favs.indexOf(b.dataset.fav)>-1);});
  }

  function ptable(){
    var rows=Object.keys(DATA.of).map(function(k){
      var ps=DATA.prof.filter(function(p){return p.of===k;});
      var lo=Math.min.apply(null,ps.map(from));
      var hi=Math.max.apply(null,[].concat.apply([],ps.map(function(p){return p.serv.map(function(s){return s.p;});})));
      return '<div class="r"><span class="of">'+ill(k)+ofn(k)+'</span><b>'+cop(lo).replace(' COP','')+' '+t('a','to')+' '+cop(hi)+'</b></div>';
    }).join('');
    $('#ptable').innerHTML='<div class="r h"><span>'+t('OFICIO','TRADE')+'</span><span>'+t('VALORES ILUSTRATIVOS','ILLUSTRATIVE VALUES')+'</span></div>'+rows;
  }

  function sub(id){var n=0,s=S.sel[id]||{};for(var i in s)n+=Math.max(0,s[i])*P(id).serv[i].p;return n;}
  function total(){var n=0;for(var id in S.sel)n+=sub(id);return n;}
  function count(){var n=0;for(var id in S.sel)for(var i in S.sel[id])n+=Math.max(0,S.sel[id][i]);return n+S.favs.length;}
  function updCount(){var n=count();document.querySelectorAll('.cnt').forEach(function(e){e.textContent=n;});}

  /* Ventana de perfil */
  var cur=null;
  function openP(id){
    cur=id;var p=P(id),d=$('#dlg'),sel=S.sel[id]||{},faved=S.favs.indexOf(id)>-1;
    $('#dkick').textContent=t('Perfil ficticio · ejemplo','Fictional profile · example');
    $('#dbody2').innerHTML=
      '<div class="head"><div class="ill">'+ill(p.of)+'</div><div><span class="tag">'+ofn(p.of)+'</span><h2 id="dtitle">'+esc(p.name)+'</h2></div></div>'+
      '<p class="bio">'+esc(pt(p,'bio'))+'</p>'+
      '<div class="info">'+icon('pin')+'<span>'+p.zona+'</span></div>'+
      '<div class="info">'+icon('clock')+'<span>'+esc(pt(p,'hor'))+'</span></div>'+
      '<div class="info">'+icon('globe')+'<span>'+esc(pt(p,'idi'))+'</span></div>'+
      '<h3>'+t('Servicios y precio de referencia','Services and reference price')+'</h3>'+
      p.serv.map(function(s,i){
        return '<div class="svc"><div><div class="nm">'+esc(sname(s))+'</div><div class="pr">'+cop(s.p)+'</div></div>'+
          '<div class="qty"><button class="menos" data-m="'+i+'" aria-label="'+t('Quitar uno: ','Remove one: ')+esc(sname(s))+'">'+MINUS+'</button>'+
          '<span id="q'+i+'" aria-live="polite">'+(sel[i]||0)+'</span>'+
          '<button class="mas" data-a="'+i+'" aria-label="'+t('Agregar uno: ','Add one: ')+esc(sname(s))+'">'+PLUS+'</button></div></div>';
      }).join('')+
      '<div class="tot"><span>'+t('Total de referencia','Reference total')+'</span><b id="ptot">'+cop(sub(id))+'</b></div>'+
      '<div class="acts"><button class="pill or" id="addl">'+t('Ver Mi lista','See My list')+'</button>'+
      '<button class="pill white" id="favb">'+(faved?t('Quitar de guardados','Remove from saved'):t('Guardar perfil','Save profile'))+'</button></div>'+
      '<div class="qrbox">'+qrSVG(pageUrl()+'#'+id,t('Código QR del perfil de ','QR code for the profile of ')+p.name)+
      '<div><b>'+t('Escanea para abrir este perfil','Scan to open this profile')+'</b><p>'+t('Es un QR real que lleva a este perfil del prototipo.','A real QR that opens this prototype profile.')+'</p>'+
      '<button class="pill soft" id="cpl">'+t('Copiar enlace','Copy link')+'</button></div></div>'+
      '<p class="note">'+t('Precio de referencia ficticio. El valor final se acuerda con la persona antes de empezar.','Fictional reference price. The final price is agreed with the person before starting.')+'</p>';
    $('#dbody2').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){chg(id,+b.dataset.a,1);};});
    $('#dbody2').querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){chg(id,+b.dataset.m,-1);};});
    $('#addl').onclick=function(){d.close();drawer(true);};
    $('#favb').onclick=function(){fav(id);openP(id);};
    $('#cpl').onclick=function(){copy(pageUrl()+'#'+id,t('Enlace copiado','Link copied'));};
    if(!d.open)d.showModal();
    history.replaceState(null,'','#'+id);
  }
  function chg(id,i,dl){
    S.sel[id]=S.sel[id]||{};S.sel[id][i]=Math.max(0,(S.sel[id][i]||0)+dl);
    if(!S.sel[id][i])delete S.sel[id][i];
    if(!Object.keys(S.sel[id]).length)delete S.sel[id];
    save();$('#q'+i).textContent=(S.sel[id]||{})[i]||0;$('#ptot').textContent=cop(sub(id));updCount();
  }

  function copy(txt,msg){
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast(msg);}).catch(function(){
      var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();
      try{document.execCommand('copy');toast(msg);}catch(e){toast(txt);}a.remove();
    });
  }
  function summary(){
    var o=t('Mi lista · Catálogo de oficios de playa (prototipo, valores ficticios)','My list · Beach trades catalog (prototype, fictional values)')+'\n';
    for(var id in S.sel){
      var p=P(id);o+='\n'+p.name+' · '+ofn(p.of)+' · '+p.zona+'\n';
      for(var i in S.sel[id]){var s=p.serv[i];o+='  '+S.sel[id][i]+' × '+sname(s)+' — '+cop(s.p*S.sel[id][i])+'\n';}
    }
    var f=S.favs.filter(function(id){return!S.sel[id];});
    if(f.length)o+='\n'+t('Guardados','Saved')+': '+f.map(function(id){return P(id).name;}).join(', ')+'\n';
    return o+'\n'+t('Total de referencia','Reference total')+': '+cop(total());
  }

  /* Panel Mi lista */
  var lastFocus=null;
  function isDrawerOpen(){return $('#drawer').classList.contains('on');}
  function drawer(open){
    var d=$('#drawer');
    if(open&&!isDrawerOpen()){lastFocus=document.activeElement;d.classList.add('on');$('#backdrop').classList.add('on');d.setAttribute('aria-hidden','false');}
    var ids=Object.keys(S.sel),favs=S.favs.filter(function(id){return!S.sel[id];}),h='';
    if(!ids.length&&!S.favs.length){
      h='<p>'+t('Aún no hay nada. Abre un perfil, marca servicios o toca el corazón.','Nothing yet. Open a profile, add services or tap the heart.')+'</p>';
    }else{
      h=ids.map(function(id){
        var p=P(id);
        return '<div class="grp"><h4><span>'+esc(p.name)+'</span><span>'+cop(sub(id))+'</span></h4>'+
          Object.keys(S.sel[id]).map(function(i){return '<div class="li"><span>'+S.sel[id][i]+' × '+esc(sname(p.serv[i]))+'</span><span>'+cop(S.sel[id][i]*p.serv[i].p)+'</span></div>';}).join('')+
          '<button class="pill white mini" data-op="'+id+'">'+t('Editar','Edit')+'</button></div>';
      }).join('');
      if(favs.length)h+='<div class="grp"><h4><span>'+t('Guardados','Saved')+'</span></h4>'+favs.map(function(id){
        return '<div class="li"><span>'+esc(P(id).name)+' · '+ofn(P(id).of)+'</span><button class="pill white mini" data-op="'+id+'">'+t('Abrir','Open')+'</button></div>';
      }).join('')+'</div>';
      h+='<div class="tot"><span>'+t('Total de referencia','Reference total')+'</span><b>'+cop(total())+'</b></div>'+
        '<div class="acts"><button class="pill or" id="dcp">'+t('Copiar resumen','Copy summary')+'</button>'+
        '<a class="pill soft" id="dwa" target="_blank" rel="noopener">'+t('Compartir por WhatsApp','Share on WhatsApp')+'</a>'+
        '<button class="pill soft" id="dcl">'+t('Vaciar lista','Clear list')+'</button></div>'+
        '<p class="note" style="text-align:left">'+t('Valores ficticios del prototipo.','Fictional prototype values.')+'</p>';
    }
    $('#dbody').innerHTML=h;
    $('#dbody').querySelectorAll('[data-op]').forEach(function(b){b.onclick=function(){closeDrawer();openP(b.dataset.op);};});
    var cp=$('#dcp');
    if(cp){
      cp.onclick=function(){copy(summary(),t('Resumen copiado','Summary copied'));};
      $('#dwa').href='https://wa.me/?text='+encodeURIComponent(summary());
      $('#dcl').onclick=function(){S.sel={};S.favs=[];save();syncHearts();updCount();drawer(true);};
    }
    if(open)$('#dx').focus();
  }
  function closeDrawer(){
    var d=$('#drawer');if(!isDrawerOpen())return;
    d.classList.remove('on');$('#backdrop').classList.remove('on');d.setAttribute('aria-hidden','true');
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }

  /* Eventos */
  document.querySelectorAll('.open-list').forEach(function(b){b.onclick=function(){drawer(true);};});
  $('#dx').onclick=closeDrawer;$('#backdrop').onclick=closeDrawer;
  $('#cx').onclick=function(){$('#dlg').close();};
  $('#dlg').addEventListener('close',function(){history.replaceState(null,'',location.pathname+location.search);if(isDrawerOpen())drawer(false);});
  $('#dlg').addEventListener('click',function(e){if(e.target===$('#dlg'))$('#dlg').close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawer();});
  $('#bLang').onclick=function(){S.l=S.l==='es'?'en':'es';save();apply();if($('#dlg').open)openP(cur);if(isDrawerOpen())drawer(false);};
  $('#bBig').onclick=function(){S.big=S.big?0:1;save();apply();};
  $('#bHc').onclick=function(){S.hc=S.hc?0:1;save();apply();};
  $('#q').oninput=function(e){S.q=e.target.value;render();};
  $('#zone').onchange=function(e){S.zone=e.target.value;render();};
  $('#sort').onchange=function(e){S.sort=e.target.value;render();};
  $('#join').querySelectorAll('button').forEach(function(b){b.onclick=function(){
    $('#join').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
    $('#form').classList.add('on');$('#fn').focus();
  };});
  $('#form').onsubmit=function(e){
    e.preventDefault();
    if(!$('#fn').value.trim()){$('#fn').focus();return toast(t('Escribe tu nombre','Please enter your name'));}
    toast(t('¡Gracias! Interés registrado (demo, no se envía)','Thanks! Interest registered (demo, not sent)'));
    e.target.reset();$('#form').classList.remove('on');
    $('#join').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed','false');});
  };

  /* Botón flotante: aparece cuando la barra superior sale de la vista */
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){$('#fab').classList.toggle('on',!en[0].isIntersecting);}).observe($('#mylist'));
  }

  apply();
  function fromHash(){var id=location.hash.slice(1);if(id&&P(id))openP(id);}
  window.addEventListener('hashchange',fromHash);
  fromHash();
})();
