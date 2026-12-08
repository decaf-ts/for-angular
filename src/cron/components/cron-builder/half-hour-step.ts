/**
 * Cron cannot say "every 2.5 hours" in one expression, so a half-hour step is stored as two
 * `;`-joined expressions (full hours and half hours), counted from 00:00 of each day.
 * In the builder fields it is kept as the hour value `*\/2.5`.
 */
export function expandHalfStep(cron: string): string {
  const [, hour, ...rest] = cron.split(' ');
  const match = hour?.match(/^\*\/(\d+\.5)$/);
  if (!match) return cron;

  const step = Number(match[1]) * 60;
  if (step === 30) return ['*/30', '*', ...rest].join(' ');

  const times: number[] = [];
  for (let time = 0; time < 24 * 60; time += step) times.push(time);

  return [0, 30]
    .map((minute) => {
      const hours = times.filter((time) => time % 60 === minute).map((time) => Math.floor(time / 60));
      return [minute, hours.join(','), ...rest].join(' ');
    })
    .join(';');
}

/** Reverse of {@link expandHalfStep}: the builder fields for a stored half-hour step, or `null`. */
export function collapseHalfStep(value: string): string | null {
  const [first, second] = value.split(';').map((expression) => expression.split(' '));
  const step = second ? Number(second[1].split(',')[0]) + 0.5 : first[0] === '*/30' ? 0.5 : NaN;
  if (Number.isNaN(step)) return null;

  const cron = ['0', `*/${step}`, ...first.slice(2)].join(' ');
  return expandHalfStep(cron) === value ? cron : null;
}
