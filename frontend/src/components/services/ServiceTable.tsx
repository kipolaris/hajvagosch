import type { Service } from '../../types/service'

interface ServiceTableProps {
    services: Service[]
    onEdit: (service: Service) => void
    onToggleActive: (service: Service) => void
    busy: boolean
}

function ServiceTable({
                          services,
                          onEdit,
                          onToggleActive,
                          busy
                      }: ServiceTableProps) {
    if (services.length === 0) {
        return <p>Még nincsenek szolgáltatások.</p>
    }

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                <tr>
                    <th>Név</th>
                    <th>Időtartam</th>
                    <th>Állapot</th>
                    <th>Műveletek</th>
                </tr>
                </thead>

                <tbody>
                {services.map(service => (
                    <tr key={service.id}>
                        <td>{service.name}</td>

                        <td>
                            {service.defaultDurationMinutes} perc
                        </td>

                        <td>
                                <span
                                    className={
                                        service.active
                                            ? 'status-active'
                                            : 'status-inactive'
                                    }
                                >
                                    {service.active
                                        ? 'Aktív'
                                        : 'Inaktív'}
                                </span>
                        </td>

                        <td>
                            <div className="table-actions">
                                <button
                                    onClick={() => onEdit(service)}
                                    disabled={busy}
                                >
                                    Szerkesztés
                                </button>

                                <button
                                    onClick={() =>
                                        onToggleActive(service)
                                    }
                                    disabled={busy}
                                >
                                    {service.active
                                        ? 'Deaktiválás'
                                        : 'Aktiválás'}
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    )
}

export default ServiceTable