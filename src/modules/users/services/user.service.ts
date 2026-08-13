import { User } from "@prisma/client";
import { UserRepository } from "../repositories/user.repository";
import { ConflictError, EmailNotExist } from "../../../common/errors/errors";
import bcrypt from 'bcryptjs';
import { CreateUserDto, UpdateUserDto } from "../schema/user.schema";
import { UserQueue } from "../queues/user.queue";

export class UserService {

    constructor (
        private readonly userRepo: UserRepository,
        private readonly userQueue: UserQueue,
    ) {}

    async register(dto:CreateUserDto): Promise<User> {
        const existing = await this.userRepo.findByEmail(dto.email)
        if (existing)
            throw new ConflictError('Email already used');
        const hashed = await bcrypt.hash(dto.password, 10);
        const user = await this.userRepo.create({ ...dto, password: hashed });
        await this.userQueue.add('user.registered', { userId: user.id, email: user.email });
        return user
    }

    async updateUser(dto:UpdateUserDto): Promise<User> {
        const existing = await this.userRepo.findByEmail(dto.email)
        if (!existing)
            throw new EmailNotExist();
        const user = await this.userRepo.update(dto)
        await this.userQueue.add('user.updated', {userId:user.id,email:user.email, name:user.name})
        return user
    }

}