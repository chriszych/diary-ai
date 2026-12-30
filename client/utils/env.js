//import path from "node:path";
//import { fileURLToPath } from "node:url";
import { z } from "zod";
import dotenv from "dotenv";

// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// dotenv.config({ path: path.resolve(__dirname, "../.env") });

dotenv.config({ path: "../.env" });

const envSchema = z.object({
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY cannot be empty"),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error("Invalid environment variables configuration:");
  console.error(JSON.stringify(z.treeifyError(parseResult.error), null, 2));
  process.exit(1);
}

export const env = parseResult.data;