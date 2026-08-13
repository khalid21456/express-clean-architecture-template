import { User } from "@prisma/client";
import { UserRepository } from "../repositories/user.repository";
import { ConflictError } from "../../../common/errors/errors";
import bcrypt from 'bcryptjs';
import { CreateUserDto } from "../schema/user.schema";

export class UserService {

    constructor (private readonly userRepo: UserRepository) {}

    async register(dto:CreateUserDto): Promise<User> {
        const existing = await this.userRepo.findByEmail(dto.email)
        if (existing)
            throw new ConflictError('Email already used');
        const hashed = await bcrypt.hash(dto.password, 10);
        const user = await this.userRepo.create({ ...dto, password: hashed });
        return user
    }

}