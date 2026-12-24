type Lang = "en" | "es";

const sections = {
 en: [["Home","home"],["Services","services"],["Portfolio","projects"],["Experience","experience"],["About","about"],["Process","process"],["Contact","contact"]],
 es: [["Inicio","home"],["Servicios","services"],["Portafolio","projects"],["Experiencia","experience"],["Nosotros","about"],["Proceso","process"],["Contacto","contact"]]
} as const;

function SocialIcon({network}:{network:"LinkedIn"|"Facebook"|"Instagram"}){
 if(network==="LinkedIn")return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="2" y="8" width="4" height="13" rx=".4"/><circle cx="4" cy="4" r="2.1"/><path d="M9 8h3.8v1.8c.7-1.2 2-2.1 4.1-2.1 3.6 0 5.1 2.1 5.1 5.7V21h-4v-7c0-1.7-.5-2.8-2.3-2.8-1.9 0-2.7 1.2-2.7 3.2V21H9z"/></svg>;
 if(network==="Facebook")return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.2 22v-9h3l.5-3.7h-3.5V7c0-1.1.3-1.8 1.9-1.8H18V2.1c-.4 0-1.5-.1-2.8-.1-3.2 0-5.3 1.9-5.3 5.4v1.9H7V13h2.9v9z"/></svg>;
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>;
}

const social = [
 ["LinkedIn","https://www.linkedin.com/company/arkaxengineering/"],
 ["Facebook","https://www.facebook.com/ArkaxEngineering/"],
 ["Instagram","https://www.instagram.com/arkaxeng/"]
] as const;

export default function SiteFooter({lang,onHome=false}:{lang:Lang,onHome?:boolean}){
 const en=lang==="en";
 const sectionLink=(id:string)=>onHome?"#"+id:"/?lang="+lang+"#"+id;
 return <footer className="arkax-footer" id="site-footer">
  <div className="shell arkax-footer-grid">
   <div className="arkax-footer-brand">
    <a href={sectionLink("home")} aria-label={en?"ARKAX Engineering — Home":"ARKAX Engineering — Inicio"}><img src="/arkax-logo-header.png" alt="ARKAX Engineering"/></a>
    <p>{en?"Structured protection through precise engineering.":"Protección estructural mediante ingeniería precisa."}</p>
    <p className="footer-region">{en?"South Florida · English & Español":"Sur de Florida · Español e inglés"}</p>
   </div>
   <nav className="arkax-footer-nav" aria-label={en?"Website sections":"Secciones del sitio"}>
    <h2>{en?"Explore":"Explorar"}</h2>
    <ul>{sections[lang].map(([label,id])=><li key={id}><a href={sectionLink(id)}>{label}</a></li>)}</ul>
   </nav>
   <div className="arkax-footer-contact">
    <h2>{en?"Get in touch":"Contáctanos"}</h2>
    <a href={sectionLink("contact")}>{en?"Send a project inquiry":"Enviar una consulta"}</a>
    <div className="arkax-social" aria-label={en?"Social media":"Redes sociales"}>{social.map(([network,url])=><a key={network} href={url} aria-label={network} title={network} target="_blank" rel="noopener noreferrer"><SocialIcon network={network}/></a>)}</div>
   </div>
  </div>
  <div className="shell arkax-footer-bottom"><span>© 2026 ARKAX Engineering LLC. {en?"All rights reserved.":"Todos los derechos reservados."}</span><a href={"/privacy/?lang="+lang}>{en?"Privacy Policy":"Política de privacidad"}</a><a href={onHome?"#home":"#"}>{en?"Back to top ↑":"Volver arriba ↑"}</a></div>
 </footer>
}
