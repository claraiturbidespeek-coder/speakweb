"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import useModoLanding from "@/app/components/nav/useModoLanding";

/* Un enlace dentro del texto de una página de /idioma/ o de /equipo/ a una
   nota del blog de su tema, con el estilo de enlace en texto del sitio
   (.sp-enlace-texto). Las notas viven en la raíz: /<nota>/.

   En modo landing (una página de /idioma/ abierta con #landing) no hay
   salidas de la página: el texto se queda y el enlace no se pinta, igual que
   los enlaces de idioma de la segunda pregunta de /idioma/. Fuera de /idioma/
   el modo nunca se activa.

   Es de cliente por el modo landing; los datos de /equipo/, que son de
   servidor, lo montan igual. */
export default function EnlaceNota({ nota, children }: { nota: string; children: ReactNode }) {
  const landing = useModoLanding();
  if (landing) return <>{children}</>;
  return (
    <Link className="sp-enlace-texto" href={`/${nota}/`}>
      {children}
    </Link>
  );
}
