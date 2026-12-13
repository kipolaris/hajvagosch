import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as openingApi from '../../api/openingApi'
import * as applicationApi from '../../api/applicationApi'
import * as appointmentApi from '../../api/appointmentApi'
import type { Opening } from '../../types/opening'
import type { Application } from '../../types/application'
import type {
    Appointment,
    AppointmentRequest
} from '../../types/appointment'
import ApplicationTable from
        '../../components/applications/ApplicationTable'
import AppointmentForm from
        '../../components/appointments/AppointmentForm'
import {
    formatDate,
    formatTime
} from '../../utils/dateTime'
import ScheduleTimeline from
        '../../components/appointments/ScheduleTimeline'

function SchedulePage() {
    const { openingId } = useParams()
    const id = Number(openingId)

    const [opening, setOpening] =
        useState<Opening | null>(null)

    const [applications, setApplications] =
        useState<Application[]>([])

    const [appointments, setAppointments] =
        useState<Appointment[]>([])

    const [editingApplication, setEditingApplication] =
        useState<Application | null>(null)

    const [loading, setLoading] = useState(true)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    const loadData = useCallback(async () => {
        setLoading(true)
        setError(null)

        if (!Number.isSafeInteger(id) || id <= 0) {
            setError('Érvénytelen nyitásazonosító.')
            setLoading(false)
            return
        }

        try {
            const [
                openingResult,
                applicationResult,
                appointmentResult
            ] = await Promise.all([
                openingApi.getAllOpenings(),
                applicationApi.getApplicationsForOpening(id),
                appointmentApi.getAppointmentsForOpening(id)
            ])

            setOpening(
                openingResult.find(item => item.id === id)
                ?? null
            )

            setApplications(applicationResult)
            setAppointments(appointmentResult)
        } catch {
            setError('Nem sikerült betölteni a beosztást.')
        } finally {
            setLoading(false)
        }
    }, [id])

    useEffect(() => {
        void loadData()
    }, [loadData])

    function findAppointment(applicationId: number) {
        return appointments.find(
            appointment =>
                appointment.applicationId === applicationId
        )
    }

    function openAppointmentForm(application: Application) {
        setError(null)
        setSuccess(null)
        setEditingApplication(application)
    }

    async function handleSave(request: AppointmentRequest) {
        if (!editingApplication) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated =
                await appointmentApi.assignAppointment(
                    editingApplication.id,
                    request
                )

            setAppointments(previous => [
                ...previous.filter(
                    appointment =>
                        appointment.applicationId !==
                        updated.applicationId
                ),
                updated
            ])

            setEditingApplication(null)
            setSuccess('Sikeresen mentetted az időpontot!')
        } finally {
            setBusy(false)
        }
    }

    async function handleDelete(application: Application) {
        if (!window.confirm(
            'Biztosan törlöd a kiosztott időpontot? ' +
            'A kliens jelentkezése ettől még megmarad.'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            await appointmentApi.deleteAppointment(
                application.id
            )

            setAppointments(previous =>
                previous.filter(
                    appointment =>
                        appointment.applicationId !==
                        application.id
                )
            )

            setSuccess('A kiosztott időpontot törölted.')
        } catch {
            setError('Nem sikerült törölni az időpontot.')
        } finally {
            setBusy(false)
        }
    }

    async function handleTogglePublication() {
        if (!opening) {
            return
        }

        const publishing = !opening.schedulePublished

        const confirmationMessage = publishing
            ? 'Biztosan publikálod a beosztást? ' +
            'A kliensek ezután megtekinthetik ' +
            'a kiosztott időpontjukat.'
            : 'Biztosan visszavonod a beosztás publikálását? ' +
            'A kliensek ezután nem láthatják ' +
            'a kiosztott időpontjukat.'

        if (!window.confirm(confirmationMessage)) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated = publishing
                ? await appointmentApi.publishSchedule(opening.id)
                : await appointmentApi.unpublishSchedule(opening.id)

            setOpening(updated)

            setSuccess(
                publishing
                    ? 'Sikeresen publikáltad a beosztást!'
                    : 'Visszavontad a beosztás publikálását.'
            )
        } catch {
            setError(
                publishing
                    ? 'Nem sikerült publikálni a beosztást.'
                    : 'Nem sikerült visszavonni a publikálást.'
            )
        } finally {
            setBusy(false)
        }
    }

    if (loading) {
        return <p>Beosztás betöltése...</p>
    }

    if (!opening) {
        return (
            <div>
                <Link to="/admin/openings">
                    ← Vissza a nyitásokhoz
                </Link>

                <p className="error-message">
                    {error ?? 'A nyitás nem található.'}
                </p>

                <button onClick={() => void loadData()}>
                    Újrapróbálkozás
                </button>
            </div>
        )
    }

    const activeApplications = applications
        .filter(application =>
            application.status === 'ACTIVE'
        )
        .sort((a, b) =>
            a.availableFrom.localeCompare(b.availableFrom) ||
            (a.name ?? '').localeCompare(b.name ?? '', 'hu')
        )

    const assignedCount = activeApplications.filter(
        application => !!findAppointment(application.id)
    ).length

    const unassignedCount =
        activeApplications.length - assignedCount

    const editable =
        opening.status === 'PUBLISHED' &&
        new Date() < new Date(
            `${opening.date}T${opening.startTime}`
        )

    const deadlinePassed =
        new Date() >= new Date(opening.applicationDeadline)

    const canPublish =
        editable &&
        deadlinePassed &&
        !opening.schedulePublished

    const canUnpublish =
        editable &&
        opening.schedulePublished

    return (
        <div>
            <Link to="/admin/openings" className="section-title">
                ← Vissza a nyitásokhoz
            </Link>

            <div className="page-heading">
                <div>
                    <h1 className="section-title">Beosztáskészítés</h1>
                    <h2 className="section-title">{opening.name}</h2>
                    <p>{formatDate(opening.date)}</p>

                    <p>
                        {formatTime(opening.startTime)}
                        {' – '}
                        {formatTime(opening.endTime)}
                    </p>
                </div>

                <span className={
                          opening.schedulePublished
                              ? 'status-active'
                              : 'status-inactive'
                      }>
                    {opening.schedulePublished
                        ? 'Beosztás publikálva'
                        : 'Beosztás nincs publikálva'}
                </span>
            </div>

            <div className="schedule-stats">
                <div className="stat-card">
                    <span>Jelentkezők</span>
                    <strong>{activeApplications.length}</strong>
                </div>

                <div className="stat-card">
                    <span>Beosztva</span>
                    <strong>{assignedCount}</strong>
                </div>

                <div className="stat-card">
                    <span>Beosztásra vár</span>
                    <strong>{unassignedCount}</strong>
                </div>
            </div>

            <section className="schedule-publication">
                <h2>Beosztás publikálása</h2>

                {opening.schedulePublished ? (
                    <p>
                        A beosztás jelenleg látható a kliensek számára.
                    </p>
                ) : (
                    <p>
                        A kiosztott időpontokat jelenleg csak
                        a vezetőség láthatja.
                    </p>
                )}

                {!deadlinePassed && !opening.schedulePublished && (
                    <p className="field-hint">
                        A beosztás a jelentkezési határidő
                        lejárta után publikálható.
                    </p>
                )}

                {canPublish && unassignedCount > 0 && (
                    <p className="warning-message">
                        Még {unassignedCount} jelentkezőnek nincs
                        kiosztott időpontja.
                        Ettől függetlenül publikálhatod a beosztást.
                    </p>
                )}

                <div className="publication-actions">
                    {canPublish && (
                        <button
                            className="primary-button"
                            onClick={() => void handleTogglePublication()}
                            disabled={busy || !!editingApplication}
                        >
                            Beosztás publikálása
                        </button>
                    )}

                    {canUnpublish && (
                        <button
                            className="danger-button"
                            onClick={() => void handleTogglePublication()}
                            disabled={busy || !!editingApplication}
                        >
                            Publikálás visszavonása
                        </button>
                    )}
                </div>
            </section>

            {!editable && (
                <p className="warning-message">
                    A beosztás már nem módosítható.
                </p>
            )}

            {editable && opening.schedulePublished && (
                <p className="warning-message">
                    A beosztás már publikálva van.
                    A módosítások azonnal láthatók lesznek
                    a kliensek számára.
                </p>
            )}

            {error && (
                <div className="error-message" role="alert">
                    <p>{error}</p>

                    <button
                        onClick={() => void loadData()}
                        disabled={busy || !!editingApplication}
                    >
                        Újrapróbálkozás
                    </button>
                </div>
            )}

            {success && (
                <p className="success-message" role="status">
                    {success}
                </p>
            )}

            {editingApplication && (
                <AppointmentForm
                    key={editingApplication.id}
                    application={editingApplication}
                    appointment={findAppointment(
                        editingApplication.id
                    )}
                    opening={opening}
                    onSubmit={handleSave}
                    onCancel={() =>
                        setEditingApplication(null)
                    }
                />
            )}

            <ScheduleTimeline
                opening={opening}
                applications={activeApplications}
                appointments={appointments}
                onSelect={openAppointmentForm}
                editable={editable}
                busy={busy || !!editingApplication}
            />

            <div className="page-heading">
                <h2>Jelentkezések</h2>

                <button
                    onClick={() => void loadData()}
                    disabled={busy || !!editingApplication}
                >
                    Frissítés
                </button>
            </div>

            <ApplicationTable
                applications={activeApplications}
                appointments={appointments}
                opening={opening}
                onAssign={openAppointmentForm}
                onDelete={handleDelete}
                busy={busy || !!editingApplication}
                editable={editable}
            />
        </div>
    )
}

export default SchedulePage