import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    // URL utilizada exclusivamente por la CLI
    url: env('DATABASE_URL'),
  },
});
