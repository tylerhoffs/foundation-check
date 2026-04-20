import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type Db = ReturnType<typeof makeDb>;

function makeDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return drizzle(neon(url), { schema });
}

let cached: Db | null = null;

export const db = new Proxy({} as Db, {
  get(_t, prop) {
    if (!cached) cached = makeDb();
    return Reflect.get(cached, prop);
  },
});

export { schema };
