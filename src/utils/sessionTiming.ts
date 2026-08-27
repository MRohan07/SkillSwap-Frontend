export interface SessionTimeWindow {
  isRoomOpen: boolean;
  isTooEarly: boolean;
  isExpired: boolean;
  statusLabel: string;
  badgeClass: string;
  openTimeStr: string;
  closeTimeStr: string;
  startTimeStr: string;
  detailMessage: string;
}

/**
 * Parses time strings like:
 * "5:00 PM - 6:00 PM"
 * "5.00 pm"
 * "8:00 PM - 9:30 PM (IST)"
 * "17:00"
 * "Flexible"
 */
export function parseSessionDateTime(dateStr?: string, timeStr?: string, baseDate = new Date()): {
  sessionDate: Date;
  startTime: Date;
  openTime: Date;
  closeTime: Date;
  isValid: boolean;
  parsedTimeStr: string;
} {
  const targetDate = new Date(baseDate);
  const cleanDateStr = (dateStr || '').trim().toLowerCase();

  if (cleanDateStr.includes('tomorrow')) {
    targetDate.setDate(targetDate.getDate() + 1);
  } else if (cleanDateStr.includes('friday')) {
    const currentDay = targetDate.getDay();
    const daysUntilFriday = (5 - currentDay + 7) % 7 || 7;
    targetDate.setDate(targetDate.getDate() + daysUntilFriday);
  } else if (cleanDateStr.includes('saturday')) {
    const currentDay = targetDate.getDay();
    const daysUntilSat = (6 - currentDay + 7) % 7 || 7;
    targetDate.setDate(targetDate.getDate() + daysUntilSat);
  } else if (cleanDateStr.includes('sunday')) {
    const currentDay = targetDate.getDay();
    const daysUntilSun = (7 - currentDay + 7) % 7 || 7;
    targetDate.setDate(targetDate.getDate() + daysUntilSun);
  } else if (dateStr && !isNaN(Date.parse(dateStr))) {
    const parsedD = new Date(dateStr);
    targetDate.setFullYear(parsedD.getFullYear(), parsedD.getMonth(), parsedD.getDate());
  }

  // Parse time: match pattern like "5:00 PM", "5.00 pm", "17:00", "08:30 am"
  const rawTime = (timeStr || '').trim();
  const timeMatch = rawTime.match(/(\d{1,2})[:.](\d{2})?\s*(am|pm)?/i);

  if (!timeMatch) {
    // Default fallback: 5:00 PM today
    const fallbackStart = new Date(targetDate);
    fallbackStart.setHours(17, 0, 0, 0);
    const fallbackOpen = new Date(fallbackStart.getTime() - 60 * 60 * 1000);
    const fallbackClose = new Date(fallbackStart.getTime() + 60 * 60 * 1000);

    return {
      sessionDate: targetDate,
      startTime: fallbackStart,
      openTime: fallbackOpen,
      closeTime: fallbackClose,
      isValid: false,
      parsedTimeStr: '5:00 PM',
    };
  }

  let hours = parseInt(timeMatch[1], 10);
  const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
  const modifier = timeMatch[3] ? timeMatch[3].toLowerCase() : null;

  if (modifier === 'pm' && hours < 12) {
    hours += 12;
  }
  if (modifier === 'am' && hours === 12) {
    hours = 0;
  }

  const startTime = new Date(targetDate);
  startTime.setHours(hours, minutes, 0, 0);

  // Join window: Opens 1 hour before start, Closes 1 hour after start
  const openTime = new Date(startTime.getTime() - 60 * 60 * 1000);
  const closeTime = new Date(startTime.getTime() + 60 * 60 * 1000);

  const formatOpts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
  const parsedTimeStr = startTime.toLocaleTimeString([], formatOpts);

  return {
    sessionDate: targetDate,
    startTime,
    openTime,
    closeTime,
    isValid: true,
    parsedTimeStr,
  };
}

/**
 * Calculates the exact join window access for a session.
 * Rule:
 * "if class is at 5.00 pm then we can join the class only before 1 hour and it will be closed after 1 hour.
 * it means if class is at 5 then it opens at 4 and closes at 6."
 */
export function getSessionTimeWindow(
  dateStr?: string,
  timeStr?: string,
  isHost = false,
  bypassForTesting = false
): SessionTimeWindow {
  const { startTime, openTime, closeTime, parsedTimeStr } = parseSessionDateTime(dateStr, timeStr);
  const now = new Date();

  const formatOpts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
  const openTimeStr = openTime.toLocaleTimeString([], formatOpts);
  const closeTimeStr = closeTime.toLocaleTimeString([], formatOpts);
  const startTimeStr = parsedTimeStr || startTime.toLocaleTimeString([], formatOpts);

  // If host or testing bypass
  if (bypassForTesting) {
    return {
      isRoomOpen: true,
      isTooEarly: false,
      isExpired: false,
      statusLabel: 'Test Mode • Room Accessible',
      badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      openTimeStr,
      closeTimeStr,
      startTimeStr,
      detailMessage: `Class starts at ${startTimeStr}. Room window: ${openTimeStr} – ${closeTimeStr}.`,
    };
  }

  const isTooEarly = now.getTime() < openTime.getTime();
  const isExpired = now.getTime() > closeTime.getTime();
  const isRoomOpen = !isTooEarly && !isExpired;

  if (isRoomOpen) {
    const minsLeft = Math.max(1, Math.round((closeTime.getTime() - now.getTime()) / 60000));
    return {
      isRoomOpen: true,
      isTooEarly: false,
      isExpired: false,
      statusLabel: '🟢 Room Open Now',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-300 animate-pulse',
      openTimeStr,
      closeTimeStr,
      startTimeStr,
      detailMessage: `Class scheduled for ${startTimeStr}. Join window open until ${closeTimeStr} (${minsLeft}m remaining).`,
    };
  }

  if (isTooEarly) {
    const minsUntilOpen = Math.round((openTime.getTime() - now.getTime()) / 60000);
    const hoursUntilOpen = Math.floor(minsUntilOpen / 60);
    const remMins = minsUntilOpen % 60;
    const timeRemainingStr =
      hoursUntilOpen > 0 ? `${hoursUntilOpen}h ${remMins}m` : `${minsUntilOpen} mins`;

    return {
      isRoomOpen: isHost, // Host can enter early to prepare classroom
      isTooEarly: true,
      isExpired: false,
      statusLabel: `⏳ Opens at ${openTimeStr}`,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      openTimeStr,
      closeTimeStr,
      startTimeStr,
      detailMessage: `Class starts at ${startTimeStr}. Room unlocks 1 hour prior at ${openTimeStr} (in ${timeRemainingStr}).`,
    };
  }

  // Expired
  return {
    isRoomOpen: false,
    isTooEarly: false,
    isExpired: true,
    statusLabel: '🔒 Room Closed',
    badgeClass: 'bg-slate-100 text-slate-500 border-slate-200',
    openTimeStr,
    closeTimeStr,
    startTimeStr,
    detailMessage: `This session closed at ${closeTimeStr} (1 hour after class start time ${startTimeStr}).`,
  };
}
