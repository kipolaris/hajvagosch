import { Link } from 'react-router-dom'
import type { Opening } from '../../types/opening'
import type { Application } from '../../types/application'
import {
    formatDate,
    formatTime,
    formatDateTime
} from '../../utils/dateTime'
import type { Appointment } from '../../types/appointment'
import AppointmentSummary from '../appointments/AppointmentSummary'

interface ClientOpeningCardProps {
    opening: Opening
    application?: Application
    appointment?: Appointment
    profileComplete: boolean
    onApply: () => void
    onEdit: () => void
    onCancel: () => void
    busy: boolean
}

function ClientOpeningCard({
                               opening,
                               application,
                               appointment,
                               profileComplete,
                               onApply,
                               onEdit,
                               onCancel,
                               busy
                           }: ClientOpeningCardProps) {
    const now = new Date()

    const openingStart = new Date(
        `${opening.date}T${opening.startTime}`
    )

    const canApply =
        opening.status === 'PUBLISHED' &&
        now < new Date(opening.applicationDeadline) &&
        now < openingStart

    const hasApplication =
        application?.status === 'ACTIVE'

    const canCancel =
        hasApplication && now < openingStart

    return (
        <article className="opening-card">
            <div className="opening-card-heading">
                <div>
                    <h2>{opening.name}</h2>
                    <p>{formatDate(opening.date)}</p>
                </div>

                {hasApplication ? (
                    <span className="status-active">
                        Jelentkeztél
                    </span>
                ) : canApply ? (
                    <span className="status-active">
                        Jelentkezés nyitva
                    </span>
                ) : (
                    <span className="status-inactive">
                        Jelentkezés lezárult
                    </span>
                )}
            </div>

            <p className="opening-time">
                {formatTime(opening.startTime)}
                {' – '}
                {formatTime(opening.endTime)}
            </p>

            <p>
                <strong>Jelentkezési határidő:</strong>
                <br />
                {formatDateTime(opening.applicationDeadline)}
            </p>

            {hasApplication && application && (
                <div className="application-summary">
                    <h3>Jelentkezésed</h3>

                    <p>
                        <strong>Szolgáltatások:</strong>
                        {' '}
                        {application.services
                            .map(service => service.name)
                            .join(', ')}
                    </p>

                    <p>
                        <strong>Ráérésed:</strong>
                        {' '}
                        {formatTime(application.availableFrom)}
                        {' – '}
                        {formatTime(application.availableUntil)}
                    </p>

                    <p>
                        <strong>Becsült időtartam:</strong>
                        {' '}
                        {application.estimatedDurationMinutes} perc
                    </p>

                    <p>
                        {opening.schedulePublished
                            ? 'A beosztás publikálva van.'
                            : 'A beosztás még nincs publikálva.'}
                    </p>
                </div>
            )}

            {hasApplication && (
                <AppointmentSummary
                    schedulePublished={opening.schedulePublished}
                    appointment={appointment}
                />
            )}

            <div className="opening-actions">
                {!hasApplication && canApply && (
                    profileComplete ? (
                        <button
                            className="primary-button"
                            onClick={onApply}
                            disabled={busy}
                        >
                            Jelentkezés
                        </button>
                    ) : (
                        <Link to="/profile">
                            Profil kitöltése a jelentkezéshez
                        </Link>
                    )
                )}

                {hasApplication && canApply && (
                    <button
                        onClick={onEdit}
                        disabled={busy}
                    >
                        Jelentkezés módosítása
                    </button>
                )}

                {canCancel && (
                    <button
                        className="danger-button"
                        onClick={onCancel}
                        disabled={busy}
                    >
                        Jelentkezés visszavonása
                    </button>
                )}
            </div>
        </article>
    )
}

export default ClientOpeningCard