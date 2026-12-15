"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Encabezado } from "@/lib/posts";
import styles from "./IndiceContenidos.module.css";

const ESCRITORIO = "(min-width: 961px)";

/* La línea de lectura, en px desde arriba de la ventana: un encabezado es el
   actual cuando su borde de arriba ya la pasó. Es el header fijo (68px) más
   aire, el mismo margen que descuenta el `top` de .sp-lectura-sticky. */
const LINEA = 140;

/* Las preguntas de esta sección no se listan nunca: queda solo su H2. */
const ES_FAQ = /^Preguntas frecuentes/;

type Seccion = { h2: Encabezado | null; h3: Encabezado[] };

// Único componente de cliente de la nota. Recibe los encabezados ya calculados
// en el servidor; aquí solo vive el estado de apertura y el marcado del activo.
//
// Con `porSecciones` (las notas del blog) la lista muestra solo los H2, y los
// H3 de una sección se despliegan mientras esa sección está en pantalla; las
// preguntas frecuentes nunca. La caja tiene un alto máximo y la lista se
// desplaza por dentro, siguiendo sola al encabezado actual. Sin la opción (el
// aviso de privacidad) la lista es la de siempre: todos los encabezados.
export default function IndiceContenidos({
  encabezados,
  porSecciones = false,
}: {
  encabezados: Encabezado[];
  porSecciones?: boolean;
}) {
  const [activo, setActivo] = useState<string>("");
  const [seccionActiva, setSeccionActiva] = useState<string>("");
  // Cerrado en el servidor: es lo correcto en móvil y evita el parpadeo.
  // En escritorio se abre al hidratar. Sin JavaScript queda plegado pero usable.
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLElement>(null);

  /* Los encabezados agrupados por H2. Un H3 antes del primer H2 queda en una
     sección sin H2 y se lista siempre. */
  const secciones = useMemo<Seccion[]>(() => {
    const salida: Seccion[] = [];
    for (const e of encabezados) {
      if (e.nivel === 2 || salida.length === 0) {
        salida.push(e.nivel === 2 ? { h2: e, h3: [] } : { h2: null, h3: [e] });
      } else {
        salida[salida.length - 1].h3.push(e);
      }
    }
    return salida.map((s) => (s.h2 && ES_FAQ.test(s.h2.texto) ? { ...s, h3: [] } : s));
  }, [encabezados]);

  useEffect(() => {
    const mq = window.matchMedia(ESCRITORIO);
    const aplicar = () => setAbierto(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  /* El encabezado actual y su sección: el último cuyo borde de arriba ya pasó
     la línea de lectura. Se lee en cada scroll (Lenis mueve la ventana con
     scrollTo, así que también dispara `scroll`), una vez por cuadro. */
  useEffect(() => {
    if (encabezados.length === 0) return;
    const nodos = encabezados
      .map((e) => ({ e, nodo: document.getElementById(e.id) }))
      .filter((x): x is { e: Encabezado; nodo: HTMLElement } => x.nodo !== null);
    if (nodos.length === 0) return;

    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      let actual: Encabezado | null = null;
      let seccion: Encabezado | null = null;
      for (const { e, nodo } of nodos) {
        if (nodo.getBoundingClientRect().top > LINEA) break;
        actual = e;
        if (e.nivel === 2) seccion = e;
      }
      // Antes del primer encabezado, el primero queda marcado. Un H3 que no
      // se lista (las preguntas frecuentes) marca el H2 de su sección.
      const listado =
        actual && actual.nivel === 3 && porSecciones && seccion && ES_FAQ.test(seccion.texto)
          ? seccion
          : actual;
      setActivo(listado?.id ?? nodos[0].e.id);
      setSeccionActiva(seccion?.id ?? "");
    };
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alDesplazar);
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alDesplazar);
      if (cuadro) cancelAnimationFrame(cuadro);
    };
  }, [encabezados, porSecciones]);

  /* La lista sigue al encabezado actual: si queda fuera de la parte visible
     de la caja, la caja se desplaza para mostrarlo a un tercio de su alto. Se
     mueve solo la caja, con scrollTo sobre ella, y no la página
     (scrollIntoView también desplazaría la ventana). */
  useEffect(() => {
    if (!porSecciones || !activo) return;
    const contenedor = caja.current;
    if (!contenedor || contenedor.scrollHeight <= contenedor.clientHeight) return;
    // Espera a que termine de abrirse o cerrarse la sección (0.2s).
    const t = window.setTimeout(() => {
      const enlace = contenedor.querySelector<HTMLElement>(`a[href="#${CSS.escape(activo)}"]`);
      if (!enlace) return;
      const arriba = enlace.getBoundingClientRect().top - contenedor.getBoundingClientRect().top;
      // Entero a la vista, por debajo del título fijo «Contenido» (48px).
      const visible = arriba >= 48 && arriba + enlace.offsetHeight <= contenedor.clientHeight - 8;
      if (visible) return;
      contenedor.scrollTo({
        top: contenedor.scrollTop + arriba - contenedor.clientHeight / 3,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }, 220);
    return () => window.clearTimeout(t);
  }, [activo, seccionActiva, porSecciones]);

  if (encabezados.length === 0) return null;

  const enlace = (e: Encabezado) => (
    <a
      href={`#${e.id}`}
      className={`${styles.enlace} ${activo === e.id ? styles.activo : ""}`}
      aria-current={activo === e.id ? "true" : undefined}
    >
      {e.texto}
    </a>
  );

  return (
    /* data-lenis-prevent-wheel: la rueda sobre la caja la desplaza a ella, y
       no la página a través de Lenis. Al llegar al final, el desplazamiento
       pasa a la página de forma nativa (sin overscroll-behavior: contain),
       así que la página nunca se traba. */
    <nav
      ref={caja}
      aria-label="Contenido del artículo"
      className={porSecciones ? styles.caja : undefined}
      data-lenis-prevent-wheel={porSecciones ? "" : undefined}
    >
      <details
        className={styles.indice}
        open={abierto}
        onToggle={(e) => setAbierto(e.currentTarget.open)}
      >
        <summary className={styles.resumen}>Contenido</summary>
        {porSecciones ? (
          <ol className={styles.lista}>
            {secciones.map((s, i) => {
              const desplegada = !s.h2 || s.h2.id === seccionActiva;
              return (
                <li key={s.h2?.id ?? `inicio-${i}`} className={styles.item}>
                  {s.h2 ? enlace(s.h2) : null}
                  {s.h3.length > 0 ? (
                    /* Cerrada, la sublista no se ve, no se enfoca y los
                       lectores de pantalla no la leen (inert). */
                    <div
                      className={styles.subsecciones}
                      data-abierta={desplegada ? "si" : "no"}
                      inert={!desplegada}
                    >
                      <ol className={styles.sublista}>
                        {s.h3.map((h) => (
                          <li key={h.id} className={styles.itemNivel3}>
                            {enlace(h)}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <ol className={styles.lista}>
            {encabezados.map((e) => (
              <li key={e.id} className={e.nivel === 3 ? styles.itemNivel3 : styles.item}>
                {enlace(e)}
              </li>
            ))}
          </ol>
        )}
      </details>
    </nav>
  );
}
