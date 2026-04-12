import { db } from "@/db";
import { books } from "@/db/schema";
import { betterAuthPlugin } from "@/plugins/better-auth";
import { eq } from "drizzle-orm";
import Elysia from "elysia";
import { z } from "zod";

export const booksRoute = new Elysia({ prefix: "/books" })
  .use(betterAuthPlugin)
  .get(
    "/",
    async () => {
      try {
        return await db.select().from(books);
      } catch (error) {
        console.error("Error fetching books:", error);
        return [];
      }
    },
    {
      auth: true,
      detail: {
        summary: "Buscar todos os books",
        tags: ["Books"],
        description: "Busca de todos os books ",
      },
    },
  )
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db.select().from(books).where(eq(books.id, id));

      if (result.length === 0) {
        return { message: "Book not found" };
      }

      return result[0];
    },
    {
      auth: true,
      detail: {
        summary: "Buscar book por ID",
        tags: ["Books"],
      },
      params: z.object({
        id: z.string(),
      }),
      response: {
        200: z.object({
          id: z.string(),
          title: z.string(),
          author: z.string(),
          createdAt: z.date(),
          updatedAt: z.date(),
        }),
        404: z.object({
          message: z.string(),
        }),
      },
    },
  );
