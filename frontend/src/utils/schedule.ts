import type { Appointment } from '../types/appointment'
import { timeToMinutes } from './dateTime'

export interface ScheduleItem {
    appointment: Appointment
    lane: number
}

export interface ScheduleLayout {
    items: ScheduleItem[]
    laneCount: number
}

export function createScheduleLayout(
    appointments: Appointment[]
): ScheduleLayout {
    const sortedAppointments = [...appointments].sort(
        (a, b) =>
            timeToMinutes(a.startTime) -
            timeToMinutes(b.startTime) ||
            b.durationMinutes - a.durationMinutes
    )

    const laneEndTimes: number[] = []
    const items: ScheduleItem[] = []

    for (const appointment of sortedAppointments) {
        const start = timeToMinutes(appointment.startTime)
        const end = start + appointment.durationMinutes

        let lane = laneEndTimes.findIndex(
            endTime => endTime <= start
        )

        if (lane === -1) {
            lane = laneEndTimes.length
            laneEndTimes.push(end)
        } else {
            laneEndTimes[lane] = end
        }

        items.push({
            appointment,
            lane
        })
    }

    return {
        items,
        laneCount: laneEndTimes.length
    }
}