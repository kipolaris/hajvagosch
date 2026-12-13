import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useAuth } from '../hooks/useAuth'
import { updateProfile } from '../api/userApi'

function ProfilePage() {
    const { user, updateUser } = useAuth()

    const [name, setName] = useState(user?.name ?? '')
    const [nickname, setNickname] = useState(
        user?.nickname ?? ''
    )
    const [email, setEmail] = useState(user?.email ?? '')

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)

    async function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault()

        setError(null)
        setSuccess(false)

        if (!name.trim() || !email.trim()) {
            setError('A név és az e-mail-cím megadása kötelező.')
            return
        }

        setSaving(true)

        try {
            const updatedUser = await updateProfile({
                name: name.trim(),
                nickname: nickname.trim() || null,
                email: email.trim()
            })

            updateUser(updatedUser)

            setName(updatedUser.name ?? '')
            setNickname(updatedUser.nickname ?? '')
            setEmail(updatedUser.email ?? '')

            setSuccess(true)
        } catch {
            setError('Nem sikerült menteni a profilodat.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div>
            <h1 className="section-title">Profilom</h1>

            {!user?.profileComplete && (
                <p className="warning-message">
                    Nyitásra történő jelentkezés előtt
                    töltsd ki a profilodat!
                </p>
            )}

            <form
                className="profile-form"
                onSubmit={handleSubmit}
            >
                <div className="form-field">
                    <label htmlFor="profile-name">
                        Teljes név *
                    </label>

                    <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={event => {
                            setName(event.target.value)
                            setSuccess(false)
                        }}
                        maxLength={255}
                        disabled={saving}
                        required
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="profile-nickname">
                        Becenév
                    </label>

                    <input
                        id="profile-nickname"
                        type="text"
                        value={nickname}
                        onChange={event => {
                            setNickname(event.target.value)
                            setSuccess(false)
                        }}
                        maxLength={255}
                        disabled={saving}
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="profile-email">
                        Kapcsolattartási e-mail-cím *
                    </label>

                    <input
                        id="profile-email"
                        type="email"
                        value={email}
                        onChange={event => {
                            setEmail(event.target.value)
                            setSuccess(false)
                        }}
                        maxLength={255}
                        disabled={saving}
                        required
                    />
                    <small className="field-hint">
                        Erre az e-mail-címre küldjük majd az értesítéseket.
                        Eltérhet a bejelentkezéshez használt Google-fiókod
                        e-mail-címétől.
                    </small>
                </div>

                <p className="field-hint">
                    A *-gal jelölt mezők kitöltése kötelező.
                </p>

                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="success-message" role="status">
                        Sikeresen mentetted a profilodat!
                    </p>
                )}

                <div className="form-actions">
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={saving}
                    >
                        {saving ? 'Mentés...' : 'Mentés'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default ProfilePage