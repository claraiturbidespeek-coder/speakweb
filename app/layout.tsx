import type { Metadata } from "next";
import localFont from "next/font/local";
import ProveedorContacto from "./components/contacto/ProveedorContacto";
import Footer from "./components/Footer";
import GoogleTagManager from "./components/GoogleTagManager";
import GuardarAtribucion from "./components/GuardarAtribucion";
import Header from "./components/Header";
import PixelOpenAI from "./components/PixelOpenAI";
import ScrollSuave from "./components/ScrollSuave";
import VolverArriba from "./components/VolverArriba";
import FlotanteWhatsApp from "./components/whatsapp/FlotanteWhatsApp";
import "./globals.css";

const montserrat = localFont({
  src: "../public/fonts/montserrat-latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-montserrat",
  /* Sin el respaldo automático: next/font genera uno solo, calculado para el
     peso normal y sin declarar peso, así que en negrita el navegador sintetiza
     la de Arial Regular, más estrecha que Montserrat Bold, y el titular del
     héroe cambiaba de líneas al llegar la fuente. El respaldo, con un
     @font-face por peso, está en base.css y entra en --font-sitio. */
  adjustFontFallback: false,
});

/* Organization es dato del sitio, no de una página: va una sola vez, aquí, y
   no repetido en cada ruta. Cada página aporta lo suyo —Breadcrumb, Service,
   FAQPage— desde su propio marcado. No hay LocalBusiness: S-Peak no atiende en
   un local. El @id lo usan las notas del blog como `publisher` y los Service
   del índice y de las seis páginas de idioma como `provider`. */
const DATOS_SITIO = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://s-peak.com/#organizacion",
  name: "S-Peak",
  url: "https://s-peak.com",
  /* La versión para fondo claro (texto en el navy de marca): los buscadores
     muestran el logo sobre blanco, donde la blanca del header no se lee. */
  logo: "https://s-peak.com/brand/logo_navy.svg",
  description:
    "S-Peak capacita a equipos de empresas en México en inglés, francés, alemán, italiano, portugués y español para extranjeros, con programas por puesto, registro ante la STPS y constancia DC-3.",
  areaServed: { "@type": "Country", name: "México" },
  /* El año de fundación, el «desde 2006» de /nosotros/. */
  foundingDate: "2006",
  /* Los seis idiomas que imparte, en códigos ISO 639-1. */
  knowsLanguage: ["en", "fr", "de", "it", "pt", "es"],
  /* El mismo número del footer y del llms.txt, y el correo de contacto. */
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+52 55 8526 5520",
    email: "hola@s-peak.com",
    contactType: "sales",
    areaServed: "MX",
    availableLanguage: "es",
  },
  sameAs: ["https://www.linkedin.com/company/s-peak"],
});

export const metadata: Metadata = {
  title: "S-Peak",
  icons: {
    icon: "/brand/favicon.png",
  },
  openGraph: {
    locale: "es_MX",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /* `suppressHydrationWarning` está aquí por el guion de modo landing de más
       abajo: escribe `data-landing` en este mismo elemento antes de que React
       hidrate, así que el atributo está en el DOM y no en el HTML del
       servidor, y React lo cantaba como desajuste. Es el aviso el que sobra,
       no el atributo: el guion tiene que correr antes del primer pintado.

       El silencio no se extiende: React solo lo aplica al elemento que lo
       lleva —sus atributos y su texto—, no a los hijos. Cualquier otro
       desajuste del árbol se sigue avisando.

       `data-scroll-behavior="smooth"`: base.css pone `scroll-behavior: smooth`
       en <html>, y desde Next 16 el router ya no lo desactiva al cambiar de
       ruta salvo que este atributo se lo pida. Sin él, el salto arriba al
       navegar salía animado: Next comprobaba la posición antes de que la
       animación avanzara, creía que la página nueva seguía fuera de vista y la
       recolocaba con scrollIntoView, dejando la nota bajo el header fijo o
       a media página. Con él, el cambio de ruta abre arriba al instante y las
       anclas de la misma página siguen siendo suaves. */
    <html
      lang="es"
      className={montserrat.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        {/* Modo landing, antes del primer pintado.

            El fragmento no viaja al servidor, así que el HTML sale siempre con
            el menú: si el modo se decidiera solo al hidratar, el menú se vería
            —y sería clicable— durante ese frame, que es justo lo que una
            landing de campaña no puede permitirse. Este guion marca el <html>
            mientras el navegador todavía no ha parseado el header, y la regla
            de interacciones.css lo esconde desde el primer pintado.

            Se activa con #landing o con cualquier hash que empiece por
            #landing-. Lo que sigue al guion es el id de una sección
            (#landing-faq lleva a #faq): el navegador no salta solo porque no
            existe un id "landing-faq", así que el guion vigila el DOM y hace
            el scroll instantáneo en cuanto la sección aparece —scrollIntoView
            respeta el scroll-margin-top de base.css— y lo repite en
            DOMContentLoaded por si al aparecer la página aún no era lo bastante
            alta para llegar. Si la sección no existe, se queda arriba.
            #landing-contacto no hace scroll: abre el modal de contacto, y eso
            lo hace ProveedorContacto al montar.

            Va inline y como primer hijo del <body> a propósito: un <Script> de
            Next se carga después y llegaría tarde. useModoLanding.ts mantiene
            el atributo al navegar dentro del sitio. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var h=location.hash;if(location.pathname.indexOf('/idioma/')===0&&(h==='#landing'||h.indexOf('#landing-')===0)){document.documentElement.setAttribute('data-landing','');var id=h.slice(9);if(id&&id!=='contacto'){var ir=function(){var el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'instant',block:'start'});return !!el};var mo=new MutationObserver(function(){if(ir())mo.disconnect()});mo.observe(document,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',function(){mo.disconnect();ir()})}}}catch(e){}",
          }}
        />
        {/* GTM. Va después del guion de modo landing, que necesita ser el
            primero, y no pinta nada si NEXT_PUBLIC_GTM_ID no está definida:
            así las vistas previas quedan sin medición. Ver el componente. */}
        <GoogleTagManager />
        {/* Píxel de OpenAI Ads: mismo criterio que GTM, no pinta nada si
            NEXT_PUBLIC_OAIQ_PIXEL_ID no está definida. Ver el componente. */}
        <PixelOpenAI />

        {/* Etiqueta nativa: con next/script el JSON-LD se inyectaría desde el
            cliente y no estaría en el HTML que lee Google. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: DATOS_SITIO }}
        />
        {/* El proveedor monta el modal de contacto una sola vez para todo el
            sitio. `children` cruza esta frontera como prop, así que las páginas
            siguen renderizándose en el servidor. */}
        <ScrollSuave />
        <GuardarAtribucion />
        <ProveedorContacto>
          <Header />
          {children}
          <Footer />
        </ProveedorContacto>
        <VolverArriba />
        {/* El flotante de WhatsApp, global: antes lo montaba cada una de las
            seis landings de idioma. Montado aquí una vez aparece en todo el
            sitio, y sigue leyendo el contexto de cada página por su cuenta
            —la URL de origen y, cuando la ruta es una de /idioma/, el idioma—
            porque lo resuelve al enviar con usePathname y lib/atribucion.ts. */}
        <FlotanteWhatsApp />
      </body>
    </html>
  );
}
