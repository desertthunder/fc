/** How large the screen is shown: as large as the window allows, or this many pixels for each of its own. */
export const SCREEN_SIZES = [
	{ value: 'fit', label: 'Fit the window' },
	{ value: '1', label: '1x' },
	{ value: '2', label: '2x' },
	{ value: '3', label: '3x' },
	{ value: '4', label: '4x' }
] as const;

export const PICTURE_SIZES = [
	{ value: 'own', label: '240 by 240' },
	{ value: 'shown', label: 'The size shown' }
] as const;

export type ScreenSettings = {
	size: (typeof SCREEN_SIZES)[number]['value'];
	pictureSize: (typeof PICTURE_SIZES)[number]['value'];
	isSharp: boolean;
	isKeptAwake: boolean;
};

const STORE_KEY = 'fm1-screen';

export const FIRST_SETTINGS: ScreenSettings = { size: 'fit', pictureSize: 'own', isSharp: true, isKeptAwake: true };

/** The settings kept in this browser. One that is missing or unknown is as at the start. */
export function loadScreenSettings(storage: Pick<Storage, 'getItem'>): ScreenSettings {
	let saved: Partial<Record<keyof ScreenSettings, unknown>>;
	try {
		saved = (JSON.parse(storage.getItem(STORE_KEY) ?? '{}') ?? {}) as typeof saved;
	} catch {
		saved = {};
	}
	const { isSharp, isKeptAwake } = saved;
	return {
		size: SCREEN_SIZES.find(({ value }) => value === saved.size)?.value ?? FIRST_SETTINGS.size,
		pictureSize: PICTURE_SIZES.find(({ value }) => value === saved.pictureSize)?.value ?? FIRST_SETTINGS.pictureSize,
		isSharp: typeof isSharp === 'boolean' ? isSharp : FIRST_SETTINGS.isSharp,
		isKeptAwake: typeof isKeptAwake === 'boolean' ? isKeptAwake : FIRST_SETTINGS.isKeptAwake
	};
}

export function saveScreenSettings(storage: Pick<Storage, 'setItem'>, settings: ScreenSettings): void {
	try {
		storage.setItem(STORE_KEY, JSON.stringify(settings));
	} catch {
		// Without storage they last until the page closes.
	}
}
