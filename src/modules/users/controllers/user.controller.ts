import { NextFunction } from "express";
import { UserService } from "../services/user.service";
import { Response, Request } from "express";


export class UserController {

    constructor (private readonly userService: UserService) {}

    register = async(req:Request, res:Response, next:NextFunction) => {
        try {
            const result = await this.userService.register(req.body)
            res.status(201).json(result);
        }catch(err) {
            next(err)
        }
    }
    update = async(req:Request, res:Response, next:NextFunction) => {
        try {
            const result = await this.userService.updateUser(req.body)
            res.status(201).json(result)
        }catch(err) {
            next(err)
        }
    }
}