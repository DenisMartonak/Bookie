import { describe, expect, it } from 'vitest';

import { mapSearchDoc, mapWork } from './open-library.mapper';

describe('mapSearchDoc', () => {
  it('maps a complete search document', () => {
    const doc = {
      key: '/works/OL893415W',
      title: 'Dune',
      author_name: ['Frank Herbert'],
      cover_i: 11481354,
      number_of_pages_median: 604,
      first_publish_year: 1965,
    };
    expect(mapSearchDoc(doc)).toEqual({
      id: 'OL893415W',
      title: 'Dune',
      authors: ['Frank Herbert'],
      coverId: 11481354,
      totalPages: 604,
      year: 1965,
    });
  });

  it('uses empty/null values when optional fields are missing', () => {
    expect(mapSearchDoc({ key: '/works/OL1W', title: 'Untitled draft' })).toEqual({
      id: 'OL1W',
      title: 'Untitled draft',
      authors: [],
      coverId: null,
      totalPages: null,
      year: null,
    });
  });
});

describe('mapWork', () => {
  it('reads a description wrapped in { value }', () => {
    const json = { key: '/works/OL1W', description: { type: '/type/text', value: 'Spice.' } };
    expect(mapWork(json).description).toBe('Spice.');
  });

  it('turns Markdown links into plain text', () => {
    const json = {
      description:
        'Contains:\n- [Hobbit](https://openlibrary.org/works/OL262758W)\n- [The Two Towers](https://x.org/a_(b))',
    };
    expect(mapWork(json).description).toBe('Contains:\n- Hobbit\n- The Two Towers');
  });
});
