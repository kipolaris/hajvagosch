import type { Opening } from '../../types/opening'
import type { Application } from '../../types/application'
import type { Appointment } from '../../types/appointment'
import { createScheduleLayout } from '../../utils/schedule'
import {
    formatTime,
    timeToMinutes,
    minutesToTime
} from '../../utils/dateTime'

interface ScheduleTimelineProps {
    opening: Opening
    applications: Application[]
    appointments: Appointment[]
    onSelect: (application: Application) => void
    editable: boolean
    busy: boolean
}

const laneColors = [
    '#dbeafe',
    '#dcfce7',
    '#fef3c7',
    '#f3e8ff',
    '#fce7f3',
    '#cffafe'
]

function ScheduleTimeline({
                              opening,
                              applications,
                              appointments,
                              onSelect,
                              editable,
                              busy
                          }: ScheduleTimelineProps) {
    const openingStart = timeToMinutes(opening.startTime)
    const openingEnd = timeToMinutes(opening.endTime)
    const totalMinutes = openingEnd - openingStart

    const activeApplications = applications.filter(
        application => application.status === 'ACTIVE'
    )

    const applicationMap = new Map(
        activeApplications.map(application => [
            application.id,
            application
        ])
    )

    const activeAppointments = appointments.filter(
        appointment =>
            applicationMap.has(appointment.applicationId)
    )

    const { items, laneCount } =
        createScheduleLayout(activeAppointments)

    if (totalMinutes <= 0) {
        return <p>Érvénytelen nyitási időtartam.</p>
    }

    const ticks: number[] = []

    for (
        let minute = openingStart;
        minute <= openingEnd;
        minute += 15
    ) {
        ticks.push(minute)
    }

    const pixelsPerMinute = 4
    const timelineWidth = totalMinutes * pixelsPerMinute
    const laneHeight = 80

    return (
        <section className="schedule-timeline-section">
            <h2>Vizuális beosztás</h2>

            <p className="field-hint">
                Az egymással átfedő időpontok külön
                sávokban jelennek meg.
                A sávok nem konkrét körtagokat jelölnek.
            </p>

            {items.length === 0 ? (
                <p>Még nincsenek kiosztott időpontok.</p>
            ) : (
                <>
                    <p>
                        <strong>
                            Maximális párhuzamos időpontok:
                        </strong>
                        {' '}{laneCount}
                    </p>

                    <div className="timeline-scroll">
                        <div
                            className="timeline-content"
                            style={{
                                width: timelineWidth + 32
                            }}
                        >
                            <div
                                className="timeline-axis"
                                style={{
                                    width: timelineWidth
                                }}
                            >
                                {ticks.map(minute => (
                                    <span
                                        key={minute}
                                        className="timeline-tick-label"
                                        style={{
                                            left:
                                                (minute - openingStart) *
                                                pixelsPerMinute
                                        }}
                                    >
                                        {minutesToTime(minute)}
                                    </span>
                                ))}
                            </div>

                            <div
                                className="timeline-body"
                                style={{
                                    width: timelineWidth,
                                    height: laneCount * laneHeight
                                }}
                            >
                                {ticks.map(minute => (
                                    <div
                                        key={minute}
                                        className="timeline-grid-line"
                                        style={{
                                            left:
                                                (minute - openingStart) *
                                                pixelsPerMinute
                                        }}
                                    />
                                ))}

                                {Array.from(
                                    { length: laneCount },
                                    (_, lane) => (
                                        <div
                                            key={lane}
                                            className="timeline-lane"
                                            style={{
                                                top: lane * laneHeight,
                                                height: laneHeight
                                            }}
                                        />
                                    )
                                )}

                                {items.map(({ appointment, lane }) => {
                                    const application =
                                        applicationMap.get(
                                            appointment.applicationId
                                        )

                                    if (!application) {
                                        return null
                                    }

                                    const start = timeToMinutes(
                                        appointment.startTime
                                    )

                                    const name =
                                        application.nickname ??
                                        application.name ??
                                        'Ismeretlen'

                                    const serviceNames =
                                        application.services
                                            .map(service => service.name)
                                            .join(', ')

                                    const timeLabel =
                                        `${formatTime(appointment.startTime)} – ` +
                                        formatTime(appointment.endTime)

                                    return (
                                        <button
                                            key={appointment.id}
                                            type="button"
                                            className="timeline-appointment"
                                            style={{
                                                left:
                                                    (start - openingStart) *
                                                    pixelsPerMinute,
                                                top:
                                                    lane * laneHeight + 5,
                                                width:
                                                    appointment.durationMinutes *
                                                    pixelsPerMinute,
                                                height: laneHeight - 10,
                                                backgroundColor:
                                                    laneColors[
                                                    lane % laneColors.length
                                                        ]
                                            }}
                                            title={
                                                `${name}\n` +
                                                `${timeLabel}\n` +
                                                serviceNames
                                            }
                                            aria-label={
                                                `${name}, ${timeLabel}, ` +
                                                serviceNames
                                            }
                                            disabled={!editable || busy}
                                            onClick={() =>
                                                onSelect(application)
                                            }
                                        >
                                            <strong>{name}</strong>

                                            <span>{timeLabel}</span>

                                            <span>{serviceNames}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </section>
    )
}

export default ScheduleTimeline