import { expect, it } from 'vitest';
import { noteValide } from './note';

it.each([1, 5])('accepte %s étoiles', (n) => expect(noteValide(n)).toBe(true));
it.each([0, 6, -1, 2.5, Number.NaN])('refuse %s étoiles', (n) => expect(noteValide(n)).toBe(false));
