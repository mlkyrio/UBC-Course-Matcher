export function requireElement<T extends Element>(selector: string): T {
	const element = document.querySelector<T>(selector);

	if (element === null) {
		throw new Error("Missing element: " + selector);
	}

	return element;
}
