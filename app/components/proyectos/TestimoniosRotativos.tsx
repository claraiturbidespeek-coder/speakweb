"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./ProyectosVideo.module.css";

/* La celda destacada del bento (F) con varios testimonios que se turnan. El
   único trozo de cliente de la celda: cada testimonio llega ya pintado desde
   el servidor (ProyectosVideo) y aquí solo vive cuál se ve.

   - Los testimonios se apilan en la misma celda de un grid, así que la
     tarjeta mide siempre lo que el más alto y no cambia de alto al pasar de
     uno a otro. Con un fundido, como el tablero de /nosotros/
     (TableroRotativo.tsx).
   - Pasa solo cada 7 s, únicamente con la tarjeta en pantalla. Se pausa
     mientras el cursor está encima o hay foco dentro, y se detiene del todo
     en cuanto se cambia a mano: con los puntos o deslizando el dedo.
   - Con prefers-reduced-motion no pasa solo ni hay fundido; los puntos y el
     deslizamiento siguen funcionando.
   - Lectores de pantalla: la tarjeta es una región «carrusel» y cada
     testimonio un grupo con «N de M» como nombre. Los ocultos llevan `inert`.
     Mientras pasa solo, la región no anuncia nada (aria-live="off"); parada,
     anuncia el testimonio nuevo al cambiar.

   La clase de la raíz no depende del estado, para que React no pise la clase
   `visible` que le pone AnimacionesEntrada. */

const INTERVALO = 7000;
/* Distancia horizontal mínima, en px, para que un deslizamiento cuente. */
const DESLIZAMIENTO = 40;

export default function TestimoniosRotativos({
  className,
  diapositivas,
}: {
  className: string;
  diapositivas: ReactNode[];
}) {
  const total = diapositivas.length;
  const [activa, setActiva] = useState(0);
  const [encima, setEncima] = useState(false);
  const [foco, setFoco] = useState(false);
  const [detenida, setDetenida] = useState(false);
  const [reducida, setReducida] = useState(false);
  const [enPantalla, setEnPantalla] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const inicio = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizar = () => setReducida(consulta.matches);
    actualizar();
    consulta.addEventListener("change", actualizar);
    return () => consulta.removeEventListener("change", actualizar);
  }, []);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) =>
      setEnPantalla(entrada.isIntersecting),
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const pasaSolo = enPantalla && !reducida && !detenida && !encima && !foco;

  useEffect(() => {
    if (!pasaSolo) return;
    const t = window.setTimeout(() => setActiva((a) => (a + 1) % total), INTERVALO);
    return () => window.clearTimeout(t);
  }, [activa, pasaSolo, total]);

  function elegir(i: number) {
    setDetenida(true);
    setActiva(((i % total) + total) % total);
  }

  return (
    <div
      ref={raiz}
      className={className}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Testimonios"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setFoco(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFoco(false);
      }}
    >
      <div
        className={styles.diapositivas}
        aria-live={pasaSolo ? "off" : "polite"}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          inicio.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const desde = inicio.current;
          inicio.current = null;
          if (!desde) return;
          const dx = e.clientX - desde.x;
          const dy = e.clientY - desde.y;
          if (Math.abs(dx) < DESLIZAMIENTO || Math.abs(dx) < Math.abs(dy)) return;
          elegir(dx < 0 ? activa + 1 : activa - 1);
        }}
        onPointerCancel={() => {
          inicio.current = null;
        }}
      >
        {diapositivas.map((diapositiva, i) => (
          <figure
            key={i}
            className={`${styles.diapositiva}${i === activa ? ` ${styles.diapositivaActiva}` : ""}`}
            role="group"
            aria-roledescription="testimonio"
            aria-label={`${i + 1} de ${total}`}
            aria-hidden={i === activa ? undefined : true}
            inert={i !== activa}
          >
            {diapositiva}
          </figure>
        ))}
      </div>

      <div className={styles.indicadores} role="group" aria-label="Elegir testimonio">
        {diapositivas.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`${styles.indicador}${i === activa ? ` ${styles.indicadorActivo}` : ""}`}
            aria-label={`Mostrar el testimonio ${i + 1} de ${total}`}
            aria-pressed={i === activa}
            onClick={() => elegir(i)}
          />
        ))}
      </div>
    </div>
  );
}
