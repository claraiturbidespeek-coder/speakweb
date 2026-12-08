import Link from "next/link";
import Icono from "../Icono";
import { TarjetaDiagnostico } from "./PanelRecursos";
import { ENLACE_INDICE_IDIOMAS, ENLACES_EQUIPOS, ENLACES_IDIOMAS } from "./secciones";
import styles from "./nav.module.css";

/* El mega menú de Servicios en la barra en línea. Es el de Recursos con otro
   contenido: las mismas tres columnas (idiomas, equipos y el diagnóstico), las
   mismas clases de columna, título, fila y enlace al pie, y la misma tarjeta
   del diagnóstico.

   Cada fila lleva su elemento visual de 32px: los idiomas, su bandera en
   círculo (la misma del home, decorativa: el nombre va escrito al lado); las
   áreas, su icono del registro, en el recuadro rosa de los temas de Recursos.
   Los títulos de columna son párrafos, por lo mismo que en Recursos: el menú
   va antes del <main> y del H1. */

export default function PanelServicios() {
  return (
    <div className={styles.recursos}>
      <div className={styles.recursosNav}>
        <div className={styles.recursosColumna}>
          <p className={styles.recursosTitulo}>Soluciones por idioma</p>
          <ul className={styles.recursosLista}>
            {ENLACES_IDIOMAS.map((e) => (
              <li key={e.ruta}>
                <Link className={styles.recursosEnlace} href={e.ruta}>
                  <span className={styles.recursosVisual}>
                    <img
                      className={styles.recursosBandera}
                      src={`/images/banderas/${e.bandera}.svg`}
                      alt=""
                      width="24"
                      height="24"
                      loading="lazy"
                    />
                  </span>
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
                  <span className={`sp-icono ${styles.recursosVisual} ${styles.recursosIcono}`}>
                    <Icono nombre={e.icono} />
                  </span>
                  {e.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.recursosDestacado}>
        <TarjetaDiagnostico />
      </div>
    </div>
  );
}
