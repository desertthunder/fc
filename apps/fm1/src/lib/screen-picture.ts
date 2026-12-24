/** The FM-1's screen is a square with this many pixels on each side. */
export const SCREEN_SIZE = 240;

export type Area = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/** Paints the next `count` pixels of an area in one RGB565 color. Returns `false` when they do not fit in it. */
export type PaintRun = (count: number, color: number) => boolean;

/** What the FM-1's screen shows. */
export class ScreenPicture {
	/** Red, green, blue and alpha of each pixel, as `ImageData` takes them. Black until something is painted. */
	readonly data = new Uint8ClampedArray(SCREEN_SIZE * SCREEN_SIZE * 4);

	constructor() {
		this.clear();
	}

	/** Makes it black. */
	clear(): void {
		this.data.fill(0);
		for (let at = 3; at < this.data.length; at += 4) this.data[at] = 255;
	}

	/** Starts at the top left of an area, and goes on row by row. `undefined` when the area is not on the screen. */
	paintIn({ x, y, width, height }: Area): PaintRun | undefined {
		if (width < 1 || height < 1 || x + width > SCREEN_SIZE || y + height > SCREEN_SIZE) return undefined;
		let painted = 0;
		return (count, color) => {
			const end = painted + count;
			if (end > width * height) return false;
			const red = ((color >> 11) * 255) / 31;
			const green = (((color >> 5) & 63) * 255) / 63;
			const blue = ((color & 31) * 255) / 31;
			for (; painted < end; painted++) {
				const at = ((y + Math.floor(painted / width)) * SCREEN_SIZE + x + (painted % width)) * 4;
				this.data[at] = red;
				this.data[at + 1] = green;
				this.data[at + 2] = blue;
			}
			return true;
		};
	}
}
