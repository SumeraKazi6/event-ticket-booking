/** An expected failure that maps to an HTTP status code. */
export class AppError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
