import type { Appointment } from '../../types/appointment'
import { formatTime } from '../../utils/dateTime'

interface AppointmentSummaryProps {
    schedulePublished: boolean
    appointment?: Appointment
}

function AppointmentSummary({
                                schedulePublished,
                                appointment
                            }: AppointmentSummaryProps) {
    if (!schedulePublished) {
        return (
            <div className="appointment-summary pending">
                <h3>Beosztásra vársz</h3>

                <p>
                    A beosztás még nincs publikálva.
                    Kérjük, nézz vissza később!
                </p>
            </div>
        )
    }

    if (!appointment) {
        return (
            <div className="appointment-summary unassigned">
                <h3>Nem kaptál időpontot</h3>

                <p>
                    A beosztást publikáltuk, de jelenleg
                    nincs számodra kiosztott időpont.
                </p>
            </div>
        )
    }

    return (
        <div className="appointment-summary assigned">
            <h3>Sikeresen beosztottunk!</h3>

            <div className="appointment-time">
                {formatTime(appointment.startTime)}
                {' – '}
                {formatTime(appointment.endTime)}
            </div>

            <p>
                Időtartam: {appointment.durationMinutes} perc
            </p>

            <p>
                Kérjük, a kiosztott időpontra érkezz!
            </p>
        </div>
    )
}

export default AppointmentSummary