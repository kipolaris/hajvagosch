import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type {
    Service,
    ServiceRequest
} from '../../types/service'

interface ServiceFormProps {
    service?: Service
    onSubmit: (request: ServiceRequest) => Promise<void>
    onCancel: () => void
}

function ServiceForm({
                         service,
                         onSubmit,
                         onCancel
                     }: ServiceFormProps) {
    const [name, setName] = useState(service?.name ?? '')
    const [duration, setDuration] = useState(
        String(service?.defaultDurationMinutes ?? 30)
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setError(null)

        const trimmedName = name.trim()
        const durationMinutes = Number(duration)

        if (!trimmedName || trimmedName.length > 255) {
            setError('Adj meg egy érvényes nevet!')
            return
        }

        if (
            !Number.isInteger(durationMinutes) ||
            durationMinutes <= 0 ||
            durationMinutes > 2147483647
        ) {
            setError('Az időtartam pozitív egész szám legyen!')
            return
        }

        setSaving(true)

        try {
            await onSubmit({
                name: trimmedName,
                defaultDurationMinutes: durationMinutes
            })
        } catch {
            setError('Nem sikerült menteni a szolgáltatást.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form className="service-form" onSubmit={handleSubmit}>
            <h2>
                {service
                    ? 'Szolgáltatás szerkesztése'
                    : 'Új szolgáltatás'}
            </h2>

            <div className="form-field">
                <label htmlFor="service-name">
                    Szolgáltatás neve
                </label>

                <input
                    id="service-name"
                    type="text"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    maxLength={255}
                    required
                    disabled={saving}
                />
            </div>

            <div className="form-field">
                <label htmlFor="service-duration">
                    Alapértelmezett időtartam (perc)
                </label>

                <input
                    id="service-duration"
                    type="number"
                    value={duration}
                    onChange={event => setDuration(event.target.value)}
                    min={1}
                    max={2147483647}
                    step={1}
                    required
                    disabled={saving}
                />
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
                    disabled={saving}
                >
                    {saving ? 'Mentés...' : 'Mentés'}
                </button>
            </div>
        </form>
    )
}

export default ServiceForm