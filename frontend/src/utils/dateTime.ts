export function formatDate(date: string): string {
    return new Date(`${date}T00:00:00`)
        .toLocaleDateString('hu-HU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        })
}

export function formatTime(time: string): string {
    return time.slice(0, 5)
}

export function formatDateTime(dateTime: string): string {
    return new Date(dateTime)
        .toLocaleString('hu-HU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
}

export function getQuarterHourOptions(): string[] {
    return Array.from({ length: 96 }, (_, index) => {
        const hours = Math.floor(index / 4)
        const minutes = (index % 4) * 15

        return `${String(hours).padStart(2, '0')}:${
            String(minutes).padStart(2, '0')
        }`
    })
}