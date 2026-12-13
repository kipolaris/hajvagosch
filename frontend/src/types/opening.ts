export type OpeningStatus =
    | 'DRAFT'
    | 'PUBLISHED'
    | 'CANCELLED'

export interface OpeningRequest {
    name: string
    date: string
    startTime: string
    endTime: string
    applicationDeadline: string
}

export interface Opening extends OpeningRequest {
    id: number
    status: OpeningStatus
    schedulePublished: boolean
}