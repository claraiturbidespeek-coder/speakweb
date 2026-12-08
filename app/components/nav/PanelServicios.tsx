import Link from "next/link";
import { TarjetaDiagnostico } from "./PanelRecursos";
import { ENLACE_INDICE_IDIOMAS, ENLACES_EQUIPOS, ENLACES_IDIOMAS } from "./secciones";
import styles from "./nav.module.css";

/* El mega menú de Servicios en la barra en línea. Es el de Recursos con otro
   contenido: las mismas clases de columna, título, fila y enlace al pie, la
   misma tarjeta del diagnóstico y la misma igualdad de alturas. Lo propio es
   el reparto de columnas (.recursosServicios en nav.module.css).

   Las filas no llevan icono: las páginas de idioma y de equipo no tienen uno
   en el registro de Icono.tsx. Los títulos de columna son párrafos, por lo
   mismo que en Recursos: el menú va antes del <main> y del H1. */

export default function PanelServicios() {
  return (
    <div className={`${styles.recursos} ${styles.recursosClaro} ${styles.recursosServicios}`}>
      <div className={styles.recursosColumna}>
        <p className={styles.recursosTitulo}>Soluciones por idioma</p>
        <ul className={styles.recursosLista}>
          {ENLACES_IDIOMAS.map((e) => (
            <li key={e.ruta}>
              <Link className={styles.recursosEnlace} href={e.ruta}>
                {e.nombre}
              </Link>
            </li>
          ))}
        </ul>
        <Link className={styles.recursosTodos} href={ENLACE_INDICE_IDIOMAS.ruta}>
          {ENLACE_INDICE_IDIOMAS.nombre} <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className={styles.recursosColumna}>
        <p className={styles.recursosTitulo}>Soluciones por equipo</p>
        <ul className={styles.recursosLista}>
          {ENLACES_EQUIPOS.map((e) => (
            <li key={e.ruta}>
              <Link className={styles.recursosEnlace} href={e.ruta}>
                {e.nombre}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.recursosColumna}>
        <TarjetaDiagnostico />
      </div>
    </div>
  );
}
