import { getQuarterHourOptions } from '../utils/dateTime'

interface TimeSelectProps {
    id: string
    value: string
    onChange: (value: string) => void
    disabled?: boolean
}

const timeOptions = getQuarterHourOptions()

function TimeSelect({
                        id,
                        value,
                        onChange,
                        disabled = false
                    }: TimeSelectProps) {
    return (
        <select
            id={id}
            value={value}
            onChange={event => onChange(event.target.value)}
            disabled={disabled}
            required
        >
            {timeOptions.map(time => (
                <option key={time} value={time}>
                    {time}
                </option>
            ))}
        </select>
    )
}

export default TimeSelect