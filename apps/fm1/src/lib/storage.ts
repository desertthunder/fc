/**
 * Asks the browser not to clear what the site saves. Firefox asks the visitor, so call it only once there is something
 * to keep.
 */
export async function keepStorage() {
	// Missing on an address without https.
	const storage = navigator.storage as StorageManager | undefined;
	try {
		if (storage && !(await storage.persisted())) await storage.persist();
	} catch {
		// The site works the same without it.
	}
}
