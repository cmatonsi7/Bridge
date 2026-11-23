import { z } from 'zod';
import { PROVINCES, SPORTS, type Province, type Sport } from './athlete.js';
import { todayIso } from './listings.js';

/**
 * Community events.
 *
 * Unlike a listing, an event is submitted by somebody who has no SportBridge account at all — a club
 * secretary, an event organiser, a business running a golf day. There is no owner uid to attach it to
 * and no terms acceptance behind it, so an event is its own thing rather than a kind of listing:
 * nobody applies to one, nobody saves one, and every single one is read by staff before anybody else
 * sees it.
 *
 * That review is the only thing standing between an anonymous stranger and a page seen by children,
 * so the stored shape keeps the two halves apart. `EventDoc` is public once approved. The submitter's
 * own contact details live in a separate document that only staff can read, because the person who
 * fills the form is not consenting to having their phone number on the open web.
 */

export const EVENT_CATEGORIES = [
  'Tournament',
  'Golf day',
  'Sports festival',
  'Fun run',
  'Clinic',
  'Community sport',
  'Brand activation',
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_STATUSES = ['pending', 'approved', 'declined'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isRealDate = (v: string) => {
  if (!ISO_DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const date = (label: string) => z.string().refine(isRealDate, `Enter a valid ${label}`);
const optionalDate = (label: string) =>
  z
    .string()
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .refine((v) => v === null || isRealDate(v), `Enter a valid ${label}`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable();

/** Times are optional and only ever displayed, never computed with. */
const optionalTime = z
  .string()
  .trim()
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .refine((v) => v === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), 'Enter a time as HH:MM');

/**
 * Only http(s), and never a `javascript:` or `data:` URL: this string is rendered as a link on a public
 * page, and it arrives from someone we know nothing about.
 */
const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === '' ? null : v))
  .nullable()
  .refine((v) => {
    if (v === null) return true;
    let parsed: URL;
    try {
      parsed = new URL(v);
    } catch {
      return false;
    }
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  }, 'Enter a link starting with https://');

/**
 * What the public form asks for. Shared by the browser and the server, so the two can never disagree
 * about what a valid submission is; the server validates again regardless, because the browser is not
 * a place where rules are enforced.
 */
/** The event itself, as both a submitter and an editor describe it. */
const eventFields = z.object({
  title: z.string().trim().min(3, 'Add the event name').max(120),
  category: z.enum(EVENT_CATEGORIES, { errorMap: () => ({ message: 'Choose a category' }) }),
  sports: z
    .array(z.enum(SPORTS))
    .min(1, 'Choose at least one sport')
    .max(5, 'Choose up to 5 sports')
    .refine((a) => new Set(a).size === a.length, 'Duplicate sport'),
  description: z
    .string()
    .trim()
    .min(20, 'Describe the event in at least 20 characters')
    .max(2000, 'Keep the description under 2000 characters'),
  startDate: date('start date'),
  endDate: optionalDate('end date'),
  startTime: optionalTime,
  venue: z.string().trim().min(2, 'Add the venue').max(120),
  city: z.string().trim().min(2, 'Add a city or town').max(60),
  province: z.enum(PROVINCES, { errorMap: () => ({ message: 'Choose a province' }) }),
  isFree: z.boolean(),
  priceZar: z
    .number({ invalid_type_error: 'Enter a price' })
    .int('Whole rands only')
    .min(1, 'Enter a price above R0')
    .max(1_000_000)
    .nullable(),
  link: optionalUrl,
  organiserName: z.string().trim().min(2, 'Who is organising this?').max(120),
});

/** Rules that hold however the event arrives: by the public form or by a staff edit. */
const withEventRules = <T extends z.ZodTypeAny>(schema: T) =>
  schema
    .refine((e: z.infer<T>) => e.endDate === null || e.endDate >= e.startDate, {
      message: 'The end date cannot be before the start date',
      path: ['endDate'],
    })
    .refine((e: z.infer<T>) => e.isFree || e.priceZar !== null, {
      message: 'Enter a price, or mark the event free',
      path: ['priceZar'],
    });

/**
 * What the public form asks for. Shared by the browser and the server, so the two can never disagree
 * about what a valid submission is; the server validates again regardless, because the browser is not
 * a place where rules are enforced.
 */
export const eventSubmissionSchema = withEventRules(
  eventFields.extend({
    /** Staff-only from here down. */
    submitterName: z.string().trim().min(2, 'Add your name').max(80),
    submitterEmail: z.string().trim().toLowerCase().email('Enter a valid email address').max(160),
    submitterPhone: z
      .string()
      .trim()
      .transform((v) => (v === '' ? null : v.replace(/[\s()-]/g, '')))
      .nullable()
      .refine((v) => v === null || /^\+?\d{9,15}$/.test(v), 'Enter a valid phone number'),
    /** The person has to say they may share these details; we are storing data about a non-user. */
    consent: z.literal(true, {
      errorMap: () => ({ message: 'Please confirm you agree before sending' }),
    }),
  }),
);

export type EventSubmissionInput = z.infer<typeof eventSubmissionSchema>;

/**
 * What staff may change after an event has been sent in: the same public fields, and nothing about
 * the person who sent it. An editor fixes a venue name or trims a description; rewriting who
 * submitted it, or what they consented to, is not an edit.
 */
export const eventEditSchema = withEventRules(eventFields);

export type EventEditInput = z.infer<typeof eventEditSchema>;

/** The public half: what anybody can read once staff have approved it. */
export interface EventDoc {
  title: string;
  category: EventCategory;
  sports: Sport[];
  description: string;
  startDate: string;
  endDate: string | null;
  startTime: string | null;
  venue: string;
  city: string;
  province: Province;
  isFree: boolean;
  priceZar: number | null;
  link: string | null;
  organiserName: string;
  status: EventStatus;
  /** Why staff declined it, shown to the submitter in their email and never published. */
  declineReason: string | null;
  reviewedByUid: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The staff-only half, at events/{id}/private/contact. Never served to the public site. */
export interface EventContactDoc {
  submitterName: string;
  submitterEmail: string;
  submitterPhone: string | null;
  /** Kept to spot a flood from one source; not shown in the dashboard. */
  submittedFromHash: string | null;
}

export type EventWithId = EventDoc & { id: string };

/** An event is over the day after it finishes, so a one-day event is still listed on the day itself. */
export const isUpcomingEvent = (e: Pick<EventDoc, 'startDate' | 'endDate'>, today = todayIso()) =>
  (e.endDate ?? e.startDate) >= today;

export interface EventFilters {
  query?: string;
  sport?: Sport | '';
  province?: Province | '';
  category?: EventCategory | '';
  includePast?: boolean;
}

/** Soonest first, which is the only order that makes sense for something with a date. */
export function filterEvents<T extends EventDoc>(items: T[], f: EventFilters, today = todayIso()): T[] {
  const q = (f.query ?? '').trim().toLowerCase();
  return items
    .filter((e) => f.includePast || isUpcomingEvent(e, today))
    .filter((e) => !f.sport || e.sports.includes(f.sport))
    .filter((e) => !f.province || e.province === f.province)
    .filter((e) => !f.category || e.category === f.category)
    .filter(
      (e) =>
        !q || [e.title, e.organiserName, e.venue, e.city, ...e.sports].join(' ').toLowerCase().includes(q),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
};

/** "16 Dec 2026", or "16–18 Dec 2026" when an event runs across days. */
export function formatEventDates(e: Pick<EventDoc, 'startDate' | 'endDate'>): string {
  if (!e.endDate || e.endDate === e.startDate) return day(e.startDate);
  const [ys, ms] = e.startDate.split('-');
  const [ye, me] = e.endDate.split('-');
  const startDay = Number(e.startDate.slice(8));
  if (ys === ye && ms === me) return `${startDay}–${day(e.endDate)}`;
  if (ys === ye) return `${startDay} ${MONTHS[Number(ms) - 1]} – ${day(e.endDate)}`;
  return `${day(e.startDate)} – ${day(e.endDate)}`;
}

export const formatEventPrice = (e: Pick<EventDoc, 'isFree' | 'priceZar'>) =>
  e.isFree || e.priceZar == null ? 'Free' : `R${e.priceZar.toLocaleString('en-ZA')}`;

/** Splits a validated submission into the public document and the staff-only contact record. */
export function splitSubmission(
  input: EventSubmissionInput,
  now: string,
): { event: EventDoc; contact: Omit<EventContactDoc, 'submittedFromHash'> } {
  return {
    event: {
      title: input.title,
      category: input.category,
      sports: input.sports,
      description: input.description,
      startDate: input.startDate,
      endDate: input.endDate,
      startTime: input.startTime,
      venue: input.venue,
      city: input.city,
      province: input.province,
      isFree: input.isFree,
      priceZar: input.isFree ? null : input.priceZar,
      link: input.link,
      organiserName: input.organiserName,
      status: 'pending',
      declineReason: null,
      reviewedByUid: null,
      reviewedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    contact: {
      submitterName: input.submitterName,
      submitterEmail: input.submitterEmail,
      submitterPhone: input.submitterPhone,
    },
  };
}
