type Remove = () => void;
export interface Colors { cab?: string; bed?: string; wheel?: string; bg?: string; from?: string; to?: string }
export interface Build { name: string; html: string; css: [selector: string, declarations: [property: string, value: string][]][] }
export const BUILDS: Build[];
export function mountXray(root: HTMLElement, options?: { button?: HTMLElement | null; radius?: number; intro?: 'once' | boolean }): Remove;
export function mountBench(el: HTMLElement, options?: { builds?: Build[]; speed?: number; hint?: string }): Remove;
export function mountMerge(el: HTMLElement): Remove;
export function mountCrane(el: HTMLElement, options: { form: HTMLFormElement; colors?: Colors }): Remove;
export function mountWreck(el: HTMLElement, options?: { word?: string; button?: HTMLElement | null; colors?: Colors }): Remove;
