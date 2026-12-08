"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { PointerEvent as EventoPuntero, ReactNode } from "react";
import styles from "./nav.module.css";

/* Un desplegable del menú general.

   Sigue siendo <details>/<summary> y no un <button> con estado, porque así
   funciona sin JavaScript, el teclado va nativo, el estado plegado/desplegado
   se expone solo a los lectores de pantalla y no hay aria-expanded que
   mantener a mano.

   Lo único que el elemento no trae son tres cierres, y son los de aquí abajo.
   El cuarto —que abrir uno cierre el otro— lo da el atributo `name`
   compartido, sin una línea de código.

   Lo usan Servicios y Recursos: su panel llega como `children`, y
   `abrirAlPasar` lo abre también al pasar el cursor y lo cierra al salir.

   Detrás del panel abierto, un velo navy sobre la página (.velo, hermano del
   <details>: el CSS lo muestra con `.details[open] + .velo`). Va fuera del
   <details> a propósito: así salir del panel hacia el velo cuenta como salir
   del menú y lo cierra como antes, y un clic en el velo es un clic fuera, que
   ya cierra el menú (cierre 2). Entre el header y el panel no hay velo: el
   cursor pasa por el puente del panel. */

// Margen al salir con el cursor, para que un movimiento en diagonal hacia el
// panel no lo cierre por el camino.
const ESPERA_CIERRE_MS = 150;

export default function Desplegable({
  etiqueta,
  abrirAlPasar = false,
  children,
}: {
  etiqueta: string;
  abrirAlPasar?: boolean;
  children: ReactNode;
}) {
  const detalles = useRef<HTMLDetailsElement>(null);
  const ruta = usePathname();
  // Si lo abrió el cursor, el primer clic en el summary lo deja abierto en vez
  // de cerrarlo: quien pasa por encima y luego hace clic quiere abrirlo.
  const abiertoPorCursor = useRef(false);
  const temporizador = useRef<number | undefined>(undefined);

  // 1. Cerrar al navegar. El header sobrevive a la navegación, así que sin
  //    esto el panel se queda abierto sobre la página nueva.
  useEffect(() => {
    if (detalles.current) detalles.current.open = false;
  }, [ruta]);

  // 2. Cerrar al hacer clic fuera. 3. Cerrar con Escape, devolviendo el foco
  //    al summary, que es de donde salió.
  useEffect(() => {
    const alPulsarFuera = (e: PointerEvent) => {
      const d = detalles.current;
      if (d?.open && e.target instanceof Node && !d.contains(e.target)) {
        d.open = false;
      }
    };
    const alPulsarEscape = (e: KeyboardEvent) => {
      const d = detalles.current;
      if (e.key === "Escape" && d?.open) {
        d.open = false;
        d.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", alPulsarFuera);
    document.addEventListener("keydown", alPulsarEscape);
    return () => {
      document.removeEventListener("pointerdown", alPulsarFuera);
      document.removeEventListener("keydown", alPulsarEscape);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  // Solo el ratón: en táctil no hay "pasar por encima" y el toque ya abre.
  const alEntrar = (e: EventoPuntero) => {
    if (!abrirAlPasar || e.pointerType !== "mouse") return;
    window.clearTimeout(temporizador.current);
    const d = detalles.current;
    if (d && !d.open) {
      d.open = true;
      abiertoPorCursor.current = true;
    }
  };

  const alSalir = (e: EventoPuntero) => {
    if (!abrirAlPasar || e.pointerType !== "mouse") return;
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => {
      if (detalles.current) detalles.current.open = false;
    }, ESPERA_CIERRE_MS);
  };

  return (
    <>
      <details
        ref={detalles}
        className={styles.details}
        name="menu-general"
        onPointerEnter={alEntrar}
        onPointerLeave={alSalir}
        onToggle={(e) => {
          if (!e.currentTarget.open) abiertoPorCursor.current = false;
        }}
      >
        <summary
          className={styles.summary}
          onClick={(e) => {
            if (abiertoPorCursor.current && detalles.current?.open) {
              e.preventDefault();
              abiertoPorCursor.current = false;
            }
          }}
        >
          <span className={styles.subrayado}>{etiqueta}</span>
        </summary>
        {/* Cerrar al pulsar un enlace del panel: los temas de Recursos llevan a
          /blog/ con otra query y, desde el propio blog, la ruta no cambia. */}
        <div
          className={styles.mega}
          onClick={(e) => {
            const d = detalles.current;
            if (d && e.target instanceof Element && e.target.closest("a")) {
              d.open = false;
            }
          }}
        >
          <div className={styles.megaRecorte}>{children}</div>
        </div>
      </details>
      <div className={styles.velo} aria-hidden="true" />
    </>
  );
}
