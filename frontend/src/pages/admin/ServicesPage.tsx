import { useCallback, useEffect, useState } from 'react'
import type {
    Service,
    ServiceRequest
} from '../../types/service'
import * as serviceApi from '../../api/serviceApi'
import ServiceForm from '../../components/services/ServiceForm'
import ServiceTable from '../../components/services/ServiceTable'

function ServicesPage() {
    const [services, setServices] = useState<Service[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [formOpen, setFormOpen] = useState(false)
    const [editingService, setEditingService] =
        useState<Service | null>(null)

    const [busy, setBusy] = useState(false)

    const loadServices = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const result = await serviceApi.getAllServices()
            setServices(result)
        } catch {
            setError('Nem sikerült betölteni a szolgáltatásokat.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadServices()
    }, [loadServices])

    function openCreateForm() {
        setEditingService(null)
        setFormOpen(true)
    }

    function openEditForm(service: Service) {
        setEditingService(service)
        setFormOpen(true)
    }

    function closeForm() {
        setFormOpen(false)
        setEditingService(null)
    }

    async function handleSave(request: ServiceRequest) {
        setBusy(true)
        setError(null)

        try {
            if (editingService) {
                const updated = await serviceApi.updateService(
                    editingService.id,
                    request
                )

                setServices(previous =>
                    previous.map(service =>
                        service.id === updated.id
                            ? updated
                            : service
                    )
                )
            } else {
                const created =
                    await serviceApi.createService(request)

                setServices(previous => [...previous, created])
            }

            closeForm()
        } finally {
            setBusy(false)
        }
    }

    async function handleToggleActive(service: Service) {
        setBusy(true)
        setError(null)

        try {
            const updated = service.active
                ? await serviceApi.deactivateService(service.id)
                : await serviceApi.activateService(service.id)

            setServices(previous =>
                previous.map(item =>
                    item.id === updated.id ? updated : item
                )
            )
        } catch {
            setError('Nem sikerült módosítani a szolgáltatás állapotát.')
        } finally {
            setBusy(false)
        }
    }

    const sortedServices = [...services].sort(
        (a, b) =>
            Number(b.active) - Number(a.active) ||
            a.name.localeCompare(b.name, 'hu')
    )

    return (
        <div>
            <div className="page-heading">
                <h1 className="section-title">Szolgáltatások kezelése</h1>

                <button
                    className="primary-button"
                    onClick={openCreateForm}
                    disabled={busy || formOpen || loading}
                >
                    + Új szolgáltatás
                </button>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    <p>{error}</p>

                    <button
                        onClick={() => void loadServices()}
                        disabled={busy || formOpen || loading}
                    >
                        Újrapróbálkozás
                    </button>
                </div>
            )}

            {formOpen && (
                <ServiceForm
                    key={editingService?.id ?? 'new'}
                    service={editingService ?? undefined}
                    onSubmit={handleSave}
                    onCancel={closeForm}
                />
            )}

            {loading ? (
                <p>Szolgáltatások betöltése...</p>
            ) : (
                <ServiceTable
                    services={sortedServices}
                    onEdit={openEditForm}
                    onToggleActive={handleToggleActive}
                    busy={busy || formOpen}
                />
            )}
        </div>
    )
}

export default ServicesPage