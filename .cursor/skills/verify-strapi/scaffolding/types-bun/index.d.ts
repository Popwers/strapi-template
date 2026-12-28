/**
 * Fallback `bun:test` typings for verify-strapi launch when `@types/bun` is missing from `node_modules`.
 */
declare module 'bun:test' {
	interface ExpectMatchers {
		toBe(expected: unknown): void;
		toEqual(expected: unknown): void;
		toBeGreaterThan(expected: number): void;
		toBeLessThan(expected: number): void;
		toBeGreaterThanOrEqual(expected: number): void;
		toBeLessThanOrEqual(expected: number): void;
		toBeTruthy(): void;
		toBeFalsy(): void;
		toBeNull(): void;
		toBeUndefined(): void;
		toBeDefined(): void;
		toContain(expected: unknown): void;
		toThrow(expected?: unknown): void;
		toMatch(expected: unknown): void;
		toHaveProperty(key: string): void;
		not: ExpectMatchers;
	}

	interface TestFn {
		(name: string, fn: () => void | Promise<void>): void;
		each<T>(cases: readonly T[]): (name: string, fn: (value: T) => void | Promise<void>) => void;
	}

	export function describe(name: string, fn: () => void): void;
	export const test: TestFn;
	export function beforeAll(fn: () => void | Promise<void>): void;
	export function afterAll(fn: () => void | Promise<void>): void;
	export function beforeEach(fn: () => void | Promise<void>): void;
	export function afterEach(fn: () => void | Promise<void>): void;
	export function expect(actual: unknown): ExpectMatchers;
}
