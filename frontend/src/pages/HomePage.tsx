import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import * as openingApi from '../api/openingApi'
import * as applicationApi from '../api/applicationApi'
import * as serviceApi from '../api/serviceApi'
import type { Opening } from '../types/opening'
import type { Service } from '../types/service'
import type {
    Application,
    ApplicationRequest
} from '../types/application'
import ClientOpeningCard from
        '../components/openings/ClientOpeningCard'
import ApplicationForm from
        '../components/applications/ApplicationForm'
import { formatDate } from '../utils/dateTime'
import * as appointmentApi from '../api/appointmentApi'
import type { Appointment } from '../types/appointment'

interface ApplicationFormState {
    opening: Opening
    application?: Application
}

function HomePage() {
    const { user, loading: authLoading } = useAuth()

    const [openings, setOpenings] = useState<Opening[]>([])
    const [applications, setApplications] =
        useState<Application[]>([])
    const [services, setServices] = useState<Service[]>([])
    const [appointments, setAppointments] =
        useState<Appointment[]>([])

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)

    const [formState, setFormState] =
        useState<ApplicationFormState | null>(null)

    const userId = user?.id

    const loadData = useCallback(async () => {
        if (userId === undefined) {
            return
        }

        setLoading(true)
        setError(null)

        try {
            const [
                openingResult,
                applicationResult,
                serviceResult,
                appointmentResult
            ] = await Promise.all([
                openingApi.getPublishedOpenings(),
                applicationApi.getMyApplications(),
                serviceApi.getActiveServices(),
                appointmentApi.getMyAppointments()
            ])

            setOpenings(openingResult)
            setApplications(applicationResult)
            setServices(serviceResult)
            setAppointments(appointmentResult)
        } catch {
            setError('Nem sikerült betölteni a nyitásokat.')
        } finally {
            setLoading(false)
        }
    }, [userId])

    useEffect(() => {
        if (userId !== undefined) {
            void loadData()
        }
    }, [userId, loadData])

    function findApplication(openingId: number) {
        return applications.find(
            application =>
                application.openingId === openingId &&
                application.status === 'ACTIVE'
        )
    }

    function findAppointment(applicationId: number) {
        return appointments.find(
            appointment =>
                appointment.applicationId === applicationId
        )
    }

    function replaceApplication(updated: Application) {
        setApplications(previous => [
            ...previous.filter(
                application => application.id !== updated.id
            ),
            updated
        ])
    }

    function openForm(
        opening: Opening,
        application?: Application
    ) {
        setError(null)
        setSuccess(null)

        setFormState({
            opening,
            application
        })
    }

    async function handleSave(request: ApplicationRequest) {
        if (!formState) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated = formState.application
                ? await applicationApi.updateApplication(
                    formState.application.id,
                    request
                )
                : await applicationApi.createApplication(
                    formState.opening.id,
                    request
                )

            replaceApplication(updated)

            setSuccess(
                formState.application
                    ? 'Sikeresen módosítottad a jelentkezésedet!'
                    : 'Sikeresen jelentkeztél a nyitásra!'
            )

            setFormState(null)
        } finally {
            setBusy(false)
        }
    }

    async function handleCancel(application: Application) {
        if (!window.confirm(
            'Biztosan visszavonod a jelentkezésedet?'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated =
                await applicationApi.cancelApplication(
                    application.id
                )

            replaceApplication(updated)

            setAppointments(previous =>
                previous.filter(
                    appointment =>
                        appointment.applicationId !== application.id
                )
            )

            setSuccess('Visszavontad a jelentkezésedet.')
        } catch {
            setError(
                'Nem sikerült visszavonni a jelentkezésedet.'
            )
        } finally {
            setBusy(false)
        }
    }

    if (authLoading) {
        return <p>Betöltés...</p>
    }

    if (!user) {
        return (
            <div className="welcome-section">
                <h1>Üdv a Hajvágósch oldalán!</h1>

                <p>
                    Jelentkezz be, hogy megtekinthesd
                    a közelgő nyitásainkat és jelentkezhess
                    hajvágásra!
                </p>

                <Link
                    to="/login"
                    className="button-link"
                >
                    Bejelentkezés
                </Link>
            </div>
        )
    }

    const upcomingOpenings = openings
        .filter(opening =>
            opening.status === 'PUBLISHED' &&
            new Date(
                `${opening.date}T${opening.endTime}`
            ) > new Date()
        )
        .sort((a, b) =>
            `${a.date}T${a.startTime}`.localeCompare(
                `${b.date}T${b.startTime}`
            )
        )

    return (
        <div>
            <h1>
                Szia, {user.nickname ?? user.name ?? 'kliens'}!
            </h1>

            <p>
                Itt találod a Hajvágósch közelgő nyitásait.
            </p>

            <div className="page-heading">
                <h2>Közelgő nyitások</h2>

                <button
                    onClick={() => void loadData()}
                    disabled={loading || busy || !!formState}
                >
                    Frissítés
                </button>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    <p>{error}</p>

                    <button
                        onClick={() => void loadData()}
                        disabled={busy || loading || !!formState}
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

            {formState && (
                <section>
                    <h2>{formState.opening.name}</h2>
                    <p>{formatDate(formState.opening.date)}</p>

                    <ApplicationForm
                        key={formState.opening.id}
                        opening={formState.opening}
                        services={services}
                        application={formState.application}
                        onSubmit={handleSave}
                        onCancel={() => setFormState(null)}
                    />
                </section>
            )}

            {loading ? (
                <p>Nyitások betöltése...</p>
            ) : upcomingOpenings.length === 0 ? (
                <p>
                    Jelenleg nincs meghirdetett közelgő nyitás.
                </p>
            ) : (
                <div className="openings-grid">
                    {upcomingOpenings.map(opening => {
                        const application =
                            findApplication(opening.id)

                        const appointment = application
                            ? findAppointment(application.id)
                            : undefined

                        return (
                            <ClientOpeningCard
                                key={opening.id}
                                opening={opening}
                                application={application}
                                appointment={appointment}
                                profileComplete={
                                    user.profileComplete
                                }
                                onApply={() =>
                                    openForm(opening)
                                }
                                onEdit={() =>
                                    openForm(
                                        opening,
                                        application
                                    )
                                }
                                onCancel={() => {
                                    if (application) {
                                        void handleCancel(
                                            application
                                        )
                                    }
                                }}
                                busy={busy || !!formState}
                            />
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default HomePage