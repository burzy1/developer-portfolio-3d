import { useId, useState, type FormEvent } from 'react';
import { CalendarDays, Check, CircleAlert, FlaskConical, RotateCcw } from 'lucide-react';
import { checkBooking, demoCars, demoLimits, demoScenarios } from './booking-model';
import './booking-demo.css';

const money = new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0,
});
const dateLabel = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
});
const rangeLabel = (from: string, until: string) =>
    dateLabel.format(new Date(from + 'T00:00:00Z')) +
    ' → ' +
    dateLabel.format(new Date(until + 'T00:00:00Z'));

// B18: Use the exact [pickup, return) boundary shown by the validation result.
const monthDays = Array.from({ length: 30 }, (_, index) =>
    `2027-06-${String(index + 1).padStart(2, '0')}`,
);
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function BookingDemo() {
    const id = useId();
    const [carId, setCarId] = useState<string>(demoCars[0].id);
    const [from, setFrom] = useState<string>(demoScenarios[0].from);
    const [until, setUntil] = useState<string>(demoScenarios[0].until);
    const [result, setResult] = useState<ReturnType<typeof checkBooking> | null>(null);
    const car = demoCars.find((option) => option.id === carId) ?? demoCars[0];

    const showRequest = result !== null && result.kind !== 'invalid';

    function check(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setResult(checkBooking(car, { from, until }));
    }

    return (
        <section className="bd-demo" aria-labelledby={id + '-heading'}>
            <div className="bd-demo__eyebrow"><FlaskConical size={16} aria-hidden="true" /> Interactive case study</div>
            <h2 id={id + '-heading'}>Try a sample booking</h2>
            <p className="bd-demo__intro">
                See what the date check would do before a reservation. Cars, dates and
                prices are fictional. No login or actual reservation is involved.
            </p>

            <div className="bd-demo__grid">
                <form onSubmit={check} noValidate aria-describedby={id + '-range ' + id + '-policy'}>
                    <label htmlFor={id + '-car'}>Sample car</label>
                    <select id={id + '-car'} value={carId} onChange={(event) => {
                        setCarId(event.target.value);
                        setResult(null);
                    }}>
                        {demoCars.map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.label} · {option.className}
                            </option>
                        ))}
                    </select>

                    <div className="bd-demo__dates">
                        <div>
                            <label htmlFor={id + '-from'}>Pickup</label>
                            <input type="date" id={id + '-from'} name="pickup" min={demoLimits.from}
                                max={demoLimits.until} value={from} required onChange={(event) => {
                                    setFrom(event.target.value); setResult(null);
                                }} />
                        </div>
                        <div>
                            <label htmlFor={id + '-until'}>Return</label>
                            <input type="date" id={id + '-until'} name="return" min={demoLimits.from}
                                max={demoLimits.until} value={until} required onChange={(event) => {
                                    setUntil(event.target.value); setResult(null);
                                }} />
                        </div>
                    </div>
                    <p id={id + '-range'} className="bd-demo__note">Sample calendar: June 1–30, 2027.</p>
                    <div className="bd-demo__scenarios" role="group" aria-label="Load an example scenario">
                        {demoScenarios.map((scenario) => (
                            <button key={scenario.label} type="button" onClick={() => {
                                setCarId(demoCars[0].id);
                                setFrom(scenario.from);
                                setUntil(scenario.until);
                                setResult(null);
                            }}>{scenario.label}</button>
                        ))}
                    </div>
                    <p className="bd-demo__note">Choose an example to fill it in, then check availability.</p>
                    <button type="submit" className="bd-demo__submit">
                        <CalendarDays size={17} aria-hidden="true" /> Check availability
                    </button>
                    <button type="button" className="bd-demo__reset" onClick={() => {
                        setCarId(demoCars[0].id);
                        setFrom(demoScenarios[0].from);
                        setUntil(demoScenarios[0].until);
                        setResult(null);
                    }}>
                        <RotateCcw size={15} aria-hidden="true" /> Reset
                    </button>
                </form>

                <div className="bd-demo__context">
                    <h3>Already booked for {car.label}</h3>
                    <ul>
                        {car.bookings.map((booking) => (
                            <li key={booking.from}>{rangeLabel(booking.from, booking.until)}</li>
                        ))}
                    </ul>
                    <p id={id + '-policy'} className="bd-demo__note">
                        In this simulation the return date is not occupied, so another
                        booking can start that day. Same-day returns are not supported.
                    </p>
                    <figure className="bd-demo__calendar">
                        <figcaption>June 2027 · sample calendar</figcaption>
                        <div className="bd-demo__month" aria-hidden="true">
                            {weekdays.map((day, index) => (
                                <span className="bd-demo__day-label" key={'weekday-' + index}>{day}</span>
                            ))}
                            <span />
                            {monthDays.map((date, index) => {
                                const booked = car.bookings.some((booking) =>
                                    booking.from <= date && date < booking.until,
                                );
                                const requested = showRequest && from <= date && date < until;
                                const mark = requested && booked ? 'overlap' : requested ? 'requested' : booked ? 'booked' : 'free';
                                return (
                                    <span key={date + mark} className="bd-demo__day" data-day={date} data-mark={mark}>
                                        {index + 1}
                                    </span>
                                );
                            })}
                        </div>
                        <div className="bd-demo__calendar-legend" aria-hidden="true">
                            <span data-mark="booked">Booked</span>
                            <span data-mark="requested">Requested</span>
                            <span data-mark="overlap">Overlap</span>
                        </div>
                    </figure>
                    <div aria-live="polite" aria-atomic="true" className="bd-demo__live">
                        {result ? (
                            <div className="bd-demo__result" data-kind={result.kind}>
                                {result.kind === 'available' ? <Check size={20} aria-hidden="true" /> : <CircleAlert size={20} aria-hidden="true" />}
                                <div>
                                    {result.kind === 'available' && <>
                                        <strong>Available in this demo</strong>
                                        <p>{result.days} {result.days === 1 ? 'day' : 'days'} × {money.format(car.dailyPkr)} = <b>{money.format(result.totalPkr)}</b> estimated</p>
                                    </>}
                                    {result.kind === 'conflict' && <>
                                        <strong>Dates overlap a sample booking</strong>
                                        <p>Request: {rangeLabel(from, until)}. First conflicting booking: {rangeLabel(result.booking.from, result.booking.until)}. Try a different date or car.</p>
                                    </>}
                                    {result.kind === 'invalid' && <>
                                        <strong>Check your dates</strong>
                                        <p>{result.message}</p>
                                    </>}
                                </div>
                            </div>
                        ) : <p className="bd-demo__note">Your result will appear here.</p>}
                    </div>
                </div>
            </div>
        </section>
    );
}
