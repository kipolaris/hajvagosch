interface CsrfToken {
    token: string
    headerName: string
    parameterName: string
}

export class ApiError extends Error {
    readonly status: number

    constructor(status: number, message: string) {
        super(message)
        this.name = 'ApiError'
        this.status = status
    }
}

async function getCsrfToken(): Promise<CsrfToken> {
    const response = await fetch('/api/auth/csrf', {
        credentials: 'include'
    })

    if (!response.ok) {
        throw new ApiError(
            response.status,
            'Nem sikerült lekérni a CSRF-tokent.'
        )
    }

    return response.json()
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    const method = (options.method ?? 'GET').toUpperCase()
    const headers = new Headers(options.headers)

    headers.set('Accept', 'application/json')

    if (options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json')
    }

    if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
        const csrf = await getCsrfToken()
        headers.set(csrf.headerName, csrf.token)
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers,
        credentials: 'include'
    })

    if (!response.ok) {
        throw new ApiError(
            response.status,
            `Sikertelen API-kérés (${response.status}).`
        )
    }

    if (response.status === 204) {
        return undefined as T
    }

    const body = await response.text()

    return body ? JSON.parse(body) as T : undefined as T
}