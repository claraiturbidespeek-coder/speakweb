import Link from "next/link";
import Icono from "../Icono";
import {
  DIAGNOSTICO_RECURSOS,
  ENLACE_TODOS_ARTICULOS,
  GUIA_RECURSOS,
  TEMAS_RECURSOS,
} from "./secciones";
import styles from "./nav.module.css";

/* El contenido del mega menú de Recursos en la barra en línea. El panel de
   celular no lo usa; su submenú de Recursos es una lista (MenuCompleto.tsx).

   Las mismas tres columnas que Servicios: la tarjeta de la guía, los temas y
   la tarjeta del diagnóstico. Las filas de tema son las mismas que las de
   Servicios: su elemento visual de 32px y la etiqueta.

   `alElegir` cierra lo que lo contiene al pulsar un enlace. Hace falta porque
   los temas llevan a /blog/ con otra query: desde el propio blog la ruta no
   cambia, y el cierre al navegar, que escucha la ruta, no salta.

   Los títulos de columna son párrafos y no encabezados: el menú va en el
   header, antes del <main>, y un encabezado aquí adelantaría al H1. Por lo
   mismo, el título de cada tarjeta es un <span>. */

export default function PanelRecursos({ alElegir }: { alElegir?: () => void }) {
  return (
    <div className={styles.recursos}>
      <div className={styles.recursosNav}>
        <div className={`${styles.recursosColumna} ${styles.recursosColumnaGuia}`}>
          <Link
            className={`${styles.recursosTarjeta} ${styles.recursosGuia} sp-vidrio-rosa`}
            href={GUIA_RECURSOS.ruta}
            onClick={alElegir}
          >
            <span className={styles.recursosTarjetaCabecera}>
              <span className={styles.recursosAntetitulo}>{GUIA_RECURSOS.antetitulo}</span>
              <span className={styles.recursosTarjetaTitulo}>{GUIA_RECURSOS.titulo}</span>
              <span className={styles.recursosTarjetaTexto}>{GUIA_RECURSOS.texto}</span>
            </span>
            <ul className={styles.recursosGuiaPuntos}>
              {GUIA_RECURSOS.cubre.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
            <span className={styles.recursosGuiaAccion}>
              {GUIA_RECURSOS.accion} <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>

        <div className={styles.recursosColumna}>
          <p className={styles.recursosTitulo}>Para profundizar</p>
          <ul className={styles.recursosLista}>
            {TEMAS_RECURSOS.map((t) => (
              <li key={t.ruta}>
                <Link className={styles.recursosEnlace} href={t.ruta} onClick={alElegir}>
                  <span className={`sp-icono ${styles.recursosVisual} ${styles.recursosIcono}`}>
                    <Icono nombre={t.icono} />
                  </span>
                  {t.nombre}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            className={styles.recursosTodos}
            href={ENLACE_TODOS_ARTICULOS.ruta}
            onClick={alElegir}
          >
            {ENLACE_TODOS_ARTICULOS.nombre} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <div className={styles.recursosDestacado}>
        <TarjetaDiagnostico alElegir={alElegir} />
      </div>
    </div>
  );
}

/* La tarjeta navy del diagnóstico: la última columna de los mega menús de
   Recursos y de Servicios y, con `compacta`, el cierre de esos dos submenús en
   el panel de celular. El botón es un <span> con aspecto de botón y no un
   <button>: toda la tarjeta es el enlace, y un control dentro de otro no es
   válido.

   La compacta es una franja baja: el antetítulo y el título a la izquierda y
   la flecha en su círculo a la derecha, como en las tarjetas de nota. Sin la
   línea de texto ni el botón, para que en un teléfono el final del submenú
   quepa en pantalla. */
export function TarjetaDiagnostico({
  alElegir,
  compacta = false,
}: {
  alElegir?: () => void;
  compacta?: boolean;
}) {
  return (
    <Link
      className={`${styles.recursosTarjeta} ${styles.recursosDiagnostico}${
        compacta ? ` ${styles.diagnosticoCompacto}` : ""
      }`}
      href={DIAGNOSTICO_RECURSOS.ruta}
      onClick={alElegir}
    >
      <span className={styles.recursosTarjetaCabecera}>
        <span className={styles.recursosAntetitulo}>{DIAGNOSTICO_RECURSOS.antetitulo}</span>
        <span className={styles.recursosTarjetaTitulo}>{DIAGNOSTICO_RECURSOS.titulo}</span>
        {compacta ? null : (
          <span className={styles.recursosTarjetaTexto}>{DIAGNOSTICO_RECURSOS.texto}</span>
        )}
      </span>
      {compacta ? (
        <span className={`sp-icono sp-icono--md ${styles.diagnosticoFlecha}`} aria-hidden="true">
          <Icono nombre="flechaEnlace" />
        </span>
      ) : (
        <span className={`sp-btn sp-btn--rojo ${styles.recursosBoton}`}>
          {DIAGNOSTICO_RECURSOS.accion}
        </span>
      )}
    </Link>
  );
}
