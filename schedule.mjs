export function buildSchedule({ attempts, initial, cap, deadline }) {
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 25) {
    throw new RangeError("Attempts must be a whole number from 1 to 25.");
  }
  if (![initial, cap].every((value) => Number.isInteger(value) && value >= 1 && value <= 86400)) {
    throw new RangeError("Delays must be whole seconds from 1 to 86,400.");
  }
  if (deadline !== undefined && (!Number.isInteger(deadline) || deadline < 0 || deadline > 604800)) {
    throw new RangeError("Deadline must be a whole number from 0 to 604,800 seconds.");
  }

  const schedule = [{ attempt: 1, delay: 0, elapsed: 0 }];
  let delay = Math.min(initial, cap);
  let elapsed = 0;
  for (let attempt = 2; attempt <= attempts; attempt++) {
    elapsed += delay;
    if (deadline !== undefined && elapsed > deadline) break;
    schedule.push({ attempt, delay, elapsed });
    delay = Math.min(delay * 2, cap);
  }
  return schedule;
}
