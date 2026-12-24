import type { Take } from './take-files';

/** "Take 4" after "Take 3", whatever the takes in between are called now. */
export function nextTakeName(takes: readonly Pick<Take, 'name'>[]): string {
	const numbers = takes.map(({ name }) => Number(/^Take (\d+)$/.exec(name)?.[1] ?? 0));
	return `Take ${Math.max(0, ...numbers) + 1}`;
}

/** A length of time as on a clock, such as 1:12 or 1:02:05. */
export function writeLength(seconds: number): string {
	const whole = Math.floor(seconds);
	const pad = (part: number) => String(part).padStart(2, '0');
	const [hours, minutes] = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60];
	return hours > 0 ? `${hours}:${pad(minutes)}:${pad(whole % 60)}` : `${minutes}:${pad(whole % 60)}`;
}

/** When a take was recorded, such as "Today, 9:58 PM". */
export function writeWhen(time: number, now = new Date(), locale?: string): string {
	const date = new Date(time);
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);
	const clock = date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
	if (date.toDateString() === now.toDateString()) return `Today, ${clock}`;
	if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${clock}`;
	const year = date.getFullYear() === now.getFullYear() ? undefined : 'numeric';
	return `${date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year })}, ${clock}`;
}

export function writeSize(bytes: number): string {
	const megabytes = bytes / 1e6;
	if (megabytes >= 1000) return `${(megabytes / 1000).toFixed(1)} GB`;
	return megabytes >= 10 ? `${Math.round(megabytes)} MB` : `${Math.max(0.1, megabytes).toFixed(1)} MB`;
}

/** A name that every system takes for a file. */
export function takeFileName(name: string, ending: 'wav' | 'mid'): string {
	const safe = name.replaceAll(/[\\/:*?"<>|\p{Cc}]/gu, '-').replace(/^\.+/, '');
	return `${safe.trim() || 'Take'}.${ending}`;
}

export function writeNoteCount(count: number): string {
	if (count === 0) return 'no notes';
	return count === 1 ? '1 note' : `${count} notes`;
}

/** The quietest level the meter shows. */
export const METER_FLOOR = -60;

/** A sample's size from 0 to 1 in decibels, no lower than the meter's floor. */
export const toDecibels = (peak: number) => Math.max(METER_FLOOR, 20 * Math.log10(peak));
