import { Queue, Worker, createPostgresBackend } from 'bullmq';
import connection  from '../../../config/bullmq';

export const USER_QUEUE_NAME = 'user-events';

export interface UserRegisteredJobData {
  userId: string;
  email: string;
}
export interface UserUpdatedJobData {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
}

export const userQueue = new Queue(
  USER_QUEUE_NAME,
  { connection },
  createPostgresBackend,
);

export type UserQueue = typeof userQueue;

export const createUserWorker = () =>
  new Worker(
    USER_QUEUE_NAME,
    async job => {
      switch (job.name) {
        case 'user.registered': {
          const { userId, email } = job.data as UserRegisteredJobData;
          console.log(`[user-events] user.registered — id=${userId} email=${email}`);
          break;
        }
        case 'user.updated': {
          const {email, userId} = job.data as UserUpdatedJobData;
          console.log(`[user-events] user.updated — id=${userId} email=${email}`);
          break;
        }  
      }
    },
    { connection },
    createPostgresBackend,
  );
