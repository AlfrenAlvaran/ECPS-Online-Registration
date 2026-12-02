export class HttpException extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}
export class BadRequestException extends HttpException {
  constructor(message = "Bad request", details?: unknown) { super(400, message, details); }
}
export class UnauthorizedException extends HttpException {
  constructor(message = "Unauthorized") { super(401, message); }
}
export class ForbiddenException extends HttpException {
  constructor(message = "Forbidden") { super(403, message); }
}
export class NotFoundException extends HttpException {
  constructor(message = "Not found") { super(404, message); }
}
export class ConflictException extends HttpException {
  constructor(message = "Conflict") { super(409, message); }
}