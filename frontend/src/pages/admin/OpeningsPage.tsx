import { useCallback, useEffect, useState } from 'react'
import type {
    Opening,
    OpeningRequest
} from '../../types/opening'
import * as openingApi from '../../api/openingApi'
import OpeningForm from '../../components/openings/OpeningForm'
import OpeningCard from '../../components/openings/OpeningCard'

function OpeningsPage() {
    const [openings, setOpenings] = useState<Opening[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)


    const [formOpen, setFormOpen] = useState(false)
    const [editingOpening, setEditingOpening] =
        useState<Opening | null>(null)

    const [busy, setBusy] = useState(false)

    const loadOpenings = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const result = await openingApi.getAllOpenings()
            setOpenings(result)
        } catch {
            setError('Nem sikerült betölteni a nyitásokat.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadOpenings()
    }, [loadOpenings])

    function openCreateForm() {
        setEditingOpening(null)
        setFormOpen(true)
    }

    function openEditForm(opening: Opening) {
        setEditingOpening(opening)
        setFormOpen(true)
    }

    function closeForm() {
        setFormOpen(false)
        setEditingOpening(null)
    }

    function replaceOpening(updated: Opening) {
        setOpenings(previous =>
            previous.map(opening =>
                opening.id === updated.id
                    ? updated
                    : opening
            )
        )
    }

    async function handleSave(request: OpeningRequest) {
        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            if (editingOpening) {
                const updated = await openingApi.updateOpening(
                    editingOpening.id,
                    request
                )

                replaceOpening(updated)
                setSuccess('Sikeresen módosítottad a nyitást!')
            } else {
                const created =
                    await openingApi.createOpening(request)

                setOpenings(previous => [...previous, created])
                setSuccess('Sikeresen létrehoztad a nyitást!')
            }

            closeForm()
        } finally {
            setBusy(false)
        }
    }

    async function handlePublish(opening: Opening) {
        if (!window.confirm(
            `Biztosan publikálod a(z) "${opening.name}" nyitást? ` +
            'Ezután a kliensek jelentkezhetnek rá.'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated =
                await openingApi.publishOpening(opening.id)

            replaceOpening(updated)
            setSuccess('Sikeresen publikáltad a nyitást!')
        } catch {
            setError('Nem sikerült publikálni a nyitást.')
        } finally {
            setBusy(false)
        }
    }

    async function handleUnpublish(opening: Opening) {
        if (!window.confirm(
            `Biztosan visszavonod a(z) "${opening.name}" publikálását? ` +
            'A nyitás eltűnik a kliensek számára, ' +
            'és ismét szerkeszthetővé válik. ' +
            'A beosztás publikálása is visszavonásra kerül, ' +
            'de a jelentkezések és időpontok megmaradnak.'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated = await openingApi.unpublishOpening(
                opening.id
            )

            replaceOpening(updated)

            setSuccess(
                'Sikeresen visszavontad a nyitás publikálását!'
            )
        } catch {
            setError(
                'Nem sikerült visszavonni a publikálást.'
            )
        } finally {
            setBusy(false)
        }
    }

    async function handleCancel(opening: Opening) {
        if (!window.confirm(
            `Biztosan lemondod a(z) "${opening.name}" nyitást? ` +
            'A nyitás eltűnik a kliensek számára, ' +
            'de a lemondás a nyitás kezdetéig visszavonható.'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated =
                await openingApi.cancelOpening(opening.id)

            replaceOpening(updated)
            setSuccess('Sikeresen lemondtad a nyitást!')
        } catch {
            setError('Nem sikerült lemondani a nyitást.')
        } finally {
            setBusy(false)
        }
    }

    async function handleRestore(opening: Opening) {
        if (!window.confirm(
            `Biztosan visszavonod a(z) "${opening.name}" lemondását? ` +
            'A korábbi jelentkezések és időpontok megmaradnak, ' +
            'de a beosztást újra publikálni kell.'
        )) {
            return
        }

        setBusy(true)
        setError(null)
        setSuccess(null)

        try {
            const updated = await openingApi.restoreOpening(
                opening.id
            )

            replaceOpening(updated)

            setSuccess(
                'Sikeresen visszavontad a nyitás lemondását!'
            )
        } catch {
            setError(
                'Nem sikerült visszavonni a nyitás lemondását.'
            )
        } finally {
            setBusy(false)
        }
    }

    const sortedOpenings = [...openings].sort((a, b) => {
        const aDate = `${a.date}T${a.startTime}`
        const bDate = `${b.date}T${b.startTime}`

        return bDate.localeCompare(aDate)
    })

    return (
        <div>
            <div className="page-heading">
                <h1 className="section-title">Nyitások kezelése</h1>

                <button
                    className="primary-button"
                    onClick={openCreateForm}
                    disabled={busy || formOpen || loading}
                >
                    + Új nyitás
                </button>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    <p>{error}</p>

                    <button
                        onClick={() => void loadOpenings()}
                        disabled={busy || formOpen || loading}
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

            {formOpen && (
                <OpeningForm
                    key={editingOpening?.id ?? 'new'}
                    opening={editingOpening ?? undefined}
                    onSubmit={handleSave}
                    onCancel={closeForm}
                />
            )}

            {loading ? (
                <p>Nyitások betöltése...</p>
            ) : sortedOpenings.length === 0 ? (
                <p>Még nincsenek nyitások.</p>
            ) : (
                <div className="openings-grid">
                    {sortedOpenings.map(opening => (
                        <OpeningCard
                            key={opening.id}
                            opening={opening}
                            onEdit={openEditForm}
                            onPublish={handlePublish}
                            onUnpublish={handleUnpublish}
                            onCancel={handleCancel}
                            onRestore={() => void handleRestore(opening)}
                            busy={busy || formOpen}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default OpeningsPage