class AppError(Exception):
    status, code = 400, "BAD_REQUEST"

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class NotFound(AppError):
    status, code = 404, "NOT_FOUND"


class Denied(AppError):
    status, code = 403, "FORBIDDEN"


class Unauthenticated(AppError):
    status, code = 401, "UNAUTHENTICATED"


class Conflict(AppError):
    status, code = 409, "CONFLICT"


class TooMany(AppError):
    status, code = 429, "TOO_MANY_ATTEMPTS"


class RunnerUnavailable(AppError):
    status, code = 503, "RUNNER_UNAVAILABLE"
