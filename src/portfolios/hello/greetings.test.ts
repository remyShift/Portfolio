import { describe, expect, it } from 'vitest';
import { greetingsFrom } from './greetings';

describe('the greetings', () => {
  it('starts with the language of the visitor, then goes round the five others', () => {
    expect(greetingsFrom('fr').map(({ word }) => word)).toEqual([
      'salut',
      'hello',
      '안녕',
      'hola',
      'ciao',
      'こんにちは',
    ]);
    expect(greetingsFrom('en').map(({ word }) => word)).toEqual([
      'hello',
      'salut',
      '안녕',
      'hola',
      'ciao',
      'こんにちは',
    ]);
  });
});
