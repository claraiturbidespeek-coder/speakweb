import { NextResponse, type NextRequest } from "next/server";

/* Marca de visita interna, para excluir de Analytics al equipo de S-Peak y de
   SCNDAL.

   - `?interno=1` en cualquier página deja la cookie `sp_interno=1`; `?interno=0`
     la borra. Después se redirige a la misma URL sin el parámetro, con el resto
     de la query intacta (utm, gclid).
   - Mientras la cookie exista, cada visita la renueva por un año más.

   La pone el servidor con Set-Cookie, no JavaScript: Safari limita a 7 días
   las cookies escritas con document.cookie, no las que llegan del servidor.
   No es HttpOnly a propósito: la lee el inicializador del dataLayer
   (GoogleTagManager.tsx) para mandar `traffic_type: "internal"` antes de que
   cargue el contenedor. No guarda nada sensible.

   El proxy solo corre cuando hace falta (ver `config`): en las peticiones que
   traen el parámetro o la cookie. Para cualquier otra visita no existe. */

const COOKIE = "sp_interno";
const PARAMETRO = "interno";
const UN_ANIO = 60 * 60 * 24 * 365;

const ATRIBUTOS = { path: "/", sameSite: "lax", secure: true } as const;

export function proxy(request: NextRequest) {
  const valor = request.nextUrl.searchParams.get(PARAMETRO);

  if (valor !== null) {
    const destino = request.nextUrl.clone();
    destino.searchParams.delete(PARAMETRO);
    const respuesta = NextResponse.redirect(destino);
    if (valor === "1") {
      respuesta.cookies.set({ name: COOKIE, value: "1", maxAge: UN_ANIO, ...ATRIBUTOS });
    } else if (valor === "0") {
      respuesta.cookies.set({ name: COOKIE, value: "", maxAge: 0, ...ATRIBUTOS });
    }
    return respuesta;
  }

  // Sin parámetro, solo llega aquí con la cookie puesta: se renueva.
  const respuesta = NextResponse.next();
  if (request.cookies.get(COOKIE)?.value === "1") {
    respuesta.cookies.set({ name: COOKIE, value: "1", maxAge: UN_ANIO, ...ATRIBUTOS });
  }
  return respuesta;
}

/* Páginas, no recursos: fuera la API, los archivos de Next y cualquier ruta
   con extensión (imágenes, video, robots.txt, sitemap.xml, llms.txt). Y solo
   si la petición trae el parámetro o la cookie. */
export const config = {
  matcher: [
    {
      source: "/((?!api/|_next/|.*\\.[^/]+$).*)",
      has: [{ type: "query", key: "interno" }],
    },
    {
      source: "/((?!api/|_next/|.*\\.[^/]+$).*)",
      has: [{ type: "cookie", key: "sp_interno" }],
    },
  ],
};
