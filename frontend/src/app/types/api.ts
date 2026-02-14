export interface ApiError {
  message: string;
}

export interface ApiResponse<T, M = Record<string, unknown>> {
  data: T;
  meta?: M;
  error?: ApiError;
}