import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function LoginPage() {
    const { user, loading, error, login } = useAuth()

    if (loading) {
        return <p>Betöltés...</p>
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return (
        <div className="login-page">
            <h1>Bejelentkezés</h1>

            <p>
                Jelentkezz be a Google-fiókoddal
                a Hajvágósch szolgáltatásainak használatához!
            </p>

            {error && <p>{error}</p>}

            <button onClick={login}>
                Bejelentkezés Google-fiókkal
            </button>
        </div>
    )
}

export default LoginPage