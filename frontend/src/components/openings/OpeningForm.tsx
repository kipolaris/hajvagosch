import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type {
    Opening,
    OpeningRequest
} from '../../types/opening'
import TimeSelect from '../TimeSelect'

interface OpeningFormProps {
    opening?: Opening
    onSubmit: (request: OpeningRequest) => Promise<void>
    onCancel: () => void
}

function OpeningForm({
                         opening,
                         onSubmit,
                         onCancel
                     }: OpeningFormProps) {
    const [name, setName] = useState(opening?.name ?? '')

    const [date, setDate] = useState(opening?.date ?? '')

    const [startTime, setStartTime] = useState(
        opening?.startTime.slice(0, 5) ?? '17:00'
    )

    const [endTime, setEndTime] = useState(
        opening?.endTime.slice(0, 5) ?? '21:00'
    )

    const [deadline, setDeadline] = useState(
        opening?.applicationDeadline.slice(0, 16) ?? ''
    )

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault()
        setError(null)

        const openingStart = new Date(`${date}T${startTime}`)
        const applicationDeadline = new Date(deadline)
        const now = new Date()

        if (!name.trim()) {
            setError('Add meg a nyitás nevét!')
            return
        }

        if (
            Number.isNaN(openingStart.getTime()) ||
            Number.isNaN(applicationDeadline.getTime())
        ) {
            setError('Adj meg érvényes dátumokat!')
            return
        }

        if (openingStart <= now) {
            setError('A nyitásnak a jövőben kell lennie.')
            return
        }

        if (endTime <= startTime) {
            setError(
                'A befejezésnek a kezdés után kell lennie.'
            )
            return
        }

        if (applicationDeadline <= now) {
            setError(
                'A jelentkezési határidőnek a jövőben kell lennie.'
            )
            return
        }

        if (applicationDeadline >= openingStart) {
            setError(
                'A jelentkezési határidőnek a nyitás kezdete előtt kell lennie.'
            )
            return
        }

        setSaving(true)

        try {
            await onSubmit({
                name: name.trim(),
                date,
                startTime,
                endTime,
                applicationDeadline: deadline
            })
        } catch {
            setError('Nem sikerült menteni a nyitást.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <form
            className="opening-form"
            onSubmit={handleSubmit}
        >
            <h2>
                {opening
                    ? 'Nyitás szerkesztése'
                    : 'Új nyitás'}
            </h2>

            {opening && (
                <p className="warning-message">
                    A nyitás dátumának módosításakor minden
                    kiosztott időpont törlődik. A kezdési vagy
                    befejezési idő módosításakor csak az
                    érvénytelenné vált időpontok törlődnek.
                    A kliensjelentkezések megmaradnak.
                </p>
            )}

            <div className="form-field">
                <label htmlFor="opening-name">
                    Nyitás neve *
                </label>

                <input
                    id="opening-name"
                    type="text"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    placeholder="Pl. Cicás nyitás"
                    maxLength={255}
                    required
                    disabled={saving}
                />
            </div>

            <div className="form-field">
                <label htmlFor="opening-date">
                    Nyitás dátuma
                </label>

                <input
                    id="opening-date"
                    type="date"
                    value={date}
                    onChange={event =>
                        setDate(event.target.value)
                    }
                    disabled={saving}
                    required
                />
            </div>

            <div className="form-row">
                <div className="form-field">
                    <label htmlFor="opening-start">
                        Kezdés
                    </label>

                    <TimeSelect
                        id="opening-start"
                        value={startTime}
                        onChange={setStartTime}
                        disabled={saving}
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="opening-end">
                        Befejezés
                    </label>

                    <TimeSelect
                        id="opening-end"
                        value={endTime}
                        onChange={setEndTime}
                        disabled={saving}
                    />
                </div>
            </div>

            <div className="form-field">
                <label htmlFor="opening-deadline">
                    Jelentkezési határidő
                </label>

                <input
                    id="opening-deadline"
                    type="datetime-local"
                    value={deadline}
                    onChange={event =>
                        setDeadline(event.target.value)
                    }
                    disabled={saving}
                    required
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

export default OpeningForm