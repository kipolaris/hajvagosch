import { getQuarterHourOptions } from '../utils/dateTime'

interface TimeSelectProps {
    id: string
    value: string
    onChange: (value: string) => void
    disabled?: boolean
    min?: string
    max?: string
}

const timeOptions = getQuarterHourOptions()

function TimeSelect({
                        id,
                        value,
                        onChange,
                        disabled = false,
                        min = '00:00',
                        max = '23:45'
                    }: TimeSelectProps) {
    const filteredOptions = timeOptions.filter(
        time => time >= min && time <= max
    )

    return (
        <select
            id={id}
            value={value}
            onChange={event => onChange(event.target.value)}
            disabled={disabled}
            required
        >
            {filteredOptions.map(time => (
                <option key={time} value={time}>
                    {time}
                </option>
            ))}
        </select>
    )
}

export default TimeSelect