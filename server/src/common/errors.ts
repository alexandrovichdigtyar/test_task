import { HttpStatus } from "./http-status";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad request") {
    super(message, HttpStatus.BAD_REQUEST);
  }
}

export class AIServiceError extends AppError {
  constructor(message = "AI service error") {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
