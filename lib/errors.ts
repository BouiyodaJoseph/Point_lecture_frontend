export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export const handleApiError = (error: any): ApiError => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response
    const message = data?.message || data?.error || "Une erreur est survenue"
    return new ApiError(message, status, data?.code)
  } else if (error.request) {
    // Network error
    return new ApiError("Erreur de connexion au serveur", 0, "NETWORK_ERROR")
  } else {
    // Other error
    return new ApiError(error.message || "Une erreur inattendue est survenue", 500)
  }
}
