export type Lang = "en" | "es";

export const pageMeta = {
  home: {
    en: {
      title: "Structural Engineering Services in Miami, FL | ARKAX Engineering",
      description: "Structural design, calculations and construction management in South Florida for homes, commercial projects, additions, fences, gates, pergolas, canopies and railings."
    },
    es: {
      title: "Servicios de ingeniería estructural en Miami, FL | ARKAX Engineering",
      description: "Diseño y cálculos estructurales en el sur de Florida para viviendas, comercios, ampliaciones, cercas, portones, pérgolas, cubiertas y barandas."
    }
  },
  privacy: {
    en: {
      title: "Privacy Policy | ARKAX Engineering",
      description: "Learn how ARKAX Engineering handles personal information submitted through its website and project inquiry form."
    },
    es: {
      title: "Política de privacidad | ARKAX Engineering",
      description: "Conoce cómo ARKAX Engineering protege y utiliza la información personal enviada a través del sitio web y del formulario de consultas."
    }
  }
} as const;

export function applyPageMeta(page: keyof typeof pageMeta, lang: Lang) {
  const {title, description} = pageMeta[page][lang];
  document.documentElement.lang = lang;
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
}
