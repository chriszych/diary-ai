import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
    JWT_SECRET: z.string(),
    DATABASE_URL: z.string(),
    PORT: z.coerce.number().default(3000),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
    console.error("Invalid environment variables configuration:");
    console.error(JSON.stringify(z.treeifyError(parseResult.error), null, 2));
    process.exit(1);
}

export const env = parseResult.data;
