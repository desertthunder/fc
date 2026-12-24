import { expect, it } from 'vitest';
import { pressLabel, pressSentence } from './step-text';

it('says a press as a label and as an instruction', () => {
	expect(pressLabel({ hold: 'A', button: 'Right', times: 2 })).toBe('A + Right, twice');
	expect(pressSentence({ button: 'A', times: 2 })).toBe('Press A, twice');
	expect(pressSentence({ hold: 'Select', button: 'Right' })).toBe('Hold Select and press Right');
	expect(pressSentence({ hold: 'A', button: 'Up', times: 3 })).toBe('Hold A and press Up, 3 times');
});
