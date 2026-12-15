import Link from "next/link";
import { ENLACES_EQUIPOS, ENLACES_IDIOMAS } from "@/app/components/nav/secciones";
import BotonContacto from "@/app/components/contacto/BotonContacto";
import EnlaceCorreo from "@/app/components/EnlaceCorreo";
import Icono from "@/app/components/Icono";
import LogotipoFooter from "@/app/components/LogotipoFooter";
import styles from "./Footer.module.css";

/* Modo landing: en /idioma/ con el fragmento #landing, el footer se reduce a la
   marca —que ahí deja de ser enlace, como la del header: LogotipoFooter.tsx—,
   la descripción, el teléfono, el botón de cotización y el aviso de
   privacidad. Las
   tres columnas de enlaces y el LinkedIn llevan `sp-oculto-landing`, la clase
   global que `interacciones.css` apaga bajo `html[data-landing]` — el mismo
   atributo y la misma clase con que el header se queda sin menú.

   Fuera del logotipo no hay lógica de React aquí a propósito: el HTML del servidor sale siempre
   completo, con todos los enlaces, así que el rastreador los ve igual que en el
   resto del sitio. Quien decide es el guion inline del layout, que marca el
   <html> antes del primer pintado, y useModoLanding.ts lo mantiene al navegar.
   Ese `display: none` deja los enlaces fuera del tabulador y sin clic. */
export default function Footer() {
  /* El año del copyright, para no tener que acordarse cada enero. Este es un
     componente de servidor y las páginas se prerrenderizan, así que el valor se
     fija en el build: se actualiza con el primer despliegue del año, no al dar
     la medianoche en el navegador del visitante. */
  const anio = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <p className={styles.logoWrap}>
            <LogotipoFooter />
          </p>
          <p className={styles.about}>
            Capacitación en idiomas para empresas. Acompañamos a las áreas de
            Recursos Humanos con programas a la medida, seguimiento en tiempo
            real y resultados medibles.
          </p>
          {/* El teléfono va en un solo elemento y siempre con este formato:
              Google Ads lo detecta en la página y lo sustituye por su número de
              desvío para medir las llamadas. No lo partas ni lo reformatees. Va
              en la columna de la marca, que es la que sigue visible en modo
              landing. */}
          <p className={styles.telefono}>
            {/* Un solo enlace tel:, con el ícono fuera del texto: el número va
                solo en su <span> para que Google Ads lo encuentre entero. */}
            <a className={styles.telefonoEnlace} href="tel:+525585265520">
              <span className={`sp-icono ${styles.telefonoIcono}`}>
                <Icono nombre="telefono" />
              </span>
              <span>+52 55 8526 5520</span>
            </a>
          </p>
          {/* El correo, debajo del teléfono y con su mismo estilo. También
              visible en modo landing. Al clic registra `clic_correo`
              (EnlaceCorreo.tsx). */}
          <p className={styles.correo}>
            <EnlaceCorreo
              className={styles.telefonoEnlace}
              claseIcono={styles.telefonoIcono}
            />
          </p>
          <BotonContacto className={`sp-btn sp-btn--rojo ${styles.cta}`}>
            Solicite una Cotización
          </BotonContacto>
          <a
            className={`${styles.social} sp-oculto-landing`}
            href="https://www.linkedin.com/company/s-peak"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            {/* Solo las letras, en blanco: sin el cuadro del logotipo ni la
                caja de ícono. */}
            <span className={styles.socialIcono}>
              <Icono nombre="linkedinLetras" />
            </span>
          </a>
        </div>

        <nav className="sp-oculto-landing" aria-labelledby="footer-idiomas">
          <h2 className={styles.title} id="footer-idiomas">
            {/* El título lleva al índice de idiomas, /idioma/. */}
            <Link href="/idioma/">Soluciones por Idioma</Link>
          </h2>
          <ul className={styles.list}>
            {ENLACES_IDIOMAS.map((e) => (
              <li key={e.ruta}>
                <Link className={styles.link} href={e.ruta}>
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="sp-oculto-landing" aria-labelledby="footer-equipo">
          <h2 className={styles.title} id="footer-equipo">
            Soluciones por Equipo
          </h2>
          <ul className={styles.list}>
            {ENLACES_EQUIPOS.map((e) => (
              <li key={e.ruta}>
                <Link className={styles.link} href={e.ruta}>
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="sp-oculto-landing" aria-labelledby="footer-recursos">
          <h2 className={styles.title} id="footer-recursos">
            Recursos
          </h2>
          <ul className={styles.list}>
            <li>
              <Link className={styles.link} href="/blog/">
                Centro de Recursos
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/diagnostico/">
                Diagnóstico para su compañía
              </Link>
            </li>
            <li>
              <Link className={styles.link} href="/nosotros/">
                Conózcanos
              </Link>
            </li>
            {/* Casos de éxito (/clientes/), oculta. Descomentar para
                reactivarla; la página sigue en su sitio. */}
            {/*
            <li>
              <Link className={styles.link} href="/clientes/">
                Casos de éxito
              </Link>
            </li>
            */}
          </ul>
        </nav>
      </div>

      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <nav className={styles.legal} aria-label="Legal">
            <Link className={styles.legalLink} href="/aviso-de-privacidad/">
              Aviso de privacidad
            </Link>
          </nav>
          <p>© {anio} S-Peak. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
