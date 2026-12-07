import Link from "next/link";
import Icono from "../Icono";
import {
  ENLACE_DIAGNOSTICO,
  ENLACE_TODOS_ARTICULOS,
  GUIA_RECURSOS,
  TEMAS_RECURSOS,
} from "./secciones";
import styles from "./nav.module.css";

/* El contenido de Recursos: el mega menú de la barra en línea (tono claro, dos
   columnas) y la columna de Recursos en el panel de celular (tono oscuro, una
   sola columna). Es el mismo marcado en los dos; el tono decide colores y
   columnas.

   `alElegir` cierra lo que lo contiene al pulsar un enlace. Hace falta porque
   los temas llevan a /blog/ con otra query: desde el propio blog la ruta no
   cambia, y el cierre al navegar, que escucha la ruta, no salta.

   Los títulos de columna son párrafos y no encabezados: el menú va en el
   header, antes del <main>, y un encabezado aquí adelantaría al H1. */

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
        <p className={styles.recursosTitulo}>Empiece aquí</p>
        <Link
          className={styles.recursosGuia}
          href={GUIA_RECURSOS.ruta}
          onClick={alElegir}
        >
          <span className={styles.recursosGuiaAntetitulo}>
            {GUIA_RECURSOS.antetitulo}
          </span>
          <span className={styles.recursosGuiaTitulo}>{GUIA_RECURSOS.titulo}</span>
          <span className={styles.recursosGuiaTexto}>{GUIA_RECURSOS.texto}</span>
        </Link>
        <ul className={styles.recursosLista}>
          <li>
            <Link
              className={styles.recursosEnlace}
              href={ENLACE_DIAGNOSTICO.ruta}
              onClick={alElegir}
            >
              <span className={`sp-icono sp-icono--sm ${styles.recursosIcono}`}>
                <Icono nombre={ENLACE_DIAGNOSTICO.icono} />
              </span>
              {ENLACE_DIAGNOSTICO.nombre}
            </Link>
          </li>
        </ul>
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
    </div>
  );
}
