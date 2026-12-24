import { BACKLINE_NOTE_MAP, type NoteMap, STOCK_NOTE_MAP } from './note-map';

/** The layouts to pick from. */
export const LAYOUTS = [
	{ value: 'stock', label: 'M-VAVE stock (V16)', map: STOCK_NOTE_MAP },
	{ value: 'backline', label: 'Backline', map: BACKLINE_NOTE_MAP }
] as const satisfies readonly { value: string; label: string; map: NoteMap }[];

export type LayoutName = (typeof LAYOUTS)[number]['value'];

/** The keys of one MIDI device: a layout that was picked, or the notes that Set up keys heard. */
export type DeviceKeys = { readonly layout: LayoutName | 'heard'; readonly map: NoteMap };

export const keysOfLayout = (name: LayoutName): DeviceKeys => ({
	layout: name,
	map: LAYOUTS.find(({ value }) => value === name)?.map ?? STOCK_NOTE_MAP
});

const STORE_KEY = 'fm1-keys';

const isWhole = (value: unknown, from: number, to: number): value is number =>
	Number.isInteger(value) && Number(value) >= from && Number(value) <= to;

function readKeys(value: unknown): DeviceKeys | undefined {
	const { layout, map } = (value ?? {}) as { layout?: unknown; map?: Partial<Record<keyof NoteMap, unknown>> };
	const picked = LAYOUTS.find((each) => each.value === layout);
	if (picked) return keysOfLayout(picked.value);
	const { lowestNote, octaveStep, octavePresses } = map ?? {};
	const isMap = isWhole(lowestNote, 0, 127) && isWhole(octaveStep, 0, 127) && isWhole(octavePresses, 0, 10);
	return layout === 'heard' && isMap ? { layout, map: { lowestNote, octaveStep, octavePresses } } : undefined;
}

/** The devices that were set up, the last one at the end. */
export type SavedKeys = readonly { readonly device: string; readonly keys: DeviceKeys }[];

/** The keys kept in this browser. */
export function loadKeys(storage: Pick<Storage, 'getItem'>): SavedKeys {
	try {
		const saved = JSON.parse(storage.getItem(STORE_KEY) ?? '[]') as { device?: unknown; keys?: unknown }[];
		return saved.flatMap(({ device, keys: value }) => {
			const keys = readKeys(value);
			return keys && typeof device === 'string' ? [{ device, keys }] : [];
		});
	} catch {
		return [];
	}
}

export function saveKeys(storage: Pick<Storage, 'setItem'>, keys: SavedKeys): void {
	try {
		storage.setItem(STORE_KEY, JSON.stringify(keys));
	} catch {
		// Without storage they last until the page closes.
	}
}
