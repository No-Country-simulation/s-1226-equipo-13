import { z } from "zod";

const slugValido = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const numeroPrecio = z
  .string()
  .regex(/^\d+(?:\.\d{1,2})?$/, "Debe ser un precio no negativo con hasta dos decimales.")
  .transform(Number);

export const filtrosCatalogoSchema = z
  .object({
    pagina: z.preprocess(
      (valor) => (valor === undefined ? "1" : valor),
      z
        .string()
        .regex(/^[1-9]\d*$/, "La página debe ser un entero positivo.")
        .transform(Number)
        .pipe(z.number().int().max(10000, "La página máxima permitida es 10000.")),
    ),
    q: z.string().trim().min(1).max(100).optional(),
    categoria: z.string().regex(slugValido, "La categoría debe ser un slug válido.").optional(),
    marca: z.string().regex(slugValido, "La marca debe ser un slug válido.").optional(),
    precioMinimo: numeroPrecio.optional(),
    precioMaximo: numeroPrecio.optional(),
    orden: z.enum(["recientes", "precio_asc", "precio_desc", "nombre_asc"]).default("recientes"),
  })
  .refine(
    (filtros) =>
      filtros.precioMinimo === undefined ||
      filtros.precioMaximo === undefined ||
      filtros.precioMinimo <= filtros.precioMaximo,
    {
      message: "El precio mínimo no puede superar el precio máximo.",
      path: ["precioMinimo"],
    },
  );

export const slugProductoSchema = z.string().trim().regex(slugValido, "Slug inválido.");

export type FiltrosCatalogo = z.infer<typeof filtrosCatalogoSchema>;
