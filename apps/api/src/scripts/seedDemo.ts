/**
 * Seeds a golf-focused demonstration data set: two golfers (one adult, one 15-year-old with a
 * confirmed parent), a golf coach/mentor, two organisations, live golf listings, applications in
 * different states, an accepted coach connection with a conversation, a pending request waiting on a
 * parent, and one sponsorship request with an offer on it.
 *
 * Everything it writes uses fixed, recognisable ids ("demo..." prefixes and the demo accounts' own
 * uids), so --reset removes exactly what was seeded and nothing else.
 *
 *   npm run seed:demo -w apps/api              # create or refresh the demo data
 *   npm run seed:demo -w apps/api -- --reset   # remove it again
 *
 * Accounts all share one password (DEMO_PASSWORD below) and are created already email-verified, so
 * there is nothing to click through mid-demonstration. Change the names and emails in PEOPLE to
 * match the people in the room before a live session.
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import {
  CURRENT_TERMS_VERSION,
  applicationId,
  connectionId,
  offerId,
  threadIdFor,
} from '@sportbridge/shared';
import { loadEnv } from '../config/env.js';
import { initFirebaseAdmin } from '../config/firebaseAdmin.js';

/** One password for every demo account. Not a real user's password; never reuse it elsewhere. */
const DEMO_PASSWORD = 'SportBridgeDemo2026!';

const now = new Date();
const iso = (d: Date = now) => d.toISOString();
/** An ISO date (YYYY-MM-DD) a number of days from today; negative looks backwards. */
const dateIn = (days: number) => {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
/** An ISO timestamp a number of hours ago, so the demo data has a plausible history. */
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();
/** A date of birth that makes somebody exactly this age today. */
const dobForAge = (age: number) => {
  const d = new Date(now);
  d.setUTCFullYear(d.getUTCFullYear() - age);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

// ---------------------------------------------------------------------------
// The cast. Edit the names, emails and mobiles here before a live session.
// ---------------------------------------------------------------------------

const PEOPLE = {
  coach: {
    email: 'demo.coach@sportbridge.test',
    firstName: 'Rodney',
    surname: 'Daniels',
    mobile: '+27821110001',
    age: 44,
  },
  athlete: {
    email: 'demo.golfer@sportbridge.test',
    firstName: 'Luthando',
    surname: 'Mpeta',
    mobile: '+27821110002',
    age: 19,
  },
  juniorAthlete: {
    email: 'demo.junior@sportbridge.test',
    firstName: 'Kyle',
    surname: 'Petersen',
    mobile: '+27821110003',
    age: 15,
  },
  guardian: {
    email: 'demo.parent@sportbridge.test',
    firstName: 'Ayesha',
    surname: 'Petersen',
    mobile: '+27821110004',
    age: 41,
  },
  unionOwner: {
    email: 'demo.union@sportbridge.test',
    firstName: 'Marcelle',
    surname: 'Adams',
    mobile: '+27821110005',
  },
  academyOwner: {
    email: 'demo.academy@sportbridge.test',
    firstName: 'Johan',
    surname: 'Botha',
    mobile: '+27821110006',
  },
} as const;

type PersonKey = keyof typeof PEOPLE;

/** Fixed document ids, so a reset is exact. Listing ids stay alphanumeric: the apply route requires it. */
const ORG_UNION = 'demoOrgWesternCapeGolf';
const ORG_ACADEMY = 'demoOrgAtlanticBeachGolf';
const LISTING_TALENT_ID = 'demoGolfTalentIdDay';
const LISTING_SQUAD_TRIALS = 'demoGolfSquadTrials';
const LISTING_ACADEMY_TERM = 'demoGolfAcademyTerm';
const LISTING_BURSARY = 'demoGolfBursary';
const LISTING_NOMADS = 'demoGolfNomadsQualifier';
const LISTING_CLOSED = 'demoGolfWinterSeries';
const LISTING_DRAFT = 'demoGolfJuniorOpenDraft';
const GUARDIAN_LINK = 'demoGuardianLinkPetersen';
const SPONSORSHIP = 'demoGolfSponsorshipRequest';

/**
 * A wider set of organisations, listings and listed people across other sports and provinces.
 *
 * The golf cast above is the story walked through in a demonstration; this is the backdrop that
 * makes Opportunities, Programmes and the Talent Directory look like a working platform rather
 * than a page with two cards on it. These are organisations and listings only, plus directory
 * entries that point at them: no accounts, no applications, no messages.
 */
const SHOWCASE_ORGS = [
  {
    id: 'demoOrgCapeTownSchoolsRugby',
    contactEmail: 'demo.ctschoolsrugby@sportbridge.test',
    contactPhone: '+27215550201',
    website: 'https://example.org/ct-schools-rugby',
    ageGroups: ['Under 13', 'Under 16', 'Under 19'],
    description:
      'Schools rugby across the Cape metro. We run the inter-schools leagues, select metro sides at ' +
      'every age group, and host coaching clinics for school staff through the season.',
    name: 'Cape Town Schools Rugby Union',
    orgType: 'federation',
    sports: ['Rugby'],
    province: 'Western Cape',
    city: 'Cape Town',
    headline: 'Schools rugby across the Cape metro: leagues, trials and provincial weeks.',
    tags: ['Trials', 'Teams & Leagues', 'Coaching Clinics'],
    verified: true,
  },
  {
    id: 'demoOrgSowetoFootballAcademy',
    contactEmail: 'demo.sowetofootball@sportbridge.test',
    contactPhone: '+27115550202',
    website: 'https://example.org/soweto-football',
    ageGroups: ['Under 13', 'Under 16', 'Under 19'],
    description:
      'A free community football academy running weekday training for boys and girls from eleven ' +
      'upwards, with holiday camps in every school break and transport from four points in Soweto.',
    name: 'Soweto Football Academy',
    orgType: 'academy',
    sports: ['Football'],
    province: 'Gauteng',
    city: 'Soweto',
    headline: 'A free community football academy running weekday training for boys and girls.',
    tags: ['Academy Programmes', 'Holiday Camps', 'Trials'],
    verified: true,
  },
  {
    id: 'demoOrgKZNAquatics',
    contactEmail: 'demo.kznaquatics@sportbridge.test',
    contactPhone: '+27315550203',
    website: 'https://example.org/kzn-aquatics',
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    description:
      'The provincial swimming body for KwaZulu-Natal. We sanction meets, select and manage the ' +
      'provincial squads, and run a bursary for swimmers who need help with pool and club fees.',
    name: 'KwaZulu-Natal Aquatics',
    orgType: 'federation',
    sports: ['Swimming'],
    province: 'KwaZulu-Natal',
    city: 'Durban',
    headline: 'The provincial swimming body for KwaZulu-Natal.',
    tags: ['Trials', 'Teams & Leagues', 'Scholarships & Bursaries'],
    verified: true,
  },
  {
    id: 'demoOrgEasternCapeAthletics',
    contactEmail: 'demo.ecathletics@sportbridge.test',
    contactPhone: '+27415550204',
    website: 'https://example.org/ec-athletics',
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    description:
      'Track and field development across the Eastern Cape, from open talent days in the townships ' +
      'to squad training blocks for runners, jumpers and throwers heading for national meets.',
    name: 'Eastern Cape Athletics',
    orgType: 'federation',
    sports: ['Athletics'],
    province: 'Eastern Cape',
    city: 'Gqeberha',
    headline: 'Track and field development across the Eastern Cape.',
    tags: ['Trials', 'Coaching Clinics', 'Academy Programmes'],
    verified: true,
  },
  {
    id: 'demoOrgPretoriaNetballClub',
    contactEmail: 'demo.pretorianetball@sportbridge.test',
    contactPhone: '+27125550205',
    website: 'https://example.org/pretoria-netball',
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    description:
      'A community netball club fielding sides from under-12 to senior in the Tshwane league, with ' +
      'skills camps for younger players in the school holidays.',
    name: 'Pretoria Netball Club',
    orgType: 'club',
    sports: ['Netball'],
    province: 'Gauteng',
    city: 'Pretoria',
    headline: 'A community netball club fielding sides from under-12 to senior.',
    tags: ['Teams & Leagues', 'Trials', 'Holiday Camps'],
    verified: false,
  },
  {
    id: 'demoOrgBolandCricket',
    contactEmail: 'demo.bolandcricket@sportbridge.test',
    contactPhone: '+27215550206',
    website: 'https://example.org/boland-cricket',
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    description:
      'Cricket in the Boland region, from school level to the senior provincial side. We run a ' +
      'season-long academy and place one scholarship player a year at a partner high school.',
    name: 'Boland Cricket',
    orgType: 'federation',
    sports: ['Cricket'],
    province: 'Western Cape',
    city: 'Paarl',
    headline: 'Cricket in the Boland region, from school level to the senior provincial side.',
    tags: ['Trials', 'Academy Programmes', 'Scholarships & Bursaries'],
    verified: true,
  },
] as const;

const SHOWCASE_LISTINGS = [
  {
    id: 'demoShowRugbyCraven',
    org: 'demoOrgCapeTownSchoolsRugby',
    kind: 'opportunity',
    type: 'Trial',
    title: 'Western Province Under-16 Rugby Trials',
    description:
      'Open trials for the Western Province under-16 side. Two sessions of skills and contact work ' +
      'followed by full-contact games in front of the provincial selectors. Players must be registered ' +
      'with a school or club side and bring their own boots, gumguard and headgear. Medics are on site ' +
      'for both sessions and parents are welcome to watch from the stands.',
    sports: ['Rugby'],
    province: 'Western Cape',
    city: 'Cape Town',
    ageMin: 14,
    ageMax: 16,
    inDays: 11,
    startIn: 24,
    endIn: 25,
    isFree: true,
    priceZar: null,
    inclusions: ['Certificate'],
  },
  {
    id: 'demoShowFootballOpenDay',
    org: 'demoOrgSowetoFootballAcademy',
    kind: 'opportunity',
    type: 'Talent ID',
    title: 'Soweto Football Academy Open Day',
    description:
      'A free open day for boys and girls aged 11 to 17 who want a place in the academy. Small-sided ' +
      'games watched by the academy coaches, followed by a short fitness and technical assessment. ' +
      'Players offered a place train three afternoons a week during term. Boots are useful but not ' +
      'required; the academy has a stock of spares in most sizes.',
    sports: ['Football'],
    province: 'Gauteng',
    city: 'Soweto',
    ageMin: 11,
    ageMax: 17,
    inDays: 5,
    startIn: 13,
    endIn: 13,
    isFree: true,
    priceZar: null,
    inclusions: ['Transport', 'Meals'],
  },
  {
    id: 'demoShowFootballHolidayCamp',
    org: 'demoOrgSowetoFootballAcademy',
    kind: 'programme',
    type: 'Programme',
    title: 'December Football Holiday Camp',
    description:
      'A five-day holiday camp over the December break, running from eight in the morning to one in ' +
      'the afternoon. Mornings are technical work in small groups by age; afternoons are tournament ' +
      'play. A hot lunch is included every day and transport runs from four pick-up points across ' +
      'Soweto. Places are limited to sixty players.',
    sports: ['Football'],
    province: 'Gauteng',
    city: 'Soweto',
    ageMin: 8,
    ageMax: 14,
    inDays: 3,
    startIn: 16,
    endIn: 20,
    isFree: false,
    priceZar: 450,
    inclusions: ['Meals', 'Kit', 'Transport'],
  },
  {
    id: 'demoShowSwimProvincialTrials',
    org: 'demoOrgKZNAquatics',
    kind: 'opportunity',
    type: 'Trial',
    title: 'KZN Provincial Swimming Trials',
    description:
      'Qualifying gala for the provincial squad across all four strokes. Swimmers must have a time ' +
      'recorded at a sanctioned meet within the last twelve months and be registered with a club. ' +
      'Heats run in the morning and finals in the late afternoon. Squad selections are published ' +
      'within a week of the gala.',
    sports: ['Swimming'],
    province: 'KwaZulu-Natal',
    city: 'Durban',
    ageMin: 13,
    ageMax: 19,
    inDays: 22,
    startIn: 35,
    endIn: 36,
    isFree: false,
    priceZar: 180,
    inclusions: [],
  },
  {
    id: 'demoShowSwimBursary',
    org: 'demoOrgKZNAquatics',
    kind: 'opportunity',
    type: 'Bursary',
    title: 'Learn-to-Swim Coaching Bursary',
    description:
      'Covers pool fees, club membership and squad coaching for a year, for swimmers aged 10 to 16 ' +
      'who are already training and need help to keep going. Assessed on commitment, attendance and ' +
      'genuine need rather than times alone. A short motivation from the swimmer and a note from a ' +
      'coach or teacher are required.',
    sports: ['Swimming'],
    province: 'KwaZulu-Natal',
    city: 'Pietermaritzburg',
    ageMin: 10,
    ageMax: 16,
    inDays: 31,
    startIn: null,
    endIn: null,
    isFree: true,
    priceZar: null,
    inclusions: [],
  },
  {
    id: 'demoShowAthleticsTrackDay',
    org: 'demoOrgEasternCapeAthletics',
    kind: 'opportunity',
    type: 'Talent ID',
    title: 'Eastern Cape Track and Field Talent Day',
    description:
      'An open assessment across sprints, middle distance, jumps and throws. Athletes are timed and ' +
      'measured in their chosen events by provincial coaches, with written feedback sent to everyone ' +
      'who takes part. No club registration is needed. Spikes are useful for the track events but ' +
      'trainers are fine.',
    sports: ['Athletics'],
    province: 'Eastern Cape',
    city: 'Gqeberha',
    ageMin: 12,
    ageMax: 18,
    inDays: 8,
    startIn: 19,
    endIn: 19,
    isFree: true,
    priceZar: null,
    inclusions: ['Certificate'],
  },
  {
    id: 'demoShowAthleticsSquad',
    org: 'demoOrgEasternCapeAthletics',
    kind: 'programme',
    type: 'Programme',
    title: 'Middle Distance Squad — Summer Block',
    description:
      'A twelve-week training block for 800m and 1500m runners, three supervised sessions a week on ' +
      'the track plus a long run set each weekend. Includes a strength session in the gym, race ' +
      'planning and entry to three regional meets over the block. Runners need a season best or a ' +
      'school time to join.',
    sports: ['Athletics'],
    province: 'Eastern Cape',
    city: 'Gqeberha',
    ageMin: 14,
    ageMax: 20,
    inDays: 15,
    startIn: 25,
    endIn: 109,
    isFree: false,
    priceZar: 980,
    inclusions: ['Kit'],
  },
  {
    id: 'demoShowNetballTrials',
    org: 'demoOrgPretoriaNetballClub',
    kind: 'opportunity',
    type: 'Trial',
    title: 'Pretoria Netball Club Senior Trials',
    description:
      'Trials for the club senior and under-19 sides for the coming league season. Players run ' +
      'through positional drills and then play three short matches so the coaches can see them in ' +
      'each position they can cover. Bring takkies with good grip and a water bottle. Club fees are ' +
      'payable only once a place is accepted.',
    sports: ['Netball'],
    province: 'Gauteng',
    city: 'Pretoria',
    ageMin: 16,
    ageMax: 35,
    inDays: 6,
    startIn: 14,
    endIn: 14,
    isFree: true,
    priceZar: null,
    inclusions: [],
  },
  {
    id: 'demoShowNetballCamp',
    org: 'demoOrgPretoriaNetballClub',
    kind: 'programme',
    type: 'Programme',
    title: 'Junior Netball Skills Camp',
    description:
      'Three days of shooting, footwork and defence for younger players, in groups of no more than ' +
      'ten. Each group stays with the same coach for the whole camp so the feedback carries across ' +
      'the days. Ends with a round robin on the last afternoon that parents are welcome to watch.',
    sports: ['Netball'],
    province: 'Gauteng',
    city: 'Pretoria',
    ageMin: 9,
    ageMax: 13,
    inDays: 19,
    startIn: 29,
    endIn: 31,
    isFree: false,
    priceZar: 620,
    inclusions: ['Kit', 'Meals', 'Certificate'],
  },
  {
    id: 'demoShowCricketAcademy',
    org: 'demoOrgBolandCricket',
    kind: 'programme',
    type: 'Programme',
    title: 'Boland Cricket Academy — Season Intake',
    description:
      'A season-long academy place for batters, bowlers and keepers aged 15 to 19. Two skills ' +
      'sessions and one strength session a week, video analysis once a month, and selection for the ' +
      'academy side in the regional league. Players are assessed at a trial before places are ' +
      'confirmed, and the fee can be paid in three instalments.',
    sports: ['Cricket'],
    province: 'Western Cape',
    city: 'Paarl',
    ageMin: 15,
    ageMax: 19,
    inDays: 27,
    startIn: 40,
    endIn: 220,
    isFree: false,
    priceZar: 2400,
    inclusions: ['Kit', 'Equipment'],
  },
  {
    id: 'demoShowCricketBursary',
    org: 'demoOrgBolandCricket',
    kind: 'opportunity',
    type: 'Scholarship',
    title: 'Boland Schools Cricket Scholarship',
    description:
      'A scholarship placing one player a year at a partner high school in the Boland with fees, ' +
      'boarding and cricket kit covered. Open to players in Grade 7 or 8 who are already playing ' +
      'representative cricket. Shortlisted players attend an assessment day and an interview with ' +
      'the school and the union together.',
    sports: ['Cricket'],
    province: 'Western Cape',
    city: 'Paarl',
    ageMin: 12,
    ageMax: 15,
    inDays: 2,
    startIn: null,
    endIn: null,
    isFree: true,
    priceZar: null,
    inclusions: [],
  },
  {
    id: 'demoShowRugbyClinic',
    org: 'demoOrgCapeTownSchoolsRugby',
    kind: 'programme',
    type: 'Programme',
    title: 'Schools Rugby Coaching Clinic',
    description:
      'A one-day clinic for school coaches and senior players who help run training. Covers safe ' +
      'contact, scrum technique and session planning, led by two union coaches. Counts towards the ' +
      'union coaching record and includes a printed set of session plans for the season.',
    sports: ['Rugby'],
    province: 'Western Cape',
    city: 'Stellenbosch',
    ageMin: 16,
    ageMax: 60,
    inDays: 13,
    startIn: 21,
    endIn: 21,
    isFree: false,
    priceZar: 350,
    inclusions: ['Meals', 'Certificate'],
  },
] as const;

const SHOWCASE_PEOPLE = [
  {
    uid: 'demoShowPersonNaledi',
    role: 'coach',
    displayName: 'Naledi Khumalo',
    sports: ['Netball'],
    province: 'Gauteng',
    city: 'Pretoria',
    headline: 'Club level · Pretoria Netball Club · 12 years coaching',
    tags: ['Youth Development', 'Shooting', 'Team Culture'],
  },
  {
    uid: 'demoShowPersonSipho',
    role: 'coach',
    displayName: 'Sipho Dlamini',
    sports: ['Football'],
    province: 'Gauteng',
    city: 'Soweto',
    headline: 'Academy head coach · CAF C Licence',
    tags: ['Talent Identification', 'Technical Skills', 'Youth Development'],
  },
  {
    uid: 'demoShowPersonAnneke',
    role: 'coach',
    displayName: 'Anneke van Wyk',
    sports: ['Swimming'],
    province: 'KwaZulu-Natal',
    city: 'Durban',
    headline: 'Provincial squad coach · Distance and open water',
    tags: ['Strength & Conditioning', 'Race Strategy', 'Mental Performance'],
  },
  {
    uid: 'demoShowPersonThabo',
    role: 'athlete',
    displayName: 'Thabo Nkosi',
    sports: ['Athletics'],
    province: 'Eastern Cape',
    city: 'Gqeberha',
    headline: 'Middle distance · 800m and 1500m · Eastern Cape squad',
    tags: ['Discipline', 'Resilience', 'Coachability'],
  },
  {
    uid: 'demoShowPersonZanele',
    role: 'athlete',
    displayName: 'Zanele Mthembu',
    sports: ['Netball'],
    province: 'Gauteng',
    city: 'Pretoria',
    headline: 'Goal attack · Provincial under-19',
    tags: ['Leadership', 'Communication', 'Accuracy'],
  },
  {
    uid: 'demoShowPersonJaco',
    role: 'athlete',
    displayName: 'Jaco Pretorius',
    sports: ['Rugby'],
    province: 'Western Cape',
    city: 'Stellenbosch',
    headline: 'Flyhalf · Club first team · Goal kicker',
    tags: ['Game Management', 'Discipline', 'Kicking'],
  },
  {
    uid: 'demoShowPersonLerato',
    role: 'athlete',
    displayName: 'Lerato Molefe',
    sports: ['Swimming'],
    province: 'KwaZulu-Natal',
    city: 'Durban',
    headline: 'Freestyle and butterfly · Club record holder over 200m',
    tags: ['Discipline', 'Time Management', 'Resilience'],
  },
  {
    uid: 'demoShowPersonFarhaan',
    role: 'athlete',
    displayName: 'Farhaan Isaacs',
    sports: ['Cricket'],
    province: 'Western Cape',
    city: 'Paarl',
    headline: 'Right-arm seam · Boland schools side',
    tags: ['Coachability', 'Work Rate', 'Fielding'],
  },
] as const;

const LISTING_IDS = [
  LISTING_TALENT_ID,
  LISTING_SQUAD_TRIALS,
  LISTING_ACADEMY_TERM,
  LISTING_BURSARY,
  LISTING_NOMADS,
  LISTING_CLOSED,
  LISTING_DRAFT,
];

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

const displayNameOf = (p: { firstName: string; surname: string }) => `${p.firstName} ${p.surname}`;

/** Creates the account if it is missing, resets it to a known state if it is not. */
async function upsertUser(auth: Auth, email: string, displayName: string, role: string): Promise<string> {
  let uid: string;
  try {
    const existing = await auth.getUserByEmail(email);
    uid = existing.uid;
    await auth.updateUser(uid, {
      password: DEMO_PASSWORD,
      displayName,
      emailVerified: true,
      disabled: false,
    });
  } catch {
    const created = await auth.createUser({
      email,
      password: DEMO_PASSWORD,
      displayName,
      emailVerified: true,
    });
    uid = created.uid;
  }
  await auth.setCustomUserClaims(uid, { role });
  return uid;
}

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

export type DemoUids = Record<PersonKey, string>;

/**
 * Pure: every document the demonstration data set consists of, keyed by its Firestore path.
 * Kept separate from the writing so the whole data set can be validated against the app's own
 * schemas in a test, rather than discovered to be invalid halfway through a live session.
 */
export function buildDemoData(uid: DemoUids): Record<string, Record<string, unknown>> {
  const ts = iso();
  const docs: Record<string, Record<string, unknown>> = {};
  const set = (path: string, data: Record<string, unknown>) => {
    docs[path] = data;
  };

  // ---- users + private details ------------------------------------------------

  const userDoc = (
    key: PersonKey,
    role: string,
    extra: Record<string, unknown> = {},
  ): Record<string, unknown> => {
    const p = PEOPLE[key];
    return {
      uid: uid[key],
      email: p.email,
      firstName: p.firstName,
      surname: p.surname,
      displayName: displayNameOf(p),
      role,
      status: 'active',
      isMinor: false,
      onboardingComplete: true,
      termsVersion: CURRENT_TERMS_VERSION,
      termsAcceptedAt: hoursAgo(24 * 30),
      createdAt: hoursAgo(24 * 30),
      updatedAt: ts,
      ...extra,
    };
  };

  set(`users/${uid.coach}`, userDoc('coach', 'coach'));
  set(`users/${uid.coach}/private/details`, {
    dateOfBirth: dobForAge(PEOPLE.coach.age),
    mobile: PEOPLE.coach.mobile,
  });

  set(`users/${uid.athlete}`, userDoc('athlete', 'athlete'));
  set(`users/${uid.athlete}/private/details`, {
    dateOfBirth: dobForAge(PEOPLE.athlete.age),
    mobile: PEOPLE.athlete.mobile,
  });

  // The 15-year-old: a minor whose parent has already confirmed the account, so it is active.
  set(
    `users/${uid.juniorAthlete}`,
    userDoc('juniorAthlete', 'athlete', { isMinor: true, guardianUids: [uid.guardian] }),
  );
  set(`users/${uid.juniorAthlete}/private/details`, {
    dateOfBirth: dobForAge(PEOPLE.juniorAthlete.age),
    mobile: PEOPLE.juniorAthlete.mobile,
  });

  set(`users/${uid.guardian}`, userDoc('guardian', 'guardian'));
  set(`users/${uid.guardian}/private/details`, {
    dateOfBirth: dobForAge(PEOPLE.guardian.age),
    mobile: PEOPLE.guardian.mobile,
  });

  set(`users/${uid.unionOwner}`, userDoc('unionOwner', 'organisation', { organisationId: ORG_UNION }));
  set(`users/${uid.unionOwner}/private/details`, { mobile: PEOPLE.unionOwner.mobile });

  set(`users/${uid.academyOwner}`, userDoc('academyOwner', 'organisation', { organisationId: ORG_ACADEMY }));
  set(`users/${uid.academyOwner}/private/details`, { mobile: PEOPLE.academyOwner.mobile });

  // ---- guardian link ---------------------------------------------------------

  set(`guardianLinks/${GUARDIAN_LINK}`, {
    athleteUid: uid.juniorAthlete,
    athleteName: displayNameOf(PEOPLE.juniorAthlete),
    guardianEmail: PEOPLE.guardian.email,
    guardianUid: uid.guardian,
    relationship: 'parent',
    status: 'verified',
    requestedAt: hoursAgo(24 * 29),
    verifiedAt: hoursAgo(24 * 29 - 2),
    consentVersion: CURRENT_TERMS_VERSION,
    closedAt: null,
  });

  // ---- showcase: other sports and provinces ----------------------------------
  // Organisations, their listings and listed people, so the discovery pages have the density
  // a working platform would have. No accounts and no applications hang off any of these.

  for (const o of SHOWCASE_ORGS) {
    set(`organisations/${o.id}`, {
      name: o.name,
      type: o.orgType,
      ownerUid: uid.unionOwner,
      verified: o.verified,
      verifiedAt: o.verified ? hoursAgo(24 * 35) : null,
      description: o.description,
      contactEmail: o.contactEmail,
      contactPhone: o.contactPhone,
      website: o.website,
      city: o.city,
      province: o.province,
      sports: [...o.sports],
      ageGroups: [...o.ageGroups],
      offerings: [...o.tags],
      facilities: [],
      privacy: { listed: true, showContactDetails: false, acceptEnquiries: true },
      source: 'self_registered',
      createdAt: hoursAgo(24 * 40),
      updatedAt: ts,
    });
    set(`directoryProfiles/${o.id}`, {
      uid: o.id,
      role: 'organisation',
      displayName: o.name,
      sports: [...o.sports],
      province: o.province,
      city: o.city,
      headline: o.headline,
      tags: [...o.tags],
      orgId: o.id,
      orgType: o.orgType,
      verified: o.verified,
      claimed: true,
      updatedAt: ts,
    });
  }

  for (const l of SHOWCASE_LISTINGS) {
    const org = SHOWCASE_ORGS.find((o) => o.id === l.org);
    set(`listings/${l.id}`, {
      orgId: l.org,
      ownerUid: uid.unionOwner,
      orgName: org?.name ?? '',
      orgVerified: org?.verified ?? false,
      status: 'published',
      kind: l.kind,
      type: l.type,
      title: l.title,
      description: l.description,
      sports: [...l.sports],
      province: l.province,
      city: l.city,
      ageMin: l.ageMin,
      ageMax: l.ageMax,
      deadline: dateIn(l.inDays),
      startDate: l.startIn === null ? null : dateIn(l.startIn),
      endDate: l.endIn === null ? null : dateIn(l.endIn),
      isFree: l.isFree,
      priceZar: l.priceZar,
      inclusions: [...l.inclusions],
      publishedAt: hoursAgo(24 * 10),
      createdAt: hoursAgo(24 * 12),
      updatedAt: hoursAgo(24 * 10),
    });
  }

  for (const person of SHOWCASE_PEOPLE) {
    set(`directoryProfiles/${person.uid}`, {
      uid: person.uid,
      role: person.role,
      displayName: person.displayName,
      sports: [...person.sports],
      province: person.province,
      city: person.city,
      headline: person.headline,
      tags: [...person.tags],
      updatedAt: ts,
    });
  }

  // ---- memberships -----------------------------------------------------------

  const membership = (key: PersonKey, org = false) => {
    const trialEnd = new Date(now);
    trialEnd.setUTCDate(trialEnd.getUTCDate() + 22);
    set(`memberships/${uid[key]}`, {
      uid: uid[key],
      plan: org ? 'organisation' : 'starter',
      status: org ? 'trialing' : 'free',
      billingPeriod: null,
      trialEndsAt: org ? trialEnd.toISOString() : null,
      interest: null,
      createdAt: hoursAgo(24 * 30),
      updatedAt: ts,
    });
  };
  (['coach', 'athlete', 'juniorAthlete', 'guardian'] as const).forEach((k) => membership(k));
  (['unionOwner', 'academyOwner'] as const).forEach((k) => membership(k, true));

  // ---- coach profile ---------------------------------------------------------

  set(`coachProfiles/${uid.coach}`, {
    uid: uid.coach,
    displayName: displayNameOf(PEOPLE.coach),
    visibility: 'members',
    sports: ['Golf'],
    coachingLevel: 'Provincial',
    experienceYears: 17,
    organisation: 'Milnerton Golf Club',
    city: 'Cape Town',
    province: 'Western Cape',
    bio:
      'Golf coach and mentor based in Cape Town, working mostly with junior and amateur golfers moving ' +
      'from club golf into provincial squads. I coach the swing, but most of my work is the part nobody ' +
      'watches: course management, pre-shot routine, and keeping a young player steady when a round ' +
      'goes sideways. I also help families understand the pathway — which tournaments count, when to ' +
      'enter, and what a bursary panel actually looks at.',
    specialisations: ['Technical Skills', 'Mental Performance', 'Talent Identification', 'Youth Development'],
    services: ['One-on-One Coaching', 'Group Sessions', 'Trials Preparation', 'Holiday Camps'],
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    privacy: { discoverable: true, showQualifications: true, allowEnquiries: true },
    createdAt: hoursAgo(24 * 30),
    updatedAt: ts,
  });
  set(`coachProfiles/${uid.coach}/qualifications/q1`, {
    title: 'PGA of South Africa — Associate Professional',
    issuer: 'PGA of South Africa',
    year: 2012,
    createdAt: hoursAgo(24 * 30),
    updatedAt: hoursAgo(24 * 30),
  });
  set(`coachProfiles/${uid.coach}/qualifications/q2`, {
    title: 'Level 2 Coaching Certificate',
    issuer: 'SA Golf Development Board',
    year: 2018,
    createdAt: hoursAgo(24 * 30),
    updatedAt: hoursAgo(24 * 30),
  });
  set(`coachProfiles/${uid.coach}/qualifications/q3`, {
    title: 'Safeguarding in Sport — Working with Children',
    issuer: 'SASCOC',
    year: 2024,
    createdAt: hoursAgo(24 * 30),
    updatedAt: hoursAgo(24 * 30),
  });

  // ---- adult golfer profile --------------------------------------------------

  set(`athleteProfiles/${uid.athlete}`, {
    uid: uid.athlete,
    displayName: displayNameOf(PEOPLE.athlete),
    visibility: 'members',
    sport: 'Golf',
    position: 'Amateur golfer · 2 handicap',
    city: 'Cape Town',
    province: 'Western Cape',
    club: 'Milnerton Golf Club',
    school: 'Completed matric 2025',
    experienceYears: 7,
    bio:
      'Amateur golfer from Milnerton, playing off 2. I started on the driving range at twelve because it ' +
      'was walking distance from home, and have played club and provincial development golf since. ' +
      'Strongest off the tee and in my short game; working on putting under pressure and on scoring in ' +
      'wind. Looking for squad selection, tournament entries and anyone who can help with travel to ' +
      'national events.',
    skills: ['Discipline', 'Technical Ability', 'Resilience', 'Coachability', 'Time Management'],
    interests: ['Golf', 'Strength & Conditioning', 'Sports Science'],
    privacy: { discoverable: true, showAchievements: true, allowEnquiries: true },
    createdAt: hoursAgo(24 * 30),
    updatedAt: hoursAgo(26),
  });
  set(`athleteProfiles/${uid.athlete}/achievements/a1`, {
    title: 'Club Champion',
    year: 2026,
    organisation: 'Milnerton Golf Club',
    detail: 'Won the club championship by three strokes over 36 holes.',
    createdAt: hoursAgo(24 * 20),
    updatedAt: hoursAgo(24 * 20),
  });
  set(`athleteProfiles/${uid.athlete}/achievements/a2`, {
    title: 'Western Province U19 development squad',
    year: 2025,
    organisation: 'Western Cape Golf Union',
    detail: 'Selected for the provincial development squad after the regional order of merit.',
    createdAt: hoursAgo(24 * 19),
    updatedAt: hoursAgo(24 * 19),
  });
  set(`athleteProfiles/${uid.athlete}/achievements/a3`, {
    title: 'Handicap reduced from 6 to 2',
    year: 2026,
    organisation: null,
    detail: 'Cut four shots off my handicap across one season.',
    createdAt: hoursAgo(24 * 18),
    updatedAt: hoursAgo(24 * 18),
  });

  // ---- junior golfer profile (stays private: under-18 athletes are never listed) ----

  set(`athleteProfiles/${uid.juniorAthlete}`, {
    uid: uid.juniorAthlete,
    displayName: displayNameOf(PEOPLE.juniorAthlete),
    visibility: 'private',
    sport: 'Golf',
    position: 'Junior golfer · 12 handicap',
    city: 'Melkbosstrand',
    province: 'Western Cape',
    club: 'Atlantic Beach Golf Club',
    school: 'Melkbosstrand High School',
    experienceYears: 3,
    bio:
      'Grade 9 and playing off 12. I play most Saturdays with my dad and in the junior league on ' +
      'Sundays. I want to get into the provincial under-16 squad and I need to play more tournaments ' +
      'to do that.',
    skills: ['Coachability', 'Discipline', 'Resilience'],
    interests: ['Golf', 'Cricket'],
    privacy: { discoverable: false, showAchievements: false, allowEnquiries: false },
    createdAt: hoursAgo(24 * 29),
    updatedAt: hoursAgo(48),
  });
  set(`athleteProfiles/${uid.juniorAthlete}/achievements/a1`, {
    title: 'Junior league runner-up',
    year: 2026,
    organisation: 'Atlantic Beach Golf Club',
    detail: 'Second in the club junior league over the summer season.',
    createdAt: hoursAgo(24 * 10),
    updatedAt: hoursAgo(24 * 10),
  });

  set(`guardianProfiles/${uid.guardian}`, {
    uid: uid.guardian,
    displayName: displayNameOf(PEOPLE.guardian),
    visibility: 'members',
    createdAt: hoursAgo(24 * 29),
    updatedAt: ts,
  });

  // ---- organisations ---------------------------------------------------------

  set(`organisations/${ORG_UNION}`, {
    name: 'Western Cape Golf Union',
    type: 'federation',
    ownerUid: uid.unionOwner,
    verified: true,
    verifiedAt: hoursAgo(24 * 25),
    description:
      'The provincial body for amateur golf in the Western Cape. We run the provincial order of merit, ' +
      'select and manage provincial squads from under-13 to senior level, and host talent ' +
      'identification days across the province each season.',
    contactEmail: 'demo.union@sportbridge.test',
    contactPhone: '+27215550100',
    website: 'https://example.org/wc-golf',
    city: 'Cape Town',
    province: 'Western Cape',
    sports: ['Golf'],
    ageGroups: ['Under 13', 'Under 16', 'Under 19', 'Adults'],
    offerings: ['Trials', 'Teams & Leagues', 'Coaching Clinics', 'Scholarships & Bursaries'],
    facilities: ['Gym', 'Changing Rooms'],
    privacy: { listed: true, showContactDetails: true, acceptEnquiries: true },
    source: 'self_registered',
    createdAt: hoursAgo(24 * 30),
    updatedAt: ts,
  });

  set(`organisations/${ORG_ACADEMY}`, {
    name: 'Atlantic Beach Golf Academy',
    type: 'academy',
    ownerUid: uid.academyOwner,
    verified: true,
    verifiedAt: hoursAgo(24 * 20),
    description:
      'A junior golf academy on the West Coast running weekly coaching groups, school-holiday camps ' +
      'and a supervised tournament programme for golfers from eight to eighteen. Coaching groups are ' +
      'capped at six players and every coach on our staff is police-cleared.',
    contactEmail: 'demo.academy@sportbridge.test',
    contactPhone: '+27215550200',
    website: 'https://example.org/atlantic-beach-golf',
    city: 'Melkbosstrand',
    province: 'Western Cape',
    sports: ['Golf'],
    ageGroups: ['Under 10', 'Under 13', 'Under 16', 'Under 19'],
    offerings: ['Academy Programmes', 'Holiday Camps', 'Coaching Clinics', 'Trials'],
    facilities: ['Gym', 'Changing Rooms', 'Grass Field'],
    privacy: { listed: true, showContactDetails: true, acceptEnquiries: true },
    source: 'self_registered',
    createdAt: hoursAgo(24 * 28),
    updatedAt: ts,
  });

  // ---- directory entries (server-written copies; no minors, ever) -------------

  set(`directoryProfiles/${uid.coach}`, {
    uid: uid.coach,
    role: 'coach',
    displayName: displayNameOf(PEOPLE.coach),
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Cape Town',
    headline: 'Provincial level · Milnerton Golf Club',
    tags: ['Technical Skills', 'Mental Performance', 'Talent Identification', 'Youth Development'],
    updatedAt: ts,
  });

  set(`directoryProfiles/${uid.athlete}`, {
    uid: uid.athlete,
    role: 'athlete',
    displayName: displayNameOf(PEOPLE.athlete),
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Cape Town',
    headline: 'Amateur golfer · 2 handicap · Milnerton Golf Club',
    tags: ['Discipline', 'Technical Ability', 'Resilience', 'Coachability', 'Time Management'],
    updatedAt: ts,
  });

  set(`directoryProfiles/${ORG_UNION}`, {
    uid: ORG_UNION,
    role: 'organisation',
    displayName: 'Western Cape Golf Union',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Cape Town',
    headline: 'The provincial body for amateur golf in the Western Cape.',
    tags: ['Trials', 'Teams & Leagues', 'Coaching Clinics', 'Scholarships & Bursaries'],
    orgId: ORG_UNION,
    orgType: 'federation',
    verified: true,
    claimed: true,
    updatedAt: ts,
  });

  set(`directoryProfiles/${ORG_ACADEMY}`, {
    uid: ORG_ACADEMY,
    role: 'organisation',
    displayName: 'Atlantic Beach Golf Academy',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Melkbosstrand',
    headline: 'A junior golf academy on the West Coast running weekly coaching groups, holiday camps',
    tags: ['Academy Programmes', 'Holiday Camps', 'Coaching Clinics', 'Trials'],
    orgId: ORG_ACADEMY,
    orgType: 'academy',
    verified: true,
    claimed: true,
    updatedAt: ts,
  });

  // ---- listings --------------------------------------------------------------

  const listing = (
    id: string,
    org: 'union' | 'academy',
    data: Record<string, unknown>,
    status: 'published' | 'draft' | 'closed' = 'published',
  ) =>
    set(`listings/${id}`, {
      orgId: org === 'union' ? ORG_UNION : ORG_ACADEMY,
      ownerUid: org === 'union' ? uid.unionOwner : uid.academyOwner,
      orgName: org === 'union' ? 'Western Cape Golf Union' : 'Atlantic Beach Golf Academy',
      orgVerified: true,
      status,
      publishedAt: status === 'draft' ? null : hoursAgo(24 * 12),
      createdAt: hoursAgo(24 * 14),
      updatedAt: hoursAgo(24 * 12),
      startDate: null,
      endDate: null,
      inclusions: [],
      ...data,
    });

  listing(LISTING_TALENT_ID, 'union', {
    kind: 'opportunity',
    type: 'Talent ID',
    title: 'Western Cape Golf Talent Identification Day',
    description:
      'An open assessment day for golfers aged 14 to 18 playing off 18 or better. Players play nine ' +
      'holes under observation, followed by a short-game and putting assessment. Provincial selectors ' +
      'and squad coaches attend. Bring your own clubs; caddies are not permitted. Parents are welcome ' +
      'to walk with the groups. Players identified on the day are invited to the squad trials later in ' +
      'the season.',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Cape Town',
    ageMin: 14,
    ageMax: 18,
    deadline: dateIn(18),
    startDate: dateIn(26),
    endDate: dateIn(26),
    isFree: true,
    priceZar: null,
    inclusions: ['Certificate'],
  });

  listing(LISTING_SQUAD_TRIALS, 'union', {
    kind: 'opportunity',
    type: 'Trial',
    title: 'Provincial Amateur Golf Squad Trials 2027',
    description:
      'Trials for the Western Cape amateur squad for the 2027 season, open to golfers aged 17 and over ' +
      'playing off 5 or better. Two rounds of stroke play over two days, with squad selection announced ' +
      'within a fortnight. Selected players receive provincial coaching, tournament entries and ' +
      'strength-and-conditioning support for the season.',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Stellenbosch',
    ageMin: 17,
    ageMax: 30,
    deadline: dateIn(9),
    startDate: dateIn(21),
    endDate: dateIn(22),
    isFree: true,
    priceZar: null,
  });

  listing(LISTING_ACADEMY_TERM, 'academy', {
    kind: 'programme',
    type: 'Programme',
    title: 'Junior Golf Academy — Term Programme',
    description:
      'A ten-week coaching programme for junior golfers, one supervised session a week in groups of no ' +
      'more than six, split by age and ability. Covers full swing, short game, putting, rules and ' +
      'on-course play, with two nine-hole playing lessons in the block. Clubs can be borrowed for ' +
      'players who do not have their own.',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Melkbosstrand',
    ageMin: 10,
    ageMax: 18,
    deadline: dateIn(12),
    startDate: dateIn(20),
    endDate: dateIn(90),
    isFree: false,
    priceZar: 1850,
    inclusions: ['Equipment', 'Kit', 'Certificate'],
  });

  listing(LISTING_BURSARY, 'union', {
    kind: 'opportunity',
    type: 'Bursary',
    title: 'Junior Golf Development Bursary 2027',
    description:
      'A bursary covering club membership, tournament entry fees and travel for the 2027 season, for ' +
      'golfers aged 15 to 18 who show provincial potential and need financial support to keep playing. ' +
      'Applications are read by a panel of three and assessed on playing record, coachability and ' +
      'genuine need. A short written motivation is required and references from a coach are welcome.',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Cape Town',
    ageMin: 15,
    ageMax: 18,
    deadline: dateIn(34),
    isFree: true,
    priceZar: null,
    inclusions: ['Kit', 'Transport'],
  });

  listing(LISTING_NOMADS, 'union', {
    kind: 'opportunity',
    type: 'Event',
    title: 'Western Province Junior Open — 36 holes',
    description:
      'A 36-hole counting tournament on the provincial junior order of merit, played over one weekend. ' +
      'Open to golfers aged 13 to 18 with a current handicap. Results count towards provincial squad ' +
      'selection for next season. Entry includes two rounds, range balls and a light lunch on both days.',
    sports: ['Golf'],
    province: 'Western Cape',
    city: 'Paarl',
    ageMin: 13,
    ageMax: 18,
    deadline: dateIn(5),
    startDate: dateIn(15),
    endDate: dateIn(16),
    isFree: false,
    priceZar: 350,
    inclusions: ['Meals'],
  });

  // A closed listing, so the lifecycle is visible rather than described.
  listing(
    LISTING_CLOSED,
    'academy',
    {
      kind: 'programme',
      type: 'Programme',
      title: 'Winter Short-Game Series',
      description:
        'A six-week winter block on chipping, pitching and bunker play for junior golfers, run indoors ' +
        'and on the practice area when the weather allows. This series has finished; the term programme ' +
        'is open for entries.',
      sports: ['Golf'],
      province: 'Western Cape',
      city: 'Melkbosstrand',
      ageMin: 10,
      ageMax: 18,
      deadline: dateIn(-20),
      startDate: dateIn(-60),
      endDate: dateIn(-12),
      isFree: false,
      priceZar: 950,
      inclusions: ['Equipment'],
    },
    'closed',
  );

  // A draft, visible only to the organisation that owns it.
  listing(
    LISTING_DRAFT,
    'union',
    {
      kind: 'opportunity',
      type: 'High Performance',
      title: 'High Performance Golf Squad — 2027 intake (draft)',
      description:
        'Draft listing for the 2027 high performance intake. Dates, venue and the selection panel are ' +
        'still being confirmed with the clubs, so this is not published yet.',
      sports: ['Golf'],
      province: 'Western Cape',
      city: 'Cape Town',
      ageMin: 16,
      ageMax: 21,
      deadline: dateIn(60),
      isFree: true,
      priceZar: null,
    },
    'draft',
  );

  // ---- applications ----------------------------------------------------------

  const adultSnapshot = {
    displayName: displayNameOf(PEOPLE.athlete),
    age: PEOPLE.athlete.age,
    isMinor: false,
    sport: 'Golf',
    position: 'Amateur golfer · 2 handicap',
    city: 'Cape Town',
    province: 'Western Cape',
    bio: 'Amateur golfer from Milnerton, playing off 2. Strongest off the tee and in my short game.',
    skills: ['Discipline', 'Technical Ability', 'Resilience', 'Coachability', 'Time Management'],
    email: PEOPLE.athlete.email,
    phone: PEOPLE.athlete.mobile,
  };

  const juniorSnapshot = {
    displayName: displayNameOf(PEOPLE.juniorAthlete),
    age: PEOPLE.juniorAthlete.age,
    isMinor: true,
    sport: 'Golf',
    position: 'Junior golfer · 12 handicap',
    city: 'Melkbosstrand',
    province: 'Western Cape',
    bio: 'Grade 9 and playing off 12, in the club junior league and wanting more tournament golf.',
    skills: ['Coachability', 'Discipline', 'Resilience'],
    // Children are reached through SportBridge, never by direct contact details.
    email: null,
    phone: null,
  };

  const appSquad = applicationId(LISTING_SQUAD_TRIALS, uid.athlete);
  set(`applications/${appSquad}`, {
    listingId: LISTING_SQUAD_TRIALS,
    listingTitle: 'Provincial Amateur Golf Squad Trials 2027',
    listingKind: 'opportunity',
    orgId: ORG_UNION,
    orgName: 'Western Cape Golf Union',
    ownerUid: uid.unionOwner,
    applicantUid: uid.athlete,
    applicantIsMinor: false,
    status: 'shortlisted',
    note:
      'Playing off 2 and came second on the regional order of merit last season. Available for both ' +
      'rounds and I can arrange my own transport to Stellenbosch.',
    orgMessage: 'Thanks — you are through to the final group. Tee times will be sent out next week.',
    snapshot: adultSnapshot,
    history: [
      { status: 'submitted', at: hoursAgo(96), by: 'applicant' },
      { status: 'shortlisted', at: hoursAgo(20), by: 'organisation' },
    ],
    createdAt: hoursAgo(96),
    updatedAt: hoursAgo(20),
  });

  const appNomads = applicationId(LISTING_NOMADS, uid.athlete);
  set(`applications/${appNomads}`, {
    listingId: LISTING_NOMADS,
    listingTitle: 'Western Province Junior Open — 36 holes',
    listingKind: 'opportunity',
    orgId: ORG_UNION,
    orgName: 'Western Cape Golf Union',
    ownerUid: uid.unionOwner,
    applicantUid: uid.athlete,
    applicantIsMinor: false,
    status: 'submitted',
    note: 'Entering both rounds.',
    orgMessage: null,
    snapshot: adultSnapshot,
    history: [{ status: 'submitted', at: hoursAgo(30), by: 'applicant' }],
    createdAt: hoursAgo(30),
    updatedAt: hoursAgo(30),
  });

  const appAcademy = applicationId(LISTING_ACADEMY_TERM, uid.juniorAthlete);
  set(`applications/${appAcademy}`, {
    listingId: LISTING_ACADEMY_TERM,
    listingTitle: 'Junior Golf Academy — Term Programme',
    listingKind: 'programme',
    orgId: ORG_ACADEMY,
    orgName: 'Atlantic Beach Golf Academy',
    ownerUid: uid.academyOwner,
    applicantUid: uid.juniorAthlete,
    applicantIsMinor: true,
    status: 'submitted',
    note: 'I can make the Thursday afternoon group. My mom knows I have applied.',
    orgMessage: null,
    snapshot: juniorSnapshot,
    history: [{ status: 'submitted', at: hoursAgo(46), by: 'applicant' }],
    createdAt: hoursAgo(46),
    updatedAt: hoursAgo(46),
  });

  // ---- connections -----------------------------------------------------------

  // Accepted, adult athlete: the coach and the golfer already have a live conversation.
  const connAdult = connectionId(uid.coach, uid.athlete);
  set(`connections/${connAdult}`, {
    coachUid: uid.coach,
    coachName: displayNameOf(PEOPLE.coach),
    athleteUid: uid.athlete,
    athleteName: displayNameOf(PEOPLE.athlete),
    athleteIsMinor: false,
    decidedByUid: uid.athlete,
    decidedByRole: 'athlete',
    status: 'accepted',
    message:
      'Saw your order of merit results and your club championship. I work with golfers making the jump ' +
      'into provincial squads — happy to talk through the trials if it is useful.',
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(70),
  });

  // Pending, 15-year-old: waiting on the parent, which is the whole point of the design.
  const connJunior = connectionId(uid.coach, uid.juniorAthlete);
  set(`connections/${connJunior}`, {
    coachUid: uid.coach,
    coachName: displayNameOf(PEOPLE.coach),
    athleteUid: uid.juniorAthlete,
    athleteName: displayNameOf(PEOPLE.juniorAthlete),
    athleteIsMinor: true,
    decidedByUid: null,
    decidedByRole: null,
    status: 'pending',
    message:
      'I coach the junior group at Atlantic Beach on Thursdays and saw Kyle in the junior league. If ' +
      'his parents are happy, I would like to talk about the under-16 pathway and which tournaments to ' +
      'enter this season.',
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(6),
  });

  // ---- message thread on the accepted connection -----------------------------

  const threadId = threadIdFor('connection', connAdult);
  set(`messageThreads/${threadId}`, {
    id: threadId,
    kind: 'connection',
    sourceId: connAdult,
    status: 'open',
    closedReason: null,
    participants: [
      { uid: uid.coach, displayName: displayNameOf(PEOPLE.coach), role: 'coach' },
      { uid: uid.athlete, displayName: displayNameOf(PEOPLE.athlete), role: 'athlete' },
    ],
    participantUids: [uid.coach, uid.athlete],
    writerUids: [uid.coach, uid.athlete],
    guardianUids: [],
    hasMinor: false,
    subject: `${displayNameOf(PEOPLE.coach)} and ${displayNameOf(PEOPLE.athlete)}`,
    lastMessageAt: hoursAgo(3),
    lastMessagePreview: 'Range on Thursday at 16:00 then. Bring the 7-iron you have been fighting with.',
    lastMessageBy: uid.coach,
    createdAt: hoursAgo(70),
    updatedAt: hoursAgo(3),
  });

  const message = (id: string, senderUid: string, senderName: string, body: string, sentAt: string) =>
    set(`messageThreads/${threadId}/entries/${id}`, {
      id,
      threadId,
      senderUid,
      senderName,
      onBehalfOfUid: null,
      body,
      sentAt,
    });

  message(
    'm1',
    uid.coach,
    displayNameOf(PEOPLE.coach),
    'Thanks for accepting. Where do you feel the strokes are going at the moment?',
    hoursAgo(69),
  );
  message(
    'm2',
    uid.athlete,
    displayNameOf(PEOPLE.athlete),
    'Putting, mostly. Anything inside two metres when it matters. And I get greedy in the wind instead of playing short.',
    hoursAgo(68),
  );
  message(
    'm3',
    uid.coach,
    displayNameOf(PEOPLE.coach),
    'That is a routine problem, not a stroke problem. Before the trials, let us build one you can repeat on every green.',
    hoursAgo(44),
  );
  message(
    'm4',
    uid.athlete,
    displayNameOf(PEOPLE.athlete),
    'I am through to the final group for the squad trials. Two rounds in Stellenbosch in three weeks.',
    hoursAgo(5),
  );
  message(
    'm5',
    uid.coach,
    displayNameOf(PEOPLE.coach),
    'Range on Thursday at 16:00 then. Bring the 7-iron you have been fighting with.',
    hoursAgo(3),
  );

  // ---- sponsorship -----------------------------------------------------------

  const expires = new Date(now);
  expires.setUTCDate(expires.getUTCDate() + 23);
  set(`sponsorshipRequests/${SPONSORSHIP}`, {
    requesterUid: uid.athlete,
    athleteUid: uid.athlete,
    forChild: false,
    displayName: `${PEOPLE.athlete.firstName} ${PEOPLE.athlete.surname.charAt(0)}.`,
    ageBand: 'Adult',
    title: 'Travel and entry fees for the provincial squad trials',
    story:
      'I have been shortlisted for the provincial amateur squad trials, which are two rounds in ' +
      'Stellenbosch, plus two national counting tournaments after that. Entry fees, transport and ' +
      'accommodation for the three events come to about R6 500, which is the part I cannot cover. I ' +
      'have my own clubs and I caddie at my club on weekends to pay for range balls.',
    category: 'Tournament or travel',
    amountZar: 6500,
    sport: 'Golf',
    province: 'Western Cape',
    status: 'open',
    offerCount: 1,
    reportCount: 0,
    reviewNote: null,
    createdAt: hoursAgo(24 * 7),
    updatedAt: hoursAgo(8),
    expiresAt: expires.toISOString(),
  });

  const offer = offerId(SPONSORSHIP, uid.coach);
  set(`sponsorshipOffers/${offer}`, {
    requestId: SPONSORSHIP,
    requestTitle: 'Travel and entry fees for the provincial squad trials',
    requesterUid: uid.athlete,
    offererUid: uid.coach,
    offererName: displayNameOf(PEOPLE.coach),
    offererRole: 'coach',
    message:
      'I can cover the two entry fees and put you in touch with a club member who drives to ' +
      'Stellenbosch most weekends. Let me know and I will make the introduction.',
    status: 'pending',
    contacts: null,
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(8),
  });

  // ---- notifications ---------------------------------------------------------

  const notify = (
    ownerUid: string,
    id: string,
    type: string,
    title: string,
    body: string,
    link: string,
    at: string,
    read = false,
  ) => set(`users/${ownerUid}/notifications/${id}`, { type, title, body, link, read, createdAt: at });

  notify(
    uid.athlete,
    'n1',
    'application.status',
    'You have been shortlisted',
    'Western Cape Golf Union shortlisted you for the Provincial Amateur Golf Squad Trials 2027.',
    '/app/applications',
    hoursAgo(20),
  );
  notify(
    uid.athlete,
    'n2',
    'sponsorship.offer',
    'Someone offered to help',
    `${displayNameOf(PEOPLE.coach)} responded to your sponsorship request.`,
    '/app/sponsorship',
    hoursAgo(8),
  );
  notify(
    uid.athlete,
    'n3',
    'message.received',
    'New message',
    `${displayNameOf(PEOPLE.coach)}: Range on Thursday at 16:00 then.`,
    '/app/messages',
    hoursAgo(3),
  );

  notify(
    uid.coach,
    'n1',
    'connection.answer',
    'Connection update',
    `${displayNameOf(PEOPLE.athlete)}: connection accepted`,
    '/app/connections',
    hoursAgo(70),
    true,
  );
  notify(
    uid.coach,
    'n2',
    'message.received',
    'New message',
    `${displayNameOf(PEOPLE.athlete)}: I am through to the final group for the squad trials.`,
    '/app/messages',
    hoursAgo(5),
  );

  notify(
    uid.juniorAthlete,
    'n1',
    'connection.request',
    'A coach asked to connect',
    `${displayNameOf(PEOPLE.coach)} asked to connect. Your parent or guardian will decide.`,
    '/app/connections',
    hoursAgo(6),
  );

  notify(
    uid.guardian,
    'n1',
    'connection.request',
    `Coach request for ${displayNameOf(PEOPLE.juniorAthlete)}`,
    `${displayNameOf(PEOPLE.coach)} would like to connect with ${displayNameOf(PEOPLE.juniorAthlete)}.`,
    '/app/connections',
    hoursAgo(6),
  );
  notify(
    uid.guardian,
    'n2',
    'application.child_applied',
    `${PEOPLE.juniorAthlete.firstName} applied to a programme`,
    'Junior Golf Academy — Term Programme, Atlantic Beach Golf Academy.',
    '/app/guardian',
    hoursAgo(46),
  );

  notify(
    uid.unionOwner,
    'n1',
    'application.received',
    'New application',
    `${displayNameOf(PEOPLE.athlete)} applied to the Western Province Junior Open.`,
    '/app/organisation/applications',
    hoursAgo(30),
  );
  notify(
    uid.academyOwner,
    'n1',
    'application.received',
    'New application',
    `${displayNameOf(PEOPLE.juniorAthlete)} applied to the Junior Golf Academy term programme.`,
    '/app/organisation/applications',
    hoursAgo(46),
  );

  // ---- a few calendar entries so the calendar is not empty -------------------

  const calendar = (ownerUid: string, id: string, data: Record<string, unknown>) =>
    set(`users/${ownerUid}/calendarEntries/${id}`, {
      createdAt: ts,
      updatedAt: ts,
      endDate: null,
      note: null,
      ...data,
    });

  calendar(uid.athlete, 'c1', {
    title: 'Range session with coach',
    date: dateIn(2),
    note: 'Putting routine, 16:00.',
  });
  calendar(uid.athlete, 'c2', {
    title: 'Squad trials — Stellenbosch',
    date: dateIn(21),
    endDate: dateIn(22),
    note: 'Two rounds. Confirm transport.',
  });
  calendar(uid.juniorAthlete, 'c1', {
    title: 'Junior league round',
    date: dateIn(3),
    note: 'Tee off 07:40.',
  });

  // ---- saved listings (shortlist) --------------------------------------------

  set(`users/${uid.athlete}/saved/${LISTING_BURSARY}`, {
    listingId: LISTING_BURSARY,
    kind: 'opportunity',
    title: 'Junior Golf Development Bursary 2027',
    savedAt: hoursAgo(50),
  });
  set(`users/${uid.juniorAthlete}/saved/${LISTING_NOMADS}`, {
    listingId: LISTING_NOMADS,
    kind: 'opportunity',
    title: 'Western Province Junior Open — 36 holes',
    savedAt: hoursAgo(40),
  });

  return docs;
}

async function seed(db: Firestore, auth: Auth) {
  const uid: DemoUids = {
    coach: await upsertUser(auth, PEOPLE.coach.email, displayNameOf(PEOPLE.coach), 'coach'),
    athlete: await upsertUser(auth, PEOPLE.athlete.email, displayNameOf(PEOPLE.athlete), 'athlete'),
    juniorAthlete: await upsertUser(
      auth,
      PEOPLE.juniorAthlete.email,
      displayNameOf(PEOPLE.juniorAthlete),
      'athlete',
    ),
    guardian: await upsertUser(auth, PEOPLE.guardian.email, displayNameOf(PEOPLE.guardian), 'guardian'),
    unionOwner: await upsertUser(
      auth,
      PEOPLE.unionOwner.email,
      displayNameOf(PEOPLE.unionOwner),
      'organisation',
    ),
    academyOwner: await upsertUser(
      auth,
      PEOPLE.academyOwner.email,
      displayNameOf(PEOPLE.academyOwner),
      'organisation',
    ),
  };

  const docs = buildDemoData(uid);
  // Firestore caps a batch at 500 writes; the demo set is smaller, but chunk it so growth is safe.
  const paths = Object.keys(docs);
  for (let i = 0; i < paths.length; i += 400) {
    const batch = db.batch();
    for (const path of paths.slice(i, i + 400)) batch.set(db.doc(path), docs[path]!, { merge: false });
    await batch.commit();
  }

  await db.collection('auditLogs').add({
    type: 'demo.seeded',
    at: iso(),
    by: 'seed:demo',
    accounts: Object.values(uid),
  });

  console.log(`Demo data seeded (${paths.length} documents).\n`);
  console.log(`Password for every account below: ${DEMO_PASSWORD}\n`);
  for (const [key, person] of Object.entries(PEOPLE)) {
    console.log(`  ${person.email.padEnd(34)} ${displayNameOf(person)}  (${key})`);
  }
  console.log(
    '\nListings: 5 published, 1 closed, 1 draft. Applications: 2 for the adult golfer, 1 for the junior.',
  );
  console.log('Connections: 1 accepted with a conversation, 1 pending a parent decision.');
}

// ---------------------------------------------------------------------------
// Reset
// ---------------------------------------------------------------------------

async function deleteRecursive(db: Firestore, path: string) {
  const ref = db.doc(path);
  const subs = await ref.listCollections();
  for (const sub of subs) {
    const docs = await sub.listDocuments();
    for (const d of docs) await deleteRecursive(db, d.path);
  }
  await ref.delete();
}

async function reset(db: Firestore, auth: Auth) {
  const uids: string[] = [];
  for (const person of Object.values(PEOPLE)) {
    try {
      const user = await auth.getUserByEmail(person.email);
      uids.push(user.uid);
    } catch {
      /* already gone */
    }
  }

  for (const id of uids) {
    for (const collection of [
      'users',
      'athleteProfiles',
      'coachProfiles',
      'guardianProfiles',
      'memberships',
      'directoryProfiles',
    ]) {
      await deleteRecursive(db, `${collection}/${id}`).catch(() => undefined);
    }
  }

  for (const id of [ORG_UNION, ORG_ACADEMY]) {
    await deleteRecursive(db, `organisations/${id}`).catch(() => undefined);
    await deleteRecursive(db, `directoryProfiles/${id}`).catch(() => undefined);
  }
  for (const id of LISTING_IDS) await deleteRecursive(db, `listings/${id}`).catch(() => undefined);

  // The showcase backdrop: organisations, their listings and the people listed alongside them.
  for (const o of SHOWCASE_ORGS) {
    await deleteRecursive(db, `organisations/${o.id}`).catch(() => undefined);
    await deleteRecursive(db, `directoryProfiles/${o.id}`).catch(() => undefined);
  }
  for (const l of SHOWCASE_LISTINGS) {
    await deleteRecursive(db, `listings/${l.id}`).catch(() => undefined);
  }
  for (const person of SHOWCASE_PEOPLE) {
    await deleteRecursive(db, `directoryProfiles/${person.uid}`).catch(() => undefined);
  }
  await deleteRecursive(db, `guardianLinks/${GUARDIAN_LINK}`).catch(() => undefined);
  await deleteRecursive(db, `sponsorshipRequests/${SPONSORSHIP}`).catch(() => undefined);

  // Anything whose id is derived from the demo accounts: applications, connections, threads, offers.
  for (const collection of ['applications', 'connections', 'sponsorshipOffers', 'messageThreads']) {
    const snap = await db.collection(collection).get();
    for (const doc of snap.docs) {
      const touchesDemo = uids.some((id) => doc.id.includes(id));
      if (touchesDemo) await deleteRecursive(db, doc.ref.path).catch(() => undefined);
    }
  }

  for (const id of uids) await auth.deleteUser(id).catch(() => undefined);

  await db.collection('auditLogs').add({ type: 'demo.reset', at: iso(), by: 'seed:demo', accounts: uids });
  console.log(`Demo data removed (${uids.length} accounts).`);
}

// ---------------------------------------------------------------------------

/**
 * Loads the repo-root .env if there is one. `node --env-file` refuses to start at all when the file
 * is missing, which is the wrong behaviour here: credentials may equally come from Application
 * Default Credentials or from the emulators, and a missing file should not stop the script before it
 * can say anything useful. Existing variables always win, so the shell can override the file.
 */
function loadDotEnvIfPresent(): string | null {
  const path = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..', '.env');
  if (!existsSync(path)) return null;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match || line.trimStart().startsWith('#')) continue;
    const [, key, rawValue] = match;
    if (process.env[key!] !== undefined) continue;
    process.env[key!] = rawValue!.trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return path;
}

/** Says which credentials will be used, or explains precisely what is missing and how to supply it. */
function requireCredentials(envPath: string | null) {
  const hasServiceAccount = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64);
  const hasEmulators = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ?? process.env.FIREBASE_AUTH_EMULATOR_HOST,
  );
  const hasAdc = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS);
  if (hasServiceAccount || hasEmulators || hasAdc) {
    const source = hasEmulators
      ? 'the local emulators'
      : hasServiceAccount
        ? `FIREBASE_SERVICE_ACCOUNT_BASE64${envPath ? ' from .env' : ''}`
        : 'GOOGLE_APPLICATION_CREDENTIALS';
    console.log(`Using ${source}.`);
    return;
  }
  console.error(
    [
      'No Firebase credentials found, so there is nothing to seed against.',
      '',
      envPath
        ? `Read ${envPath}, but it sets no FIREBASE_SERVICE_ACCOUNT_BASE64.`
        : 'There is no .env at the repo root (it is gitignored, so a fresh clone has none).',
      '',
      'To create one, from the repo root:',
      '  1. Firebase console -> Project settings -> Service accounts -> Generate new private key',
      '  2. cp .env.example .env',
      '  3. base64 -i ~/Downloads/<the-key>.json | tr -d "\\n"',
      '  4. Paste the result after FIREBASE_SERVICE_ACCOUNT_BASE64= in .env',
      '',
      'Or point at a key file directly, without a .env:',
      '  GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/key.json npm run seed:demo -w apps/api',
      '',
      'Either way the key is a full-access credential: keep it out of git and off shared machines.',
    ].join('\n'),
  );
  process.exit(1);
}

async function main() {
  const envPath = loadDotEnvIfPresent();
  requireCredentials(envPath);
  const app = initFirebaseAdmin(loadEnv());
  const db = getFirestore(app);
  const auth = getAuth(app);
  if (process.argv.includes('--reset')) await reset(db, auth);
  else await seed(db, auth);
}

// Run only when this file is the entry point, so importing buildDemoData (in tests) touches no network.
const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err instanceof Error ? (err.stack ?? err.message) : err);
    process.exit(1);
  });
}
