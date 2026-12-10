import { useId, useState } from 'react';

import './case-lessons.css';

function SampleLabel({ children }: { children: string }) {
    return <p className="n10-muted n10-lesson-sample"><strong>Sample scenario.</strong> {children}</p>;
}

function PrestigeTimeline() {
    const id = useId();
    const [pickup, setPickup] = useState(8);
    const days = Array.from({ length: 12 }, (_, i) => i + 6);
    const reservedStart = 10;
    const reservedEnd = 13;
    const dropoff = pickup + 3;
    const conflict = pickup < reservedEnd && reservedStart < dropoff;
    const backToBack = dropoff === reservedStart || pickup === reservedEnd;

    return (
        <div className="n10-card n10-depth">
            <SampleLabel>Fictional Aurora GT calendar, June 2027. This does not check live availability or create a reservation.</SampleLabel>
            <p>The existing sample booking is June 10 to 13. June 13 is its return day and is not occupied by that booking.</p>
            <label htmlFor={id}>Move the June pickup date <strong>{pickup}</strong></label>
            <input
                className="n10-lesson-range"
                id={id}
                type="range"
                min="6"
                max="15"
                value={pickup}
                aria-valuetext={`June ${pickup}, 2027`}
                aria-describedby={id + '-hint'}
                onChange={(event) => setPickup(Number(event.currentTarget.value))}
            />
            <p id={id + '-hint'} className="n10-muted">Use the arrow keys on the slider or drag it. The return date stays three days after pickup.</p>
            <div className="n10-lesson-calendar" aria-hidden="true">
                {days.map((day) => {
                    const taken = day >= reservedStart && day < reservedEnd;
                    const chosen = day >= pickup && day < dropoff;
                    return <span key={day} data-timeline-state={taken && chosen ? 'overlap' : taken ? 'reserved' : chosen ? 'selected' : 'open'}>{day}</span>;
                })}
            </div>
            <ul className="n10-lesson-legend" aria-label="Calendar legend">
                <li data-swatch="reserved">Sample booking (B)</li><li data-swatch="selected">Your dates (Y)</li><li data-swatch="overlap">Overlap (!)</li>
            </ul>
            <p className="n10-lesson-outcome" role="status">
                <strong>June {pickup} to {dropoff}: {conflict ? 'Overlap' : backToBack ? 'Available, back-to-back' : 'Available'}.</strong>{' '}
                {conflict
                    ? 'This overlaps a reserved day. Move the pickup date to use open dates.'
                    : backToBack
                        ? 'The date ranges touch, but no occupied day is shared.'
                        : 'None of the three occupied days is shared with the sample booking.'}
            </p>
        </div>
    );
}

const checkoutOptions = { '10': '10:00', '11': '11:00', '12': '12:00' } as const;
const arrivalOptions = { '780': '13:00', '810': '13:30', '840': '14:00' } as const;

function StayvoraTurnover() {
    const checkoutId = useId();
    const arrivalId = useId();
    const [checkout, setCheckout] = useState('11');
    const [arrival, setArrival] = useState('810');
    const [inspection, setInspection] = useState(true);
    const [stage, setStage] = useState(0);
    const [room, selectRoom] = useState('204');
    const stageNames = ['Checkout', 'Preparation', 'Arrival'] as const;
    const preparation = 90 + (inspection ? 30 : 0);
    const available = Number(arrival) - Number(checkout) * 60;
    const margin = available - preparation;
    const roomId = checkoutId + '-room';
    const roomCard = [
        `Previous guest leaves room ${room} at ${checkoutOptions[checkout as keyof typeof checkoutOptions]} in the example.`,
        `Room ${room} needs 90 minutes of cleaning${inspection ? ' and a 30-minute quality check' : ''} before the next guest.`,
        margin < 0 ? `Room ${room} is not ready by the requested arrival. Offer a later slot or a different ready room.`
            : `Room ${room} can be assigned at ${arrivalOptions[arrival as keyof typeof arrivalOptions]} in this exercise.`,
    ];

    return (
        <div className="n10-card n10-depth">
            <SampleLabel>Fictional rooms. Cleaning takes 90 minutes in this exercise. A quality check adds 30 minutes. No hotel policy or live room data is implied.</SampleLabel>
            <div className="n10-grid n10-lesson-inputs">
                <div>
                    <label htmlFor={roomId}>Choose a sample room</label>
                    <select id={roomId} value={room} onChange={(event) => { selectRoom(event.target.value); setStage(0); }}>
                        <option value="204">Room 204</option>
                        <option value="312">Room 312</option>
                    </select>
                </div>
                <div>
                    <label htmlFor={checkoutId}>Previous guest checkout</label>
                    <select id={checkoutId} value={checkout} onChange={(event) => setCheckout(event.target.value)}>
                        {Object.entries(checkoutOptions).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor={arrivalId}>Next guest arrival</label>
                    <select id={arrivalId} value={arrival} onChange={(event) => setArrival(event.target.value)}>
                        {Object.entries(arrivalOptions).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                </div>
                <label className="n10-lesson-toggle"><input type="checkbox" checked={inspection} onChange={(event) => setInspection(event.target.checked)} /> Include quality check</label>
            </div>
            <div className="n10-tabs" role="group" aria-label="Room turnover stage">
                {stageNames.map((name, index) => (
                    <button className="n10-button" type="button" key={name} aria-pressed={stage === index} onClick={() => setStage(index)}>{index + 1}. {name}</button>
                ))}
            </div>
            <div className="n10-lesson-stage-shell" aria-live="polite" aria-atomic="true">
                <div key={room + '-' + stage} className="n10-card n10-lesson-stage-card n10-lesson-update" data-stage={stage}>
                    <h3>Room {room}: {stageNames[stage]}</h3>
                    <p>{roomCard[stage]}</p>
                </div>
            </div>
            <p className="n10-lesson-outcome" role="status">
                <strong>{margin < 0 ? 'Turnover conflict' : margin === 0 ? 'Ready at arrival, no buffer' : 'Room ready before arrival'}.</strong>{' '}
                {available} minutes available; {preparation} needed.{' '}
                {margin < 0
                    ? `The room is ${-margin} minutes short. In the sample, offer a later check-in or assign a ready room.`
                    : margin === 0 ? 'A slip in the schedule would delay check-in.' : `There is a ${margin}-minute buffer.`}
            </p>
        </div>
    );
}

const hospitalJourney = [
    ['Request', 'A fictional visitor submits an appointment request. At this point the request is not yet a confirmed appointment.'],
    ['Review', 'In the example, an authorized staff member reviews the request against the doctor’s schedule and checks for conflicts.'],
    ['Visit record', 'After a fictional visit, an authorized staff member records that the visit took place. The clinical record stays in the protected workspace.'],
    ['Billing', 'The billing workspace records an example invoice. This lesson neither charges a payment nor displays real patient data.'],
] as const;

function MedivoraJourney() {
    const [step, select] = useState(0);
    const [schedule, setSchedule] = useState<'open' | 'conflict'>('open');
    return (
        <div className="n10-card n10-depth">
            <SampleLabel>Fictional visitor “Patient A”. This walkthrough models published appointment, role access, and billing features. It does not make medical decisions or open a real record.</SampleLabel>
            <div className="n10-tabs" role="group" aria-label="Patient administration journey">
                {hospitalJourney.map(([title], index) => (
                    <button className="n10-button" type="button" key={title} aria-pressed={step === index} onClick={() => select(index)}>
                        {index + 1}. {title}
                    </button>
                ))}
            </div>
            <div className="n10-lesson-outcome" aria-live="polite" aria-atomic="true">
                <div className="n10-lesson-update" key={step + '-' + schedule}>
                    <h3>{hospitalJourney[step][0]}</h3>
                    <p>{hospitalJourney[step][1]}</p>
                    {step === 1 && (
                        <p><strong>{schedule === 'open' ? 'Open slot:' : 'Scheduling conflict:'}</strong> {schedule === 'open' ? 'The staff member can confirm the sample appointment.' : 'Keep the request pending and offer an alternate slot.'}</p>
                    )}
                </div>
            </div>
            {step === 1 && (
                <div className="n10-tabs" role="group" aria-label="Sample schedule outcome">
                    <button className="n10-button" type="button" aria-pressed={schedule === 'open'} onClick={() => setSchedule('open')}>Open slot</button>
                    <button className="n10-button" type="button" aria-pressed={schedule === 'conflict'} onClick={() => setSchedule('conflict')}>Conflict</button>
                </div>
            )}
        </div>
    );
}

const quizChoices = [
    { answer: '3', correct: true, topic: 'Apply the rule', task: 'Try comparing two expressions that differ only in parentheses. The grouping changes which operation happens first.' },
    { answer: '5', correct: false, topic: 'Check the operands', task: 'The multiplication is 2 × 0 = 0. Work out that part before deciding what to add.' },
    { answer: '0', correct: false, topic: 'Check precedence', task: 'Multiplication binds before addition. Rewrite the expression as 3 + (2 × 0), not (3 + 2) × 0.' },
] as const;

function QuizoraBranches() {
    const [choice, choose] = useState<number | null>(null);
    const [practice, setPractice] = useState(false);
    const branch = choice === null ? null : quizChoices[choice];

    return (
        <div className="n10-card n10-depth">
            <SampleLabel>A standalone practice lesson inspired by Quizora. It is not the production grading or difficulty algorithm and does not save scores.</SampleLabel>
            <p><strong>What is the value of 3 + 2 × 0?</strong></p>
            <div className="n10-tabs" role="group" aria-label="Answer choices">
                {quizChoices.map(({ answer }, index) => (
                    <button className="n10-button" type="button" key={answer} aria-pressed={choice === index} onClick={() => { choose(index); setPractice(false); }}>
                        {answer}
                    </button>
                ))}
            </div>
            <div className="n10-lesson-outcome" aria-live="polite" aria-atomic="true">
                {branch ? (
                    <div className="n10-lesson-update" key={choice}>
                        <h3>{branch.correct ? 'Correct' : 'Not quite'}: {branch.topic}</h3>
                        <p>{branch.task}</p>
                        {practice && <p><strong>Next exercise:</strong> {choice === 0 ? 'Evaluate (3 + 2) × 0 and explain why it is different.' : choice === 1 ? 'Calculate 4 × 0 on its own, then add 9.' : 'Add parentheses to 6 + 2 × 3 to show which operation happens first.'}</p>}
                    </div>
                ) : <p>Choose an answer. Each answer opens a different practice path.</p>}
            </div>
            {branch && <button className="n10-button" type="button" aria-expanded={practice} onClick={() => setPractice((shown) => !shown)}>{practice ? 'Hide follow-up exercise' : 'Show follow-up exercise'}</button>}
        </div>
    );
}

const carSlugs = new Set(['prestige-exotic-car-rental', 'burhan-car-rental', 'car-rental-ai', 'car-rental']);
const hotelSlugs = new Set(['stayvora', 'stayvora-hms', 'stayvora-hotel-management', 'hotel-room-management-system']);

const quizSlugs = new Set(['quizora-ai', 'advanced-javascript-quiz-app']);
const lessonDetails = [
    { number: '03', title: 'Move the booking timeline', matches: (slug: string) => carSlugs.has(slug), Lesson: PrestigeTimeline },
    { number: '04', title: 'Plan a room turnover', matches: (slug: string) => hotelSlugs.has(slug), Lesson: StayvoraTurnover },
    { number: '05', title: 'Follow a sample patient journey', matches: (slug: string) => slug === 'medivora-hms', Lesson: MedivoraJourney },
    { number: '06', title: 'Try adaptive practice branches', matches: (slug: string) => quizSlugs.has(slug), Lesson: QuizoraBranches },
];

export function caseLessonDetails(slug: string): { number: string; title: string } | undefined {
    const detail = lessonDetails.find(({ matches }) => matches(slug));
    return detail && { number: detail.number, title: detail.title };
}

export function CaseLesson({ slug }: { slug: string }) {
    const Lesson = lessonDetails.find(({ matches }) => matches(slug))?.Lesson;
    return Lesson ? <Lesson /> : null;
}

const systemModes = [
    {
        name: 'Happy path',
        steps: [
            ['Receive request', 'Submit an example booking request with all required dates.'],
            ['Check availability', 'Verify that a sample resource is open for the full requested interval.'],
            ['Confirm result', 'Show the resulting sample confirmation after a successful write.'],
        ],
    },
    {
        name: 'Validation',
        steps: [
            ['Receive request', 'The sample form submits a return date before the pickup date.'],
            ['Reject invalid dates', 'Validation catches the invalid range before availability or save. No example reservation is recorded.'],
            ['Correct and retry', 'Keep the other values and ask for a return date after pickup.'],
        ],
    },
    {
        name: 'Recovery',
        steps: [
            ['Start to save', 'The validated sample request begins its save step.'],
            ['Handle interruption', 'Simulate a failure during the write. Do not report success or leave a partial example booking.'],
            ['Recover safely', 'Check for an existing result before retrying; offer review if the outcome stays uncertain.'],
        ],
    },
] as const;

export function SystemStates() {
    const [mode, setMode] = useState(0);
    const [step, setStep] = useState(0);
    const detailId = useId();
    const current = systemModes[mode];
    const [title, description] = current.steps[step];

    return (
        <div className="n10-card">
            <SampleLabel>Illustrative state machine. These steps are not live logs, production incidents, or performance readings.</SampleLabel>
            <div className="n10-tabs" role="group" aria-label="Example request path">
                {systemModes.map(({ name }, index) => (
                    <button type="button" key={name} className="n10-button" aria-pressed={mode === index} onClick={() => { setMode(index); setStep(0); }}>{name}</button>
                ))}
            </div>
            <ol className="n10-lesson-system-flow" aria-label={`${current.name} example steps`}>
                {current.steps.map(([name], index) => (
                    <li className="n10-depth" key={name}>
                        <button type="button" className="n10-button" aria-pressed={step === index} aria-controls={detailId} onClick={() => setStep(index)}>
                            <span className="n10-lesson-step-number">0{index + 1}</span>{name}
                        </button>
                    </li>
                ))}
            </ol>
            <div id={detailId} className="n10-lesson-outcome" aria-live="polite" aria-atomic="true">
                <div className="n10-lesson-update" key={mode + '-' + step}>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </div>
            </div>
        </div>
    );
}
