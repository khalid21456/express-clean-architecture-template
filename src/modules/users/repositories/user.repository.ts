import {User, PrismaClient} from "@prisma/client"
import { CreateUserDto, UpdateUserDto } from "../schema/user.schema"

export interface IUserRepository {
    findById(id:string): Promise<User | null>
    findByEmail(email:string): Promise<User | null>
    create(data:CreateUserDto): Promise<User | null>
    update(data:UpdateUserDto): Promise<User>
}

export class UserRepository implements IUserRepository { 
    constructor (private readonly db:PrismaClient) {}

    async findById(id: string): Promise<User | null> {
        return this.db.user.findUnique({where : {id}})
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.db.user.findUnique({where:{email}})
    }

    async create(data: CreateUserDto): Promise<User> {
        return this.db.user.create({data})
    }

    async update(data: UpdateUserDto): Promise<User> {
        return this.db.user.update({where:{email:data.email}, data})
    }
}