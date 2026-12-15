"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import type { Categoria } from "@/lib/posts";
import styles from "./ListadoBlog.module.css";

const TODOS = "todos";
/* Doce tarjetas por tanda, la guía incluida: 12 se reparte en filas completas
   con 4, 3, 2 y 1 columnas. */
const PASO = 12;
const PARAMETRO = "categoria";

/* La categoría viene también en la URL, `/blog/?categoria=<slug>`, para que el
   filtro sea compartible y el menú de Recursos pueda abrir el blog ya filtrado.

   La lectura va en un componente aparte y dentro de <Suspense>: useSearchParams
   en una página prerenderizada pasa a cliente todo lo que hay hasta el Suspense
   más cercano. Aislado aquí, lo que se pierde del HTML inicial es este
   componente, que no pinta nada, y no las 22 tarjetas. Escucha cada cambio de
   la query, así que un enlace a otra categoría desde el propio blog también
   cambia el filtro. Un slug que no es una categoría se trata como "Todos". */
function FiltroDeLaURL({
  validos,
  alLeer,
}: {
  validos: string[];
  alLeer: (slug: string) => void;
}) {
  const parametros = useSearchParams();
  const valor = parametros.get(PARAMETRO);
  const slug = valor && validos.includes(valor) ? valor : TODOS;

  useEffect(() => {
    alLeer(slug);
    // `alLeer` solo llama a setters de estado: cualquier versión sirve y lo
    // único que importa es el slug.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return null;
}

// Las tarjetas llegan como children ya renderizadas en el servidor: aquí no
// se pinta ninguna. Este componente solo gobierna dos atributos del envoltorio
// y el CSS decide qué se ve. Así todos los enlaces están en el HTML inicial.
//
// `total` es el número de notas, el que se muestra en «Todos». `fijas` son las
// tarjetas que van delante y no son notas (la guía): no cuentan en el número,
// pero sí en la rejilla, así que la carga progresiva cuenta `total + fijas`.
export default function ListadoBlog({
  categorias,
  total,
  fijas = 0,
  children,
}: {
  categorias: Categoria[];
  total: number;
  fijas?: number;
  children: ReactNode;
}) {
  const tarjetas = total + fijas;
  const [filtro, setFiltro] = useState<string>(TODOS);
  const [visibles, setVisibles] = useState<number>(PASO);
  const centinela = useRef<HTMLDivElement>(null);

  const quedanOcultas = filtro === TODOS && visibles < tarjetas;

  useEffect(() => {
    if (!quedanOcultas) return;
    const nodo = centinela.current;
    if (!nodo) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisibles((v) => Math.min(v + PASO, tarjetas));
        }
      },
      { rootMargin: "300px 0px" }
    );
    observador.observe(nodo);
    return () => observador.disconnect();
  }, [quedanOcultas, tarjetas]);

  const aplicarFiltro = (slug: string) => {
    setFiltro(slug);
    setVisibles(PASO);
  };

  // Al elegir en los botones, la URL se actualiza sin navegar ni añadir
  // entrada al historial, conservando el resto de la query (utm, gclid).
  const cambiarFiltro = (slug: string) => {
    aplicarFiltro(slug);
    const parametros = new URLSearchParams(window.location.search);
    if (slug === TODOS) parametros.delete(PARAMETRO);
    else parametros.set(PARAMETRO, slug);
    const query = parametros.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
  };

  return (
    <>
      <Suspense fallback={null}>
        <FiltroDeLaURL
          validos={categorias.map((c) => c.slug)}
          alLeer={aplicarFiltro}
        />
      </Suspense>

      {/* TODO: cuando existan las páginas de categoría, estos botones pasan a
          <Link href={`/category/${c.slug}/`}> y el filtrado deja de ser local. */}
      <div className={styles.filtro} role="group" aria-label="Filtrar por categoría">
        <button
          type="button"
          className={`${styles.opcion} ${filtro === TODOS ? styles.activa : ""}`}
          aria-pressed={filtro === TODOS}
          onClick={() => cambiarFiltro(TODOS)}
        >
          Todos <span className={styles.cuenta}>{total}</span>
        </button>
        {categorias.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={`${styles.opcion} ${filtro === c.slug ? styles.activa : ""}`}
            aria-pressed={filtro === c.slug}
            onClick={() => cambiarFiltro(c.slug)}
          >
            {c.nombre} <span className={styles.cuenta}>{c.total}</span>
          </button>
        ))}
      </div>

      {/* Sin JavaScript el estado nunca cambia y solo se verían las primeras
          doce. Esto devuelve las 22 a la vista. */}
      <noscript>
        <style>{`.${styles.rejilla} > * { display: block !important }`}</style>
      </noscript>

      <ul
        className={styles.rejilla}
        data-filtro={filtro}
        data-visibles={visibles}
      >
        {children}
      </ul>

      <div ref={centinela} aria-hidden="true" />

      {quedanOcultas ? (
        <div className={styles.masWrap}>
          <button
            type="button"
            className="sp-btn sp-btn--rojo"
            onClick={() => setVisibles((v) => Math.min(v + PASO, tarjetas))}
          >
            Ver más artículos
          </button>
        </div>
      ) : null}
    </>
  );
}
