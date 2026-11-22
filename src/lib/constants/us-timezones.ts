export const US_TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
] as const;

export type UsTimezone = (typeof US_TIMEZONES)[number];

export function isUsTimezone(value: string): value is UsTimezone {
  return US_TIMEZONES.some((zone) => zone === value);
}
