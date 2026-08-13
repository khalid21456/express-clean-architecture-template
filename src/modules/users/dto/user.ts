type role = "ADMIN" | "USER"

export interface CreateUserDTO {
    email: string,
    password: string,
    name: string,
    role: role,
}