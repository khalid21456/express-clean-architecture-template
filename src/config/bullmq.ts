import { ConnectionOptions } from 'bullmq';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

// QueueOptions/WorkerOptions type `connection` as Redis-only ConnectionOptions,
// but createPostgresBackend also accepts a node-postgres pool config. `migrate: true`
// only takes effect on this config-object form, not a bare connection string, and
// is needed so the backend's schema/tables get created on first run.
const connection = {
  connectionString: process.env.DATABASE_URL,
  migrate: true,
} as unknown as ConnectionOptions;



export default connection