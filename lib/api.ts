const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost"

class ApiClient {
  private async request<T>(method: string, endpoint: string, data?: unknown): Promise<T> {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const url = `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`

    console.log(`[API] ${method} ${url}`)

    const config: RequestInit = {
      method,
      headers,
    }

    if (data) {
      config.body = JSON.stringify(data)
    }

    const response = await fetch(url, config)

    if (response.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token")
        window.location.href = "/login"
      }
      throw new Error("Unauthorized")
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || `Request failed with status ${response.status}`)
    }

    if (response.status === 204) {
      return {} as T
    }

    return response.json()
  }

  get<T>(endpoint: string): Promise<T> {
    return this.request<T>("GET", endpoint)
  }

  post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>("POST", endpoint, data)
  }

  put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>("PUT", endpoint, data)
  }

  patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>("PATCH", endpoint, data)
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.request<T>("DELETE", endpoint)
  }
}

export const api = new ApiClient()