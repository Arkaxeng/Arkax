"use client";

import { useEffect, useState } from "react";
import SiteFooter from "./site-footer";
import { applyPageMeta } from "./seo";

type Lang = "en" | "es";

const policy = {
  en: {
    title: "Privacy Policy",
    updated: "Effective date: September 8, 2026",
    intro: "ARKAX Engineering LLC respects your privacy and is committed to handling personal information responsibly. This Privacy Policy explains what information we collect through this website, why we collect it, how it may be used or disclosed, and the choices available to you.",
    sections: [
      ["1. Information We Collect", "We may collect information that you voluntarily provide when you submit a project inquiry, request a consultation, contact us by email or telephone, or otherwise communicate with us. This may include your name, email address, telephone number, company name, project location, project type, project description, drawings, photographs, and other information you choose to provide. We may also receive limited technical information automatically, such as browser type, device type, referring pages, and general website usage information, when such tools are enabled."],
      ["2. How We Use Information", "We may use your information to evaluate and respond to inquiries; communicate about requested engineering or consulting services; prepare proposals and define project scope; schedule calls or site visits; maintain business and project records; operate, secure, and improve the website; comply with legal, regulatory, insurance, and professional obligations; and protect the rights, safety, and property of ARKAX Engineering, its clients, and others."],
      ["3. Email and Telephone Communications", "When you submit the website form and select the consent checkbox, you authorize ARKAX Engineering to contact you by email or telephone regarding that specific request. This authorization is not consent to unrelated automated marketing messages, and submitting the form does not create an engineer-client relationship or obligate either party to proceed with a project. You may withdraw your communication authorization at any time by contacting us."],
      ["4. How We Share Information", "We do not sell or rent personal information. We may disclose information to service providers that support website hosting, communications, document storage, security, or other business operations, subject to appropriate confidentiality and data-protection expectations. We may also disclose information when reasonably necessary to comply with law, respond to lawful requests, protect legal rights, investigate misuse, or complete a business reorganization or transfer."],
      ["5. Data Retention", "We retain personal information only for as long as reasonably necessary to respond to your request, provide services, maintain appropriate business and professional records, resolve disputes, enforce agreements, and meet applicable legal, regulatory, tax, insurance, or professional requirements. Retention periods may vary depending on the nature of the information and the project."],
      ["6. Data Security", "We use reasonable administrative, technical, and organizational measures designed to protect personal information against unauthorized access, loss, misuse, alteration, or disclosure. However, no website, electronic transmission, or storage system can be guaranteed to be completely secure. Please do not submit Social Security numbers, financial account information, medical information, passwords, or other highly sensitive information through the general inquiry form."],
      ["7. Cookies and Analytics", "The website may use essential cookies or similar technologies required for basic operation and language preferences. If analytics or other non-essential technologies are added, this policy will be updated and any legally required notice or choice mechanism will be provided. You may also control cookies through your browser settings."],
      ["8. Your Choices and Requests", "You may request access to, correction of, or deletion of personal information that you have provided, subject to information we must retain for legitimate business, professional, or legal reasons. You may also ask us to stop contacting you about an inquiry. To submit a request, use the contact information below. We may need to verify your identity before completing certain requests."],
      ["9. Children’s Privacy", "This website and ARKAX Engineering’s services are intended for adults and businesses. We do not knowingly collect personal information from children under 13 through this website. If you believe a child has provided personal information, please contact us so that we can review and address the matter."],
      ["10. Third-Party Links", "The website may include links to third-party websites or services. ARKAX Engineering is not responsible for the privacy, security, or content practices of those third parties. We encourage you to review their privacy notices before providing information."],
      ["11. Changes to This Policy", "We may update this Privacy Policy to reflect changes in our practices, services, technology, or legal obligations. The revised policy will be posted on this page with an updated effective date. Your continued use of the website after an update is subject to the revised policy."],
      ["12. Contact Us", "Questions or requests concerning this Privacy Policy may be sent to ARKAX Engineering LLC, Miami Gardens, Florida, by email at dariel.fuentes@arkaxeng.com."]
    ],
    home: "Return to website", language: "Español"
  },
  es: {
    title: "Política de Privacidad",
    updated: "Fecha de vigencia: 8 de septiembre de 2026",
    intro: "ARKAX Engineering LLC respeta su privacidad y se compromete a manejar responsablemente la información personal. Esta Política de Privacidad explica qué información recopilamos mediante este sitio, por qué la recopilamos, cómo puede utilizarse o divulgarse y qué opciones tiene usted.",
    sections: [
      ["1. Información que recopilamos", "Podemos recopilar la información que usted proporcione voluntariamente al enviar una consulta, solicitar una reunión, contactarnos por correo o teléfono, o comunicarse con nosotros de otra manera. Esto puede incluir nombre, correo electrónico, teléfono, compañía, ubicación, tipo y descripción del proyecto, planos, fotografías y cualquier otra información que decida suministrar. Cuando dichas herramientas estén habilitadas, también podremos recibir información técnica limitada, como tipo de navegador y dispositivo, páginas de referencia e información general de uso."],
      ["2. Cómo utilizamos la información", "Podemos utilizar su información para evaluar y responder consultas; comunicarnos sobre los servicios solicitados; preparar propuestas y definir alcances; coordinar llamadas o visitas; mantener registros comerciales y de proyectos; operar, proteger y mejorar el sitio; cumplir obligaciones legales, regulatorias, profesionales y de seguros; y proteger los derechos, la seguridad y la propiedad de ARKAX Engineering, sus clientes y terceros."],
      ["3. Comunicaciones por correo y teléfono", "Al enviar el formulario y seleccionar la casilla de consentimiento, usted autoriza a ARKAX Engineering a contactarlo por correo electrónico o teléfono con relación a esa solicitud específica. Esta autorización no constituye consentimiento para mensajes automatizados de mercadeo no relacionados. Enviar el formulario tampoco crea una relación ingeniero-cliente ni obliga a las partes a continuar con el proyecto. Puede retirar su autorización de contacto en cualquier momento."],
      ["4. Cómo compartimos la información", "No vendemos ni alquilamos información personal. Podemos divulgar información a proveedores que apoyen el alojamiento web, las comunicaciones, el almacenamiento documental, la seguridad u otras operaciones comerciales, bajo expectativas apropiadas de confidencialidad y protección. También podremos divulgar información para cumplir la ley o solicitudes válidas, proteger derechos, investigar usos indebidos o completar una reorganización o transferencia comercial."],
      ["5. Conservación de datos", "Conservamos la información únicamente durante el tiempo razonablemente necesario para responder a su solicitud, prestar servicios, mantener registros profesionales y comerciales, resolver controversias, hacer cumplir acuerdos y satisfacer requisitos legales, regulatorios, fiscales, profesionales o de seguros. Los períodos pueden variar según la información y el proyecto."],
      ["6. Seguridad de la información", "Aplicamos medidas administrativas, técnicas y organizativas razonables destinadas a proteger la información contra acceso no autorizado, pérdida, uso indebido, alteración o divulgación. Sin embargo, ningún sitio, transmisión electrónica o sistema de almacenamiento puede garantizar seguridad absoluta. No envíe números de Seguro Social, información financiera, datos médicos, contraseñas u otra información altamente sensible mediante el formulario general."],
      ["7. Cookies y analítica", "El sitio puede utilizar cookies esenciales o tecnologías similares necesarias para su funcionamiento y para recordar la preferencia de idioma. Si se incorporan herramientas analíticas u otras tecnologías no esenciales, actualizaremos esta política y ofreceremos los avisos u opciones legalmente requeridos. También puede controlar las cookies desde su navegador."],
      ["8. Sus opciones y solicitudes", "Puede solicitar acceso, corrección o eliminación de la información que haya proporcionado, salvo aquella que debamos conservar por razones comerciales, profesionales o legales legítimas. También puede pedir que dejemos de contactarlo sobre una consulta. Para presentar una solicitud, utilice los datos indicados abajo. Podremos necesitar verificar su identidad antes de procesarla."],
      ["9. Privacidad de menores", "Este sitio y los servicios de ARKAX Engineering están dirigidos a adultos y empresas. No recopilamos conscientemente información personal de menores de 13 años mediante este sitio. Si considera que un menor proporcionó información, contáctenos para que podamos revisar y atender la situación."],
      ["10. Enlaces de terceros", "El sitio puede incluir enlaces a sitios o servicios de terceros. ARKAX Engineering no es responsable por sus prácticas de privacidad, seguridad o contenido. Recomendamos revisar sus avisos de privacidad antes de proporcionar información."],
      ["11. Cambios a esta política", "Podemos actualizar esta Política para reflejar cambios en nuestras prácticas, servicios, tecnología u obligaciones legales. La versión revisada se publicará en esta página con una nueva fecha de vigencia. El uso continuado del sitio después de una actualización estará sujeto a la política revisada."],
      ["12. Contacto", "Las preguntas o solicitudes relacionadas con esta Política pueden dirigirse a ARKAX Engineering LLC, Miami Gardens, Florida, por correo electrónico a dariel.fuentes@arkaxeng.com."]
    ],
    home: "Volver al sitio", language: "English"
  }
} as const;

export default function PrivacyPage(){
  const [lang,setLang]=useState<Lang>("en");
  useEffect(()=>{const value=new URLSearchParams(window.location.search).get("lang");setLang(value==="es"?"es":"en")},[]);
  useEffect(()=>{applyPageMeta("privacy",lang)},[lang]);
  const t=policy[lang];
  return <main className="legal-page">
    <header className="legal-header"><a className="legal-brand" href={lang==="es"?"/?lang=es":"/"} aria-label={lang==="en"?"ARKAX Engineering — Home":"ARKAX Engineering — Inicio"}>ARKAX <small>ENGINEERING</small></a><button onClick={()=>setLang(lang==="en"?"es":"en")}>{t.language}</button></header>
    <article className="legal-document">
      <p className="eyebrow"><i/>ARKAX ENGINEERING LLC</p>
      <h1>{t.title}</h1><p className="legal-date">{t.updated}</p><p className="legal-intro">{t.intro}</p>
      {t.sections.map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
      <a className="button legal-return" href={lang==="es"?"/?lang=es":"/"}>← {t.home}</a>
    </article>
    <SiteFooter lang={lang}/>
  </main>
}
