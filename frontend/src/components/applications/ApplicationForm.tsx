import { useState } from 'react'
import type { SubmitEvent  } from 'react'
import type { Opening } from '../../types/opening'
import type { Service } from '../../types/service'
import type {
    Application,
    ApplicationRequest
} from '../../types/application'
import TimeSelect from '../TimeSelect'

interface ApplicationFormProps {
    opening: Opening
    services: Service[]
    application?: Application
    onSubmit: (request: ApplicationRequest) => Promise<void>
    onCancel: () => void
}

function ApplicationForm({
                             opening,
                             services,
                             application,
                             onSubmit,
                             onCancel
                         }: ApplicationFormProps) {
    const startTime = opening.startTime.slice(0, 5)
    const endTime = opening.endTime.slice(0, 5)

    const [selectedIds, setSelectedIds] = useState<number[]>(
        application?.services
            .filter(service =>
                services.some(active => active.id === service.id)
            )
            .map(service => service.id) ?? []
    )

    const [availableFrom, setAvailableFrom] = useState(
        application?.availableFrom.slice(0, 5) ?? startTime
    )

    const [availableUntil, setAvailableUntil] = useState(
        application?.availableUntil.slice(0, 5) ?? endTime
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const estimatedDuration = services
        .filter(service => selectedIds.includes(service.id))
        .reduce(
            (total, service) =>
                total + service.defaultDurationMinutes,
            0
        )

    const hasInactiveServices = application?.services.some(
        service =>
            !services.some(active => active.id === service.id)
    )

    function toggleService(id: number) {
        setSelectedIds(previous =>
            previous.includes(id)
                ? previous.filter(item => item !== id)
                : [...previous, id]
        )
    }

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setError(null)

        if (selectedIds.length === 0) {
            setError('Válassz legalább egy szolgáltatást!')
            return
        }

        if (availableUntil <= availableFrom) {
            setError(
                'A ráérés végének a kezdete után kell lennie.'
            )
            return
        }

        if (
            availableFrom < startTime ||
            availableUntil > endTime
        ) {
            setError(
                'A ráérésednek a nyitás időtartamán belül kell lennie.'
            )
            return
        }

        setSaving(true)

        try {
            await onSubmit({
                serviceIds: selectedIds,
                availableFrom,
                availableUntil
            })
        } catch {
            setError('Nem sikerült menteni a jelentkezést.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form
            className="application-form"
            onSubmit={handleSubmit}
        >
            <h2>
                {application
                    ? 'Jelentkezés módosítása'
                    : 'Jelentkezés nyitásra'}
            </h2>

            <h3>Szolgáltatások</h3>

            <p className="field-hint">
                Több szolgáltatást is kiválaszthatsz.
            </p>

            {hasInactiveServices && (
                <p className="warning-message">
                    A korábban kiválasztott szolgáltatásaid
                    közül néhány már nem elérhető.
                    Módosításkor csak aktív szolgáltatásokat
                    választhatsz.
                </p>
            )}

            {services.length === 0 && (
                <p>Jelenleg nincs elérhető szolgáltatás.</p>
            )}

            <div className="service-options">
                {services.map(service => (
                    <label
                        key={service.id}
                        className={
                            `service-option ${
                                selectedIds.includes(service.id)
                                    ? 'selected'
                                    : ''
                            }`
                        }
                    >
                        <input
                            type="checkbox"
                            checked={selectedIds.includes(service.id)}
                            onChange={() =>
                                toggleService(service.id)
                            }
                            disabled={saving}
                        />

                        <span>{service.name}</span>

                        <span className="service-duration">
                            {service.defaultDurationMinutes} perc
                        </span>
                    </label>
                ))}
            </div>

            <p>
                <strong>Becsült időtartam:</strong>
                {' '}{estimatedDuration} perc
            </p>

            <h3>Mikor érsz rá?</h3>

            <p className="field-hint">
                Add meg azt az időintervallumot,
                amelyen belül el tudsz jönni a nyitásra.
            </p>

            <div className="form-row">
                <div className="form-field">
                    <label htmlFor="available-from">
                        Ettől
                    </label>

                    <TimeSelect
                        id="available-from"
                        value={availableFrom}
                        onChange={setAvailableFrom}
                        min={startTime}
                        max={endTime}
                        disabled={saving}
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="available-until">
                        Eddig
                    </label>

                    <TimeSelect
                        id="available-until"
                        value={availableUntil}
                        onChange={setAvailableUntil}
                        min={startTime}
                        max={endTime}
                        disabled={saving}
                    />
                </div>
            </div>

            {error && (
                <p className="error-message" role="alert">
                    {error}
                </p>
            )}

            <div className="form-actions">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Mégse
                </button>

                <button
                    type="submit"
                    className="primary-button"
                    disabled={saving || selectedIds.length === 0}
                >
                    {saving
                        ? 'Mentés...'
                        : application
                            ? 'Módosítás mentése'
                            : 'Jelentkezés'}
                </button>
            </div>
        </form>
    )
}

export default ApplicationForm