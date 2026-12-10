export const demoLimits = {
    from: '2027-06-01',
    until: '2027-06-30',
} as const;

export type DateRange = Readonly<{ from: string; until: string }>;

export type DemoCar = Readonly<{
    id: string;
    label: string;
    className: string;
    dailyPkr: number;
    bookings: readonly DateRange[];
}>;

export const demoCars = [
    {
        id: 'aurora-gt',
        label: 'Aurora GT',
        className: 'Sport coupé',
        dailyPkr: 12_000,
        bookings: [
            { from: '2027-06-10', until: '2027-06-13' },
            { from: '2027-06-20', until: '2027-06-22' },
        ],
    },
    {
        id: 'atlas-lx',
        label: 'Atlas LX',
        className: 'Touring SUV',
        dailyPkr: 9_500,
        bookings: [{ from: '2027-06-15', until: '2027-06-18' }],
    },
] as const satisfies readonly DemoCar[];

export const demoScenarios = [
    { label: 'Available', from: '2027-06-05', until: '2027-06-08' },
    { label: 'Overlapping', from: '2027-06-12', until: '2027-06-15' },
    { label: 'Back-to-back', from: '2027-06-13', until: '2027-06-16' },
    { label: 'Invalid dates', from: '2027-06-13', until: '2027-06-13' },
] as const;

type Availability =
    | { kind: 'invalid'; message: string }
    | { kind: 'conflict'; booking: DateRange }
    | { kind: 'available'; days: number; totalPkr: number };

const millisecondsPerDay = 86_400_000;

function toUtcDay(date: string): number | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const timestamp = Date.parse(date + 'T00:00:00Z');
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
        return null;
    }
    return timestamp / millisecondsPerDay;
}

export function checkBooking(car: DemoCar, requested: DateRange): Availability {
    const from = toUtcDay(requested.from);
    const until = toUtcDay(requested.until);
    if (from === null || until === null) {
        return { kind: 'invalid', message: 'Enter a valid pickup date and return date.' };
    }
    if ([requested.from, requested.until].some((date) => date < demoLimits.from || date > demoLimits.until)) {
        return { kind: 'invalid', message: 'Use dates between June 1 and June 30, 2027 for this demo.' };
    }
    if (until <= from) {
        return { kind: 'invalid', message: 'The return date must be after the pickup date.' };
    }

    // Half-open intervals [pickup, return): the return day is not occupied.
    const booking = car.bookings.find(
        (existing) => requested.from < existing.until && existing.from < requested.until,
    );
    if (booking) return { kind: 'conflict', booking };

    const days = until - from;
    return { kind: 'available', days, totalPkr: days * car.dailyPkr };
}
