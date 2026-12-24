type StoredFile = { bytes: Uint8Array<ArrayBuffer>; isOpen: boolean };

const refuse = (name: string) => Object.assign(new Error(name), { name });

/** A folder of the browser's file storage in memory, as a worker sees it, with room for `room` bytes. */
export class FakeFolder {
	readonly files = new Map<string, StoredFile>();
	room = Infinity;

	/** The folder with the type the site's code takes. */
	get handle(): FileSystemDirectoryHandle {
		return this as unknown as FileSystemDirectoryHandle;
	}

	get #used(): number {
		return [...this.files.values()].reduce((sum, { bytes }) => sum + bytes.length, 0);
	}

	// eslint-disable-next-line @typescript-eslint/require-await -- the browser's is async too
	async *keys() {
		yield* this.files.keys();
	}

	removeEntry(name: string): Promise<void> {
		const file = this.files.get(name);
		if (!file) return Promise.reject(refuse('NotFoundError'));
		if (file.isOpen) return Promise.reject(refuse('NoModificationAllowedError'));
		this.files.delete(name);
		return Promise.resolve();
	}

	getFileHandle(name: string, { create = false } = {}) {
		if (!this.files.has(name) && !create) return Promise.reject(refuse('NotFoundError'));
		const file = this.files.get(name) ?? { bytes: new Uint8Array(), isOpen: false };
		this.files.set(name, file);
		return Promise.resolve({
			getFile: () => Promise.resolve(new File([file.bytes], name)),
			createSyncAccessHandle: () => this.#open(file)
		});
	}

	#open(file: StoredFile) {
		if (file.isOpen) return Promise.reject(refuse('NoModificationAllowedError'));
		file.isOpen = true;
		const resize = (size: number) => {
			if (size > file.bytes.length && this.#used + size - file.bytes.length > this.room)
				throw refuse('QuotaExceededError');
			const resized = new Uint8Array(size);
			resized.set(file.bytes.subarray(0, size));
			file.bytes = resized;
		};
		const bytesOf = (data: ArrayBufferView) => new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
		return Promise.resolve({
			read: (into: ArrayBufferView, { at }: { at: number }) => {
				const part = file.bytes.subarray(at, at + into.byteLength);
				bytesOf(into).set(part);
				return part.length;
			},
			write: (data: ArrayBufferView, { at }: { at: number }) => {
				resize(Math.max(file.bytes.length, at + data.byteLength));
				file.bytes.set(bytesOf(data), at);
				return data.byteLength;
			},
			truncate: resize,
			getSize: () => file.bytes.length,
			flush: () => {},
			close: () => (file.isOpen = false)
		});
	}
}
