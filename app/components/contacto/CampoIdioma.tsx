"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import useModoLanding from "@/app/components/nav/useModoLanding";
import { idiomaDeRuta, NO_ESPECIFICADO, OPCIONES_IDIOMA } from "@/lib/atribucion";

/* El idioma que le interesa al visitante, en los dos formularios del sitio
   (el modal de contacto y el del flotante de WhatsApp). Viaja como `idioma`.

   - Fuera de /idioma/: selector obligatorio, sin nada preseleccionado.
   - En una página de /idioma/: el mismo selector, con el idioma de la página
     ya elegido; el visitante lo puede cambiar.
   - En modo landing: no se muestra. Va oculto con el idioma de la página,
     porque la landing de campaña no debe pedir un dato que ya sabe.

   `key` con la ruta: el formulario vive en el layout y no se vuelve a montar
   al navegar, así que sin ella el select conservaría la elección de la página
   anterior en vez de tomar el idioma de la nueva.

   `siempreSelector` pide el selector también en modo landing, con el idioma de
   la página preseleccionado. Lo usa el modal de contacto, que en landing
   muestra el idioma con un "cambiar" y necesita un selector que desplegar. Sin
   la prop, el comportamiento es el de arriba.

   `children` va dentro del grupo, tras el select: el modal de contacto pone ahí
   su mensaje de error, para que etiqueta, campo y error sean un solo grupo. */
export default function CampoIdioma({
  id,
  siempreSelector = false,
  children,
}: {
  id: string;
  siempreSelector?: boolean;
  children?: ReactNode;
}) {
  const ruta = usePathname();
  const landing = useModoLanding();
  const idiomaPagina = idiomaDeRuta(ruta);
  const dePagina = idiomaPagina !== NO_ESPECIFICADO;

  if (landing && dePagina && !siempreSelector) {
    return <input type="hidden" name="idioma" value={idiomaPagina} />;
  }

  return (
    <div className="sp-form-group">
      <label htmlFor={id}>¿Qué idioma le interesa? *</label>
      <select
        key={ruta}
        id={id}
        name="idioma"
        required
        toolparamdescription={`Idioma que le interesa. Opciones: ${OPCIONES_IDIOMA.join(", ")}.`}
        defaultValue={dePagina ? idiomaPagina : ""}
      >
        <option value="" disabled>
          Seleccione un idioma
        </option>
        {OPCIONES_IDIOMA.map((opcion) => (
          <option key={opcion} value={opcion}>
            {opcion}
          </option>
        ))}
      </select>
      {children}
    </div>
  );
}
