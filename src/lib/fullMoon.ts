const SYNODIC_MONTH = 2_551_442_877; // The average time between full moons

/** Computed astronomical full moons. A Tide ends within hours of each one. */
export const FULL_MOONS = [
  '2027-01-22T12:17Z',
  '2027-02-20T23:23Z',
  '2027-03-22T10:43Z',
  '2027-04-20T22:27Z',
  '2027-05-20T10:58Z',
  '2027-06-19T00:44Z',
  '2027-07-18T15:44Z',
  '2027-08-17T07:28Z',
  '2027-09-15T23:03Z',
  '2027-10-15T13:46Z',
  '2027-11-14T03:25Z',
  '2027-12-13T16:08Z',
].map((date) => Date.parse(date));

/** Past the listed dates this is an estimate, which can be hours off. */
export function nextFullMoon(now: number) {
  const listed = FULL_MOONS.find((moon) => moon > now);
  if (listed) return listed;
  const last = FULL_MOONS[FULL_MOONS.length - 1];
  const months = Math.floor((now - last) / SYNODIC_MONTH) + 1;
  return last + months * SYNODIC_MONTH;
}
