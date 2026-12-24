/** A stand-in for AudioContext that records what was built and scheduled. For tests only. */
type Call = [method: string, ...args: number[]];

const param = (calls: Call[]) => ({
	value: 0,
	setValueAtTime: (value: number, time: number) => calls.push(['setValueAtTime', value, time]),
	exponentialRampToValueAtTime: (value: number, time: number) => calls.push(['exponentialRamp', value, time]),
	linearRampToValueAtTime: (value: number, time: number) => calls.push(['linearRamp', value, time]),
	setTargetAtTime: (value: number, time: number, constant: number) => calls.push(['setTarget', value, time, constant])
});

export type FakeNode = {
	kind: string;
	type?: string;
	calls: Call[];
	connections: FakeNode[];
	frequency: ReturnType<typeof param>;
	gain: ReturnType<typeof param>;
	playbackRate: ReturnType<typeof param>;
	buffer?: unknown;
};

export const createFakeContext = () => {
	const nodes: FakeNode[] = [];
	const node = (kind: string): FakeNode & Record<string, unknown> => {
		const calls: Call[] = [];
		const made = {
			kind,
			calls,
			connections: [] as FakeNode[],
			get context() {
				return context;
			},
			frequency: param(calls),
			gain: param(calls),
			playbackRate: param(calls),
			connect: (target: FakeNode) => made.connections.push(target),
			disconnect: () => calls.push(['disconnect']),
			start: (time: number, offset?: number) =>
				calls.push(offset === undefined ? ['start', time] : ['start', time, offset]),
			stop: (time: number) => calls.push(['stop', time])
		};
		nodes.push(made);
		return made;
	};
	const context = {
		currentTime: 0,
		sampleRate: 48_000,
		state: 'suspended' as string,
		baseLatency: 0.01,
		resumed: 0,
		closed: 0,
		destination: node('destination'),
		createGain: () => node('gain'),
		createOscillator: () => node('oscillator'),
		createBiquadFilter: () => node('filter'),
		createBufferSource: () => node('source'),
		createBuffer: (_channels: number, length: number) => ({ length, getChannelData: () => new Float32Array(length) }),
		/** Decoding hands back a marker carrying the size of the file, so tests can tell buffers apart. */
		decodeAudioData: (data: ArrayBuffer) =>
			data.byteLength ? Promise.resolve({ decoded: data.byteLength }) : Promise.reject(new Error('empty file')),
		resume() {
			context.resumed++;
			context.state = 'running';
			return Promise.resolve();
		},
		close() {
			context.closed++;
			context.state = 'closed';
			return Promise.resolve();
		}
	};
	return { context, nodes, of: (kind: string) => nodes.filter((made) => made.kind === kind) };
};
