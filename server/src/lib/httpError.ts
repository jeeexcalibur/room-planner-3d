export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export const notFound = (message = 'Not found') => new HttpError(404, message)
export const unauthorized = (message = 'Unauthorized') => new HttpError(401, message)
