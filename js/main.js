// Compartido por el selector y los dos portafolios. Cada bloque comprueba que su elemento exista.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cursor personalizado
const cursor=$('#cursor');
if(cursor){
  document.addEventListener('mousemove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'});
  document.addEventListener('mouseover',e=>cursor.classList.toggle('grande',!!e.target.closest('a,button')));
}

// Texto que se escribe: <span data-frases="a|b|c">
const escrito=$('[data-frases]');
if(escrito&&!quieto){
  const frases=escrito.dataset.frases.split('|');let f=0,c=frases[0].length,borra=false;
  const paso=()=>{
    const t=frases[f];escrito.textContent=t.slice(0,c);
    if(!borra&&c===t.length){borra=true;return setTimeout(paso,1800)}
    if(borra&&c===0){borra=false;f=(f+1)%frases.length}
    c+=borra?-1:1;setTimeout(paso,borra?35:75);
  };
  paso();
}

// Hora de Bogotá
const hora=$('#hora');
if(hora){
  const pinta=()=>hora.textContent=new Intl.DateTimeFormat('es-CO',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'America/Bogota'}).format(new Date());
  pinta();setInterval(pinta,15000);
}

// Aparición al hacer scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.08});
$$('.reveal').forEach(el=>io.observe(el));

// Sección activa en el menú
const enlaces=$$('.nav-links a');
if(enlaces.length){
  const activo=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    enlaces.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  }),{rootMargin:'-45% 0px -50% 0px'});
  $$('main [id]').filter(s=>s.matches('section')).forEach(s=>activo.observe(s));
}

// Menú móvil
const menu=$('.menu');
if(menu){
  const nav=$('.nav'),abre=v=>{nav.classList.toggle('abierto',v);menu.setAttribute('aria-expanded',v)};
  menu.addEventListener('click',()=>abre(!nav.classList.contains('abierto')));
  enlaces.forEach(a=>a.addEventListener('click',()=>abre(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')abre(false)});
}

// Invertir colores
$('#tema')?.addEventListener('click',()=>document.body.classList.toggle('claro'));

// Pestañas accesibles (clic y flechas)
$$('[role=tablist]').forEach(lista=>{
  const tabs=$$('[role=tab]',lista);
  const elige=t=>tabs.forEach(x=>{
    const si=x===t;x.setAttribute('aria-selected',si);x.tabIndex=si?0:-1;
    document.getElementById(x.getAttribute('aria-controls')).hidden=!si;
  });
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>elige(t));
    t.addEventListener('keydown',e=>{
      const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;
      e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];n.focus();elige(n);
    });
  });
  elige(tabs[0]);
});

// Editor de newsletter: lo que se escribe se ve al momento
const codigo=$('#codigo'),vista=$('#vista');
if(codigo&&vista){const pinta=()=>vista.srcdoc=codigo.value;codigo.addEventListener('input',pinta);pinta()}

// Copiar correo
const copiar=$('#copiar');
copiar?.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(copiar.dataset.correo);copiar.textContent='Copiado'}
  catch{copiar.textContent='No se pudo copiar'}
  setTimeout(()=>copiar.textContent='Copiar correo',2000);
});

// Formulario: abre el correo de quien escribe con el mensaje ya redactado
const form=$('#form');
form?.addEventListener('submit',e=>{
  e.preventDefault();const d=new FormData(form);
  location.href=`mailto:${form.dataset.correo}?subject=${encodeURIComponent(form.dataset.asunto+' · '+d.get('nombre'))}&body=${encodeURIComponent(d.get('mensaje')+'\n\n'+d.get('nombre'))}`;
});

const anio=$('#year');if(anio)anio.textContent=new Date().getFullYear();
