/**
 * How a parameter moves to a new value. `exponential` moves by an even ratio, which sounds even for a cutoff or a
 * pitch, and needs every value above zero.
 */
export type Curve = 'linear' | 'exponential';

/** One effect setting that can be changed now or moved on the audio clock. */
export type Control = {
	/** Jump to a value at an audio time, or now. Cancels every change scheduled after that time. */
	set(value: number, time?: number): void;
	/**
	 * Move from the value at `from` to `value`, arriving at `to`. `from` defaults to now. Cancels every change
	 * scheduled after `from`.
	 */
	rampTo(value: number, to: number, from?: number): void;
	/** The value at an audio time, as scheduled so far. */
	valueAt(time: number): number;
};

/** The parts of an `AudioParam` a control drives. */
export type ParamTarget = Pick<
	AudioParam,
	'setValueAtTime' | 'linearRampToValueAtTime' | 'exponentialRampToValueAtTime' | 'cancelScheduledValues'
>;

export type ControlOptions = {
	param: ParamTarget;
	/** The audio clock in seconds. */
	now: () => number;
	initial: number;
	curve: Curve;
	min: number;
	max: number;
};

/** A point on the parameter's timeline. `ramp` is how the value travels to it from the point before. */
type Point = { time: number; value: number; ramp: Curve | null };

/** The value at `time` on a timeline sorted by time, following Web Audio's rules for ramps. */
const valueOn = (points: readonly Point[], time: number): number => {
	let previous = points[0];
	for (const point of points) {
		if (point.time <= time) {
			previous = point;
			continue;
		}
		if (!point.ramp) break;
		const progress = (time - previous.time) / (point.time - previous.time);
		return point.ramp === 'linear'
			? previous.value + (point.value - previous.value) * progress
			: previous.value * (point.value / previous.value) ** progress;
	}
	return previous.value;
};

/**
 * Wrap an `AudioParam` so it can be set or ramped from any time, even partway through an earlier ramp.
 *
 * The control keeps its own copy of the timeline, because `cancelAndHoldAtTime` is missing in Firefox and an
 * `AudioParam` cannot report what it will be at a later time.
 */
export const createControl = ({ param, now, initial, curve, min, max }: ControlOptions): Control => {
	const clamp = (value: number) => Math.min(max, Math.max(min, value));
	const ramp = (kind: Curve, value: number, time: number) =>
		kind === 'linear' ? param.linearRampToValueAtTime(value, time) : param.exponentialRampToValueAtTime(value, time);

	const start = now();
	const first = clamp(initial);
	let points: Point[] = [{ time: start, value: first, ramp: null }];
	param.setValueAtTime(first, start);

	/** Drop everything from `time` on, keeping the path up to it, and return the value there. */
	const cut = (time: number) => {
		const held = valueOn(points, time);
		const next = points.find((point) => point.time >= time);
		param.cancelScheduledValues(time);
		points = points.filter((point) => point.time < time);
		// Cancelling removed a ramp that was still under way at `time`, so ramp again to where it had reached.
		if (next?.ramp && next.time > time) {
			ramp(next.ramp, held, time);
			points.push({ time, value: held, ramp: next.ramp });
		}
		return held;
	};

	const set = (value: number, time = now()) => {
		cut(time);
		const target = clamp(value);
		param.setValueAtTime(target, time);
		points.push({ time, value: target, ramp: null });
	};

	return {
		set,
		rampTo(value, to, from = now()) {
			if (to <= from) return set(value, from);
			const held = cut(from);
			param.setValueAtTime(held, from);
			points.push({ time: from, value: held, ramp: null });
			const target = clamp(value);
			ramp(curve, target, to);
			points.push({ time: to, value: target, ramp: curve });
		},
		valueAt: (time) => valueOn(points, time)
	};
};
