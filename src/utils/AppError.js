export class AppError extends Error {
  constructor(message, status = 500, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
