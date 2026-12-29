import { describe, expect, it } from 'vitest';
import { FONT_IDS, FONT_PAIRINGS } from './fonts.js';

describe('FONT_PAIRINGS', () => {
	it('only references known font ids', () => {
		for (const pairing of FONT_PAIRINGS) {
			expect(FONT_IDS).toContain(pairing.heading);
			expect(FONT_IDS).toContain(pairing.body);
		}
	});

	it('includes the Technical IBM Plex Sans pairing', () => {
		expect(FONT_PAIRINGS).toContainEqual({ label: 'Technical', heading: 'plex', body: 'plex' });
	});
});
