import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { hasRole } from '../utils/roles'

function MainLayout() {
    const { user, loading, logout } = useAuth()
    const navigate = useNavigate()

    async function handleLogout() {
        try {
            await logout()
            navigate('/')
        } catch {
            alert('Nem sikerült kijelentkezni.')
        }
    }

    return (
        <>
            <header className="header">
                <NavLink to="/" className="logo">
                    Hajvágósch
                </NavLink>

                <nav>
                    <NavLink to="/" end>
                        Főoldal
                    </NavLink>

                    {user && hasRole(user.role, 'ADMIN') && (
                        <NavLink to="/admin">
                            Adminisztráció
                        </NavLink>
                    )}
                </nav>

                <div className="auth-section">
                    {loading ? (
                        <span>Betöltés...</span>
                    ) : user ? (
                        <>
                            <NavLink to="/profile" className="profile-link">
                                {user.nickname ?? user.name ?? user.email ?? 'Profilom'}
                            </NavLink>

                            <button onClick={handleLogout}>
                                Kijelentkezés
                            </button>
                        </>
                    ) : (
                        <NavLink to="/login">
                            Bejelentkezés
                        </NavLink>
                    )}
                </div>
            </header>

            <main className="main-content">
                {user && !user.profileComplete && (
                    <div className="warning-message profile-warning">
            <span>
                Még nem töltötted ki a profilodat.
            </span>

                        <NavLink to="/profile">
                            Profil kitöltése →
                        </NavLink>
                    </div>
                )}

                <Outlet />
            </main>
        </>
    )
}

export default MainLayout