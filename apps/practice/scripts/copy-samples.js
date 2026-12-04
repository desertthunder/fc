// Copies the sample files the app uses out of the Tonejs/audio submodule and into `static/samples`.
//
// Run before `dev` and `build`. The list of files is `src/lib/samples.json`, which the Credits page reads too, so a
// file cannot be shipped without being credited.
//
// The submodule is large, so it does not have to be checked out in full. When a needed file is missing, only the
// folders in the manifest are fetched, at the commit this repository pins.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(app, '..', '..');
const manifest = JSON.parse(readFileSync(join(app, 'src/lib/samples.json'), 'utf8'));
const vendor = join(root, manifest.submodule);

const git = (args, cwd = root) =>
	execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const wanted = manifest.collections.flatMap((collection) =>
	collection.files.map((file) => ({
		from: join(vendor, collection.folder, file),
		to: join(app, 'static/samples', collection.id, file)
	}))
);
const missing = () => wanted.filter((file) => !existsSync(file.from));

/** Fetch just the manifest's folders at the pinned commit, without downloading the rest of the submodule. */
const fetchFolders = () => {
	const pinned = git(['ls-tree', 'HEAD', manifest.submodule]).split(/\s+/)[2];
	const url = git(['config', '-f', '.gitmodules', `submodule.${manifest.submodule}.url`]).trim();
	if (!pinned || !url) throw new Error(`${manifest.submodule} is not a submodule of this repository`);
	console.log(`samples: fetching ${manifest.collections.map((c) => c.folder).join(', ')} from ${url}`);
	if (!existsSync(join(vendor, '.git'))) {
		git(['clone', '--quiet', '--filter=blob:none', '--no-checkout', '--depth', '1', url, vendor]);
	}
	git(['sparse-checkout', 'set', ...manifest.collections.map((c) => c.folder)], vendor);
	git(['fetch', '--quiet', '--depth', '1', '--filter=blob:none', 'origin', pinned], vendor);
	git(['checkout', '--quiet', '--detach', pinned], vendor);
};

if (missing().length) {
	try {
		fetchFolders();
	} catch (error) {
		console.error(`samples: could not fetch the submodule (${error.message})`);
	}
}
const stillMissing = missing();
if (stillMissing.length) {
	console.error(`samples: ${stillMissing.length} files are missing, starting with ${stillMissing[0].from}`);
	console.error('samples: run `git submodule update --init vendor/tone-audio` and try again');
	process.exit(1);
}

let copied = 0;
for (const { from, to } of wanted) {
	if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
	mkdirSync(dirname(to), { recursive: true });
	copyFileSync(from, to);
	copied++;
}
console.log(`samples: ${wanted.length} files ready, ${copied} copied`);
