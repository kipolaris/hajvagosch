import { Link } from 'react-router-dom'

function AdminPage() {
    return (
        <div>
            <h1 className="section-title">Adminisztráció</h1>

            <p>
                Itt kezelheted a Hajvágósch működését.
            </p>

            <div className="admin-grid">
                <Link
                    to="/admin/services"
                    className="admin-card"
                >
                    <h2>Szolgáltatások</h2>

                    <p>
                        Szolgáltatások létrehozása,
                        szerkesztése és deaktiválása.
                    </p>
                </Link>
                <Link
                    to="/admin/openings"
                    className="admin-card"
                >
                    <h2>Nyitások</h2>

                    <p>
                        Nyitások létrehozása, szerkesztése,
                        publikálása és lemondása.
                    </p>
                </Link>
            </div>
        </div>
    )
}

export default AdminPage