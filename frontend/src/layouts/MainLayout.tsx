import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

function MainLayout() {
    const { user, logout } = useAuth()

    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const location = useLocation()

    useEffect(() => {
        setMenuOpen(false)
    }, [location.pathname])

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setMenuOpen(false)
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener(
                'mousedown',
                handleOutsideClick
            )

            document.removeEventListener(
                'keydown',
                handleKeyDown
            )
        }
    }, [])

    return (
        <div className="app-layout">
            <header className="site-header">

                <div className="header-menu" ref={menuRef}>
                    <button
                        type="button"
                        className="menu-toggle"
                        onClick={() => setMenuOpen(open => !open)}
                        aria-expanded={menuOpen}
                        aria-controls="header-navigation"
                    >
                        <span className="hamburger-icon" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                        </span>

                        <span>Menü</span>
                    </button>

                    {menuOpen && (
                        <nav
                            id="header-navigation"
                            className="dropdown-menu"
                            aria-label="Fő navigáció"
                        >
                            <NavLink
                                to="/"
                                end
                                onClick={() => setMenuOpen(false)}
                            >
                                Főoldal
                            </NavLink>

                            {user && (
                                <NavLink
                                    to="/profile"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Profilom
                                </NavLink>
                            )}

                            {user?.role === 'ADMIN' && (
                                <NavLink
                                    to="/admin"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Admin felület
                                </NavLink>
                            )}

                            {!user && (
                                <NavLink
                                    to="/login"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    Bejelentkezés
                                </NavLink>
                            )}
                        </nav>
                    )}
                </div>

                <Link to="/" className="site-title">
                    Hajvágósch
                </Link>

                <div className="header-auth">
                    {user ? (
                        <button
                            type="button"
                            className="logout-button"
                            onClick={() => void logout()}
                        >
                            Kijelentkezés
                        </button>
                    ) : (
                        <Link to="/login" className="button-link">
                            Bejelentkezés
                        </Link>
                    )}
                </div>
            </header>

            <main className="main-content">
                {user && !user.profileComplete && (
                    <div className="warning-message profile-warning">
                        A profilod még nincs kitöltve.{' '}
                        <Link to="/profile">
                            Profil kitöltése
                        </Link>
                    </div>
                )}

                <Outlet />
            </main>
        </div>
    )
}

export default MainLayout