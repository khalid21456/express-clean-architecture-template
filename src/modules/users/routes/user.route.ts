import { Router } from "express";
import { container } from "../../../di/container";
import { validate } from "../../../middlewares/validation.middleware";
import { createUserSchema } from "../schema/user.schema";

const {userController} = container


const router = Router()

router.post(
  '/register',validate(createUserSchema), userController.register
);

export default router