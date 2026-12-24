export interface TruckColors { cab?: string; bed?: string; wheel?: string; bg?: string; from?: string; to?: string }
export interface HeroOptions { words?: string[]; slot?: HTMLElement; lot?: HTMLElement; breakpoint?: number; colors?: TruckColors }
export interface YardOptions { word?: string; colors?: TruckColors }
export function mountHero(hero: HTMLElement, options?: HeroOptions): () => void;
export function mountYard(el: HTMLElement, options?: YardOptions): () => void;
export function setPaused(on: boolean): void;
export function isPaused(): boolean;
