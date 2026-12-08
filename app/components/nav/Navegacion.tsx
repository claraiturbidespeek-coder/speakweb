"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Desplegable from "./Desplegable";
import PanelRecursos from "./PanelRecursos";
import {
  anclasDeRuta,
  ENLACE_INDICE_IDIOMAS,
  ENLACES_EQUIPOS,
  ENLACES_IDIOMAS,
  ENLACE_CLIENTES,
  ENLACES_SUELTOS,
} from "./secciones";
import { irACasosDeExito } from "./irACasosDeExito";
import useModoLanding from "./useModoLanding";
import styles from "./nav.module.css";

/* La navegación en línea del header.

   Es una isla de cliente por el modo landing: el fragmento de la URL no llega
   al servidor y decide cuál de las dos navegaciones se pinta. El logo y el
   botón de contacto siguen fuera de la isla.

   Las dos ocupan el mismo sitio, la columna del medio del header, y comparten
   la misma caja de estilos —`.nav`, `.list`, `.item`, `.link`—: son la misma
   barra de enlaces con distinto contenido, y por eso también desaparecen las
   dos en el mismo punto, 960px.

   Lo que cambia es a dónde llevan. Fuera del modo landing, el menú general del
   sitio. Dentro, las secciones de la propia página y nada más: en modo landing
   el header no ofrece ninguna salida —el logo deja de ser enlace y el botón de
   menú no se monta—, así que estos son enlaces internos, `<a href="#...">` y
   no <Link>, y no navegan a ninguna otra ruta.

   Del clic se encarga ScrollSuave: delega en el documento sobre `a[href^="#"]`
   y hace el desplazamiento y el pushState al `id`. Que ese pushState pise el
   `#landing` de la URL no apaga el modo: useModoLanding lee el fragmento una
   sola vez por ruta, que es justo para lo que se escribió así.

   Por debajo de 960px esta barra se retira y las mismas anclas se ofrecen en
   el panel de MenuAnclas.tsx, junto a Cotizar. */

export default function Navegacion() {
  const landing = useModoLanding();
  const anclas = anclasDeRuta(usePathname());

  if (landing) {
    return (
      <nav
        className={styles.anclas}
        aria-label="Secciones de esta página"
      >
        <ul className={styles.list}>
          {anclas.map((s) => (
            <li key={s.ancla} className={styles.item}>
              <a className={styles.link} href={s.ancla}>
                {s.nombre}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav className={`${styles.nav} sp-menu`} aria-label="Principal">
      <ul className={styles.list}>
        <li className={styles.item}>
          <Desplegable
            etiqueta="Idiomas"
            enlaces={[ENLACE_INDICE_IDIOMAS, ...ENLACES_IDIOMAS]}
          />
        </li>
        <li className={styles.item}>
          <Desplegable etiqueta="Equipos" enlaces={ENLACES_EQUIPOS} />
        </li>
        <li className={styles.item}>
          <Link
            className={styles.link}
            href={ENLACE_CLIENTES.ruta}
            onClick={(e) => irACasosDeExito(e)}
          >
            <span className={styles.subrayado}>{ENLACE_CLIENTES.nombre}</span>
          </Link>
        </li>
        {ENLACES_SUELTOS.map((e) => (
          <li key={e.ruta} className={styles.item}>
            <Link className={styles.link} href={e.ruta}>
              <span className={styles.subrayado}>{e.nombre}</span>
            </Link>
          </li>
        ))}
        <li className={`${styles.item} ${styles.itemMega}`}>
          <Desplegable etiqueta="Recursos" abrirAlPasar>
            <PanelRecursos tono="claro" />
          </Desplegable>
        </li>
      </ul>
    </nav>
  );
}
