import type {
    Opening,
    OpeningStatus
} from '../../types/opening'
import {
    formatDate,
    formatTime,
    formatDateTime
} from '../../utils/dateTime'
import { Link } from 'react-router-dom'

interface OpeningCardProps {
    opening: Opening
    onEdit: (opening: Opening) => void
    onPublish: (opening: Opening) => void
    onCancel: (opening: Opening) => void
    busy: boolean
}

const statusLabels: Record<OpeningStatus, string> = {
    DRAFT: 'Piszkozat',
    PUBLISHED: 'Publikált',
    CANCELLED: 'Lemondott'
}

function OpeningCard({
                         opening,
                         onEdit,
                         onPublish,
                         onCancel,
                         busy
                     }: OpeningCardProps) {
    const isDraft = opening.status === 'DRAFT'
    const isCancelled = opening.status === 'CANCELLED'

    const deadlinePassed =
        new Date(opening.applicationDeadline) <= new Date()

    return (
        <article className="opening-card">
            <div className="opening-card-heading">
                <div>
                    <h2>{opening.name}</h2>
                    <p>{formatDate(opening.date)}</p>
                </div>

                <span
                    className={
                        `opening-status status-${opening.status.toLowerCase()}`
                    }
                >
                    {statusLabels[opening.status]}
                </span>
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

            {opening.status === 'PUBLISHED' && (
                <>
                    <p>
                        Jelentkezés:{' '}
                        {deadlinePassed
                            ? 'Lezárult'
                            : 'Nyitva'}
                    </p>

                    <p>
                        Beosztás:{' '}
                        {opening.schedulePublished
                            ? 'Publikálva'
                            : 'Nincs publikálva'}
                    </p>
                </>
            )}

            <div className="opening-actions">
                {isDraft && (
                    <>
                        <button
                            onClick={() => onEdit(opening)}
                            disabled={busy}
                        >
                            Szerkesztés
                        </button>

                        <button
                            className="primary-button"
                            onClick={() => onPublish(opening)}
                            disabled={busy || deadlinePassed}
                        >
                            Publikálás
                        </button>
                    </>
                )}

                {!isCancelled && (
                    <button
                        className="danger-button"
                        onClick={() => onCancel(opening)}
                        disabled={busy}
                    >
                        Lemondás
                    </button>
                )}

                {opening.status === 'PUBLISHED' && (
                    <Link
                        to={`/admin/openings/${opening.id}/schedule`}
                        className="button-link"
                    >
                        Beosztás kezelése
                    </Link>
                )}
            </div>
        </article>
    )
}

export default OpeningCard