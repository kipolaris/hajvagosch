import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import HomePage from './pages/HomePage'
import AdminPage from './pages/admin/AdminPage'
import LoginPage from './pages/LoginPage'
import AuthProvider from './context/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route element={<MainLayout />}>
                        <Route index element={<HomePage />} />

                        <Route
                            path="login"
                            element={<LoginPage />}
                        />

                        <Route
                            element={
                                <ProtectedRoute requiredRole="ADMIN" />
                            }
                        >
                            <Route
                                path="admin"
                                element={<AdminPage />}
                            />
                        </Route>

                        <Route
                            path="*"
                            element={<h1>Az oldal nem található.</h1>}
                        />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App