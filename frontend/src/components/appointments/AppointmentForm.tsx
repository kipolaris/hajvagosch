import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { Application } from '../../types/application'
import type {
    Appointment,
    AppointmentRequest
} from '../../types/appointment'
import type { Opening } from '../../types/opening'
import {
    formatTime,
    timeToMinutes,
    minutesToTime,
    getQuarterHourOptions
} from '../../utils/dateTime'

interface AppointmentFormProps {
    application: Application
    appointment?: Appointment
    opening: Opening
    onSubmit: (request: AppointmentRequest) => Promise<void>
    onCancel: () => void
}

function AppointmentForm({
                             application,
                             appointment,
                             opening,
                             onSubmit,
                             onCancel
                         }: AppointmentFormProps) {
    const [startTime, setStartTime] = useState(
        formatTime(
            appointment?.startTime ??
            application.availableFrom
        )
    )

    const [duration, setDuration] = useState(
        String(
            appointment?.durationMinutes ??
            application.estimatedDurationMinutes
        )
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const durationMinutes = Number(duration)

    const validDuration =
        Number.isInteger(durationMinutes) &&
        durationMinutes > 0 &&
        durationMinutes <= 1440

    const availableStart = Math.max(
        timeToMinutes(application.availableFrom),
        timeToMinutes(opening.startTime)
    )

    const availableEnd = Math.min(
        timeToMinutes(application.availableUntil),
        timeToMinutes(opening.endTime)
    )

    const validStartTimes = validDuration
        ? getQuarterHourOptions().filter(time => {
            const start = timeToMinutes(time)
            const end = start + Number(duration)

            return start >= availableStart &&
                end <= availableEnd
        })
        : []

    const effectiveStartTime =
        validStartTimes.includes(startTime)
            ? startTime
            : validStartTimes[0] ?? ''

    const endTime = effectiveStartTime
        ? minutesToTime(
            timeToMinutes(effectiveStartTime) +
            durationMinutes
        )
        : null

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setError(null)

        if (!validDuration || !effectiveStartTime) {
            setError(
                'Az időpont nem fér bele a kliens ráérésébe.'
            )
            return
        }

        setSaving(true)

        try {
            await onSubmit({
                startTime: effectiveStartTime,
                durationMinutes
            })
        } catch {
            setError('Nem sikerült menteni az időpontot.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form
            className="appointment-form"
            onSubmit={handleSubmit}
        >
            <h2>
                {appointment
                    ? 'Időpont módosítása'
                    : 'Időpont kiosztása'}
            </h2>

            <p>
                <strong>Kliens:</strong>{' '}
                {application.name ??
                    application.nickname ??
                    'Ismeretlen'}
            </p>

            <p>
                <strong>Szolgáltatások:</strong>{' '}
                {application.services
                    .map(service => service.name)
                    .join(', ')}
            </p>

            <p>
                <strong>Ráérés:</strong>{' '}
                {formatTime(application.availableFrom)}
                {' – '}
                {formatTime(application.availableUntil)}
            </p>

            {(
                timeToMinutes(application.availableFrom) <
                timeToMinutes(opening.startTime) ||
                timeToMinutes(application.availableUntil) >
                timeToMinutes(opening.endTime)
            ) && (
                <p className="warning-message">
                    A kliens eredetileg megadott ráérése nem
                    teljesen illeszkedik a nyitás jelenlegi
                    időpontjához. Szükség esetén egyeztess vele!
                </p>
            )}

            <div className="form-field">
                <label htmlFor="appointment-duration">
                    Időtartam (perc)
                </label>

                <input
                    id="appointment-duration"
                    type="number"
                    value={duration}
                    onChange={event =>
                        setDuration(event.target.value)
                    }
                    min={1}
                    max={1440}
                    step={1}
                    disabled={saving}
                    required
                />
            </div>

            <div className="form-field">
                <label htmlFor="appointment-start">
                    Kezdési időpont
                </label>

                <select
                    id="appointment-start"
                    value={effectiveStartTime}
                    onChange={event =>
                        setStartTime(event.target.value)
                    }
                    disabled={
                        saving || validStartTimes.length === 0
                    }
                    required
                >
                    {validStartTimes.length === 0 && (
                        <option value="">
                            Nincs megfelelő időpont
                        </option>
                    )}

                    {validStartTimes.map(time => (
                        <option key={time} value={time}>
                            {time}
                        </option>
                    ))}
                </select>
            </div>

            {endTime && (
                <p>
                    <strong>Kiosztott időpont:</strong>{' '}
                    {effectiveStartTime} – {endTime}
                </p>
            )}

            {validStartTimes.length === 0 && (
                <p className="warning-message">
                    A megadott időtartam nem fér bele
                    a kliens ráérésébe.
                </p>
            )}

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
                    disabled={
                        saving || !effectiveStartTime
                    }
                >
                    {saving ? 'Mentés...' : 'Mentés'}
                </button>
            </div>
        </form>
    )
}

export default AppointmentForm