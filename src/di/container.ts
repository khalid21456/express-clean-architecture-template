import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { UserRepository } from '../modules/users/repositories/user.repository';
import { UserService } from '../modules/users/services/user.service';
import { UserController } from '../modules/users/controllers/user.controller';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });
const userRepository = new UserRepository(db);
const userService = new UserService(userRepository);
const userController = new UserController(userService);

export const container = { userController, userService };