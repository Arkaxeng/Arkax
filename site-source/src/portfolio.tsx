import {useEffect,useRef,useState} from "react";

type Lang = "en"|"es";
const cards = [
 {id:"terrace-system",project:["Residential terrace","Terraza residencial"],title:["Structural system","Sistema estructural"],desc:["Aluminum canopy modeled as a complete assembly to study roof loads, beams, columns and the load path.","Modelo integral de cubierta de aluminio para estudiar las cargas de cubierta, vigas, columnas y trayectoria de cargas."],images:["terrace-system.webp"]},
 {id:"gazebo-system",project:["Freestanding gazebo","Gazebo independiente"],title:["Structural model","Modelo estructural"],desc:["Three-dimensional model of a freestanding hip-roof structure for evaluating wind effects and support reactions.","Modelo tridimensional de una estructura independiente con cubierta a cuatro aguas para evaluar viento y reacciones de apoyo."],images:["gazebo-system.webp"]},
 {id:"terrace-connection",project:["Residential terrace","Terraza residencial"],title:["Connection stress analysis","Análisis de tensiones en la conexión"],desc:["Finite-element study of a modeled connection, showing the equivalent stress distribution for the analyzed load case.","Estudio por elementos finitos de una conexión modelada, con distribución de tensiones equivalentes para el caso de carga analizado."],images:["terrace-connection-stress.webp","terrace-connection-legend.webp"]},
 {id:"gazebo-anchorage",project:["Freestanding gazebo","Gazebo independiente"],title:["Anchorage assessment","Evaluación de anclajes"],desc:["Model excerpt showing the anchor group, support geometry and forces used in the connection evaluation.","Extracto del modelo con el grupo de anclajes, geometría de apoyo y fuerzas utilizadas en la evaluación de la conexión."],images:["gazebo-anchorage.webp"]},
] as const;

export default function Portfolio({lang}:{lang:Lang}){
 const en=lang==="en",i=en?0:1;
 const viewport=useRef<HTMLDivElement>(null),group=useRef<HTMLDivElement>(null);
 const [paused,setPaused]=useState(false),[hovered,setHovered]=useState(false),[visible,setVisible]=useState(false);
 useEffect(()=>{
   const media=window.matchMedia?.("(prefers-reduced-motion: reduce)");
   if(media?.matches)setPaused(true);
   const listener=(e:MediaQueryListEvent)=>{if(e.matches)setPaused(true)};
   media?.addEventListener?.("change",listener);
   const el=viewport.current;if(!el)return;
   const observer=new IntersectionObserver(entries=>setVisible(entries[0]?.isIntersecting??false),{threshold:.1});observer.observe(el);
   return()=>{observer.disconnect();media?.removeEventListener?.("change",listener)};
 },[]);
 useEffect(()=>{
  if(paused||hovered||!visible||!viewport.current||!group.current)return;
  let frame=0,last=0,pos=viewport.current.scrollLeft;
  const tick=(now:number)=>{
   const el=viewport.current,first=group.current;if(!el||!first)return;
   if(last&& !document.hidden){
    const width=first.getBoundingClientRect().width;
    if(width>0){
     if(Math.abs(el.scrollLeft-pos)>3)pos=el.scrollLeft;
     pos=(pos+Math.min(now-last,65)*.032)%width;
     el.scrollLeft=pos;
    }
   }
   last=now;frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[paused,hovered,visible]);
 const move=(direction:number)=>{
  setPaused(true);
  const el=viewport.current,first=group.current;if(!el||!first)return;
  const card=first.querySelector<HTMLElement>(".portfolio-card");if(!card)return;
  const step=card.getBoundingClientRect().width+20;
  const width=first.getBoundingClientRect().width;
  if(direction<0&&el.scrollLeft<step)el.scrollLeft+=width;
  if(direction>0&&el.scrollLeft>=width)el.scrollLeft-=width;
  el.scrollBy({left:step*direction,behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 };
 const render=(duplicate=false)=>cards.map(card=><article className="portfolio-card" key={card.id}>
  <div className={"portfolio-image"+(card.images.length>1?" portfolio-image-paired":"")}>
   {card.images.map((img,j)=><img src={"/portfolio/"+img} key={img} loading="lazy" decoding="async" alt={duplicate?"":j===1?(en?"Equivalent stress scale in ksi":"Escala de tensiones equivalentes en ksi"):card.title[i]}/>)}
  </div>
  <div className="portfolio-card-body"><p className="portfolio-project">{card.project[i]}</p><h3>{card.title[i]}</h3><p>{card.desc[i]}</p></div>
 </article>);
 return <section id="projects" className="section chapter portfolio" aria-labelledby="portfolio-heading">
  <div className="shell">
   <div className="portfolio-head" data-reveal>
    <div><h2 id="portfolio-heading">{en?"Selected projects.":"Proyectos seleccionados."}</h2><p>{en?"A closer look at structural models, connection studies and technical details from representative project work.":"Una mirada a modelos estructurales, estudios de conexiones y detalles técnicos de proyectos representativos."}</p></div>
    <div className="portfolio-controls" aria-label={en?"Portfolio navigation":"Navegación del portafolio"}>
     <button type="button" onClick={()=>move(-1)} aria-label={en?"Previous project view":"Vista anterior"}>←</button>
     <button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} className="portfolio-pause" aria-label={paused?(en?"Play scrolling":"Reproducir desplazamiento"):(en?"Pause scrolling":"Pausar desplazamiento")}>{paused?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>}</button>
     <button type="button" onClick={()=>move(1)} aria-label={en?"Next project view":"Vista siguiente"}>→</button>
    </div>
   </div>
   <div className="portfolio-viewport" ref={viewport} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onPointerDown={()=>setPaused(true)} tabIndex={0} aria-label={en?"Project portfolio, scroll horizontally":"Portafolio de proyectos, desplázate horizontalmente"} onFocus={()=>setPaused(true)}>
    <div className="portfolio-track">
     <div className="portfolio-group" ref={group}>{render()}</div>
     <div className="portfolio-group" aria-hidden="true">{render(true)}</div>
    </div>
   </div>
   <p className="portfolio-note">{en?"Selected model views from project studies; shown for illustration of the analysis workflow, not as construction drawings or general design details.":"Vistas seleccionadas de estudios de proyectos; muestran el proceso de análisis, no planos de construcción ni detalles de diseño generalizados."}</p>
  </div>
 </section>
}
