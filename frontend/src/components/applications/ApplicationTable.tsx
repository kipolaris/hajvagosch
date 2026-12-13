import type { Application } from '../../types/application'
import type { Appointment } from '../../types/appointment'
import { formatTime } from '../../utils/dateTime'

interface ApplicationTableProps {
    applications: Application[]
    appointments: Appointment[]
    onAssign: (application: Application) => void
    onDelete: (application: Application) => void
    busy: boolean
    editable: boolean
}

function ApplicationTable({
                              applications,
                              appointments,
                              onAssign,
                              onDelete,
                              busy,
                              editable
                          }: ApplicationTableProps) {
    if (applications.length === 0) {
        return <p>Nincsenek aktív jelentkezések.</p>
    }

    return (
        <div className="table-container">
            <table className="data-table">
                <thead>
                <tr>
                    <th>Kliens</th>
                    <th>Szolgáltatások</th>
                    <th>Ráérés</th>
                    <th>Időtartam</th>
                    <th>Kiosztott időpont</th>
                    <th>Műveletek</th>
                </tr>
                </thead>

                <tbody>
                {applications.map(application => {
                    const appointment = appointments.find(
                        item =>
                            item.applicationId ===
                            application.id
                    )

                    return (
                        <tr key={application.id}>
                            <td>
                                <strong>
                                    {application.name ??
                                        'Ismeretlen'}
                                </strong>

                                {application.nickname && (
                                    <div>
                                        ({application.nickname})
                                    </div>
                                )}

                                <div className="field-hint">
                                    {application.email}
                                </div>
                            </td>

                            <td>
                                {application.services
                                    .map(service => service.name)
                                    .join(', ')}
                            </td>

                            <td>
                                {formatTime(
                                    application.availableFrom
                                )}
                                {' – '}
                                {formatTime(
                                    application.availableUntil
                                )}
                            </td>

                            <td>
                                {appointment?.durationMinutes ??
                                    application.estimatedDurationMinutes}
                                {' perc'}
                            </td>

                            <td>
                                {appointment ? (
                                    <span className="status-active">
                                            {formatTime(
                                                appointment.startTime
                                            )}
                                        {' – '}
                                        {formatTime(
                                            appointment.endTime
                                        )}
                                        </span>
                                ) : (
                                    <span className="status-inactive">
                                            Nincs beosztva
                                        </span>
                                )}
                            </td>

                            <td>
                                {editable && (
                                    <div className="table-actions">
                                        <button
                                            onClick={() =>
                                                onAssign(application)
                                            }
                                            disabled={busy}
                                        >
                                            {appointment
                                                ? 'Módosítás'
                                                : 'Időpont kiosztása'}
                                        </button>

                                        {appointment && (
                                            <button
                                                className="danger-button"
                                                onClick={() =>
                                                    onDelete(application)
                                                }
                                                disabled={busy}
                                            >
                                                Törlés
                                            </button>
                                        )}
                                    </div>
                                )}
                            </td>
                        </tr>
                    )
                })}
                </tbody>
            </table>
        </div>
    )
}

export default ApplicationTable