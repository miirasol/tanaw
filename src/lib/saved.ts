// Sample data that stays while the browser tab is open, shared by all screens.
import { useSyncExternalStore } from "react";

const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function read<T>(key: string, initial: T): T {
	if (!cache.has(key)) {
		const stored = sessionStorage.getItem(`tanaw:${key}`);
		cache.set(key, stored ? JSON.parse(stored) : initial);
	}
	return cache.get(key) as T;
}

/** Like useState, but kept across screens and refreshes. `initial` must not change. */
export function useSaved<T>(key: string, initial: T) {
	const value = useSyncExternalStore(
		subscribe,
		() => read(key, initial),
		() => initial,
	);
	const set = (next: T) => {
		cache.set(key, next);
		sessionStorage.setItem(`tanaw:${key}`, JSON.stringify(next));
		for (const listener of listeners) listener();
	};
	return [value, set] as const;
}
