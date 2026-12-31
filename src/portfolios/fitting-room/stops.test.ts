import { describe, expect, it } from 'vitest';
import { STOPS } from './stops';

describe('the stops of the visit', () => {
  it('go from the name of Rémy through each project, then to the career and to the contact', () => {
    expect(STOPS).toEqual(['name', 'kasten', 'e-commerce', 'kicksfolio', 'drumn-learn', 'enigma', 'career', 'contact']);
  });
});
