export class AppError extends Error {
  constructor(public message: string, public statusCode: number) {
    super(message);
  }
}
export class ConflictError extends AppError {
  constructor(msg: string) { super(msg, 409); }
}

export class EmailNotExist extends AppError {
  constructor () {super("Email does not exists !",404)}
}

export class ValidationError extends AppError {
  constructor(public details: unknown) { super('Validation failed', 400); }
}