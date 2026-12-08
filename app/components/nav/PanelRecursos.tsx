import Link from "next/link";
import Icono from "../Icono";
import {
  DIAGNOSTICO_RECURSOS,
  ENLACE_TODOS_ARTICULOS,
  GUIA_RECURSOS,
  TEMAS_RECURSOS,
} from "./secciones";
import styles from "./nav.module.css";

/* El contenido de Recursos: el mega menú de la barra en línea (tono claro, tres
   columnas) y la columna de Recursos en el panel de celular (tono oscuro, una
   sola columna). Es el mismo marcado en los dos; el tono decide colores y
   columnas.

   En el mega menú las tres columnas miden lo mismo: la rejilla estira las
   columnas a la más alta y cada tarjeta ocupa su columna entera, con su
   enlace o su botón al pie. Solo la columna de temas lleva título, «Por
   tema», en el mega menú y en celular; en el mega menú las tarjetas arrancan
   a su altura.

   `alElegir` cierra lo que lo contiene al pulsar un enlace. Hace falta porque
   los temas llevan a /blog/ con otra query: desde el propio blog la ruta no
   cambia, y el cierre al navegar, que escucha la ruta, no salta.

   Los títulos de columna son párrafos y no encabezados: el menú va en el
   header, antes del <main>, y un encabezado aquí adelantaría al H1. Por lo
   mismo, el título de cada tarjeta es un <span>. */

export default function PanelRecursos({
  tono,
  alElegir,
}: {
  tono: "claro" | "oscuro";
  alElegir?: () => void;
}) {
  return (
    <div
      className={`${styles.recursos} ${
        tono === "claro" ? styles.recursosClaro : styles.recursosOscuro
      }`}
    >
      <div className={styles.recursosColumna}>
        <Link
          className={`${styles.recursosTarjeta} ${styles.recursosGuia}${
            tono === "claro" ? " sp-vidrio-rosa" : ""
          }`}
          href={GUIA_RECURSOS.ruta}
          onClick={alElegir}
        >
          <span className={styles.recursosTarjetaCabecera}>
            <span className={styles.recursosAntetitulo}>{GUIA_RECURSOS.antetitulo}</span>
            <span className={styles.recursosTarjetaTitulo}>{GUIA_RECURSOS.titulo}</span>
            <span className={styles.recursosTarjetaTexto}>{GUIA_RECURSOS.texto}</span>
          </span>
          {/* Solo en el mega menú: llena la tarjeta estirada a la altura de la
              columna de temas. En celular la tarjeta mide su alto natural y
              no hay hueco que llenar. */}
          {tono === "claro" ? (
            <ul className={styles.recursosGuiaPuntos}>
              {GUIA_RECURSOS.cubre.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          ) : null}
          <span className={styles.recursosGuiaAccion}>
            {GUIA_RECURSOS.accion} <span aria-hidden="true">→</span>
          </span>
        </Link>
      </div>

      <div className={styles.recursosColumna}>
        <p className={styles.recursosTitulo}>Por tema</p>
        <ul className={styles.recursosLista}>
          {TEMAS_RECURSOS.map((t) => (
            <li key={t.ruta}>
              <Link className={styles.recursosEnlace} href={t.ruta} onClick={alElegir}>
                <span className={`sp-icono sp-icono--sm ${styles.recursosIcono}`}>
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

      <div className={styles.recursosColumna}>
        {/* El botón es un <span> con aspecto de botón y no un <button>: toda la
            tarjeta es el enlace, y un control dentro de otro no es válido. */}
        <Link
          className={`${styles.recursosTarjeta} ${styles.recursosDiagnostico}`}
          href={DIAGNOSTICO_RECURSOS.ruta}
          onClick={alElegir}
        >
          <span className={styles.recursosTarjetaCabecera}>
            <span className={styles.recursosAntetitulo}>
              {DIAGNOSTICO_RECURSOS.antetitulo}
            </span>
            <span className={styles.recursosTarjetaTitulo}>
              {DIAGNOSTICO_RECURSOS.titulo}
            </span>
            <span className={styles.recursosTarjetaTexto}>{DIAGNOSTICO_RECURSOS.texto}</span>
          </span>
          <span className={`sp-btn sp-btn--rojo ${styles.recursosBoton}`}>
            {DIAGNOSTICO_RECURSOS.accion}
          </span>
        </Link>
      </div>
    </div>
  );
}
