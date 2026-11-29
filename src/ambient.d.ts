// Ambient Node.js type declarations for server modules when @types/node is not installed
declare module 'node:crypto' {
	export function randomBytes(size: number): Uint8Array & { toString(encoding?: string): string };
	export function scryptSync(
		password: string,
		salt: string,
		keylen: number
	): Uint8Array & { toString(encoding?: string): string };
	export function createHmac(
		algorithm: string,
		key: string
	): {
		update(data: string): { digest(encoding: 'base64url' | 'hex'): string };
	};
	export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
}

declare var process: {
	env: Record<string, string | undefined>;
};

declare var Buffer: {
	from(input: string, encoding?: string): Uint8Array & { toString(encoding?: string): string };
};
