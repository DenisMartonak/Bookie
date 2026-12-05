import type { SearchResult, WorkDetail } from '../models/book';

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === 'object' && value !== null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function workIdFromKey(key: string): string {
  return key.replace(/^\/works\//, '');
}

export function mapSearchDoc(doc: unknown): SearchResult | null {
  if (!isObject(doc) || typeof doc['key'] !== 'string' || typeof doc['title'] !== 'string') {
    return null;
  }
  const authors = Array.isArray(doc['author_name'])
    ? doc['author_name'].filter((a): a is string => typeof a === 'string')
    : [];

  return {
    id: workIdFromKey(doc['key']),
    title: doc['title'],
    authors,
    coverId: numberOrNull(doc['cover_i']),
    totalPages: numberOrNull(doc['number_of_pages_median']),
    year: numberOrNull(doc['first_publish_year']),
  };
}

export function mapWork(json: unknown): WorkDetail {
  const data = isObject(json) ? json : {};
  const id = typeof data['key'] === 'string' ? workIdFromKey(data['key']) : '';
  const raw = data['description'];

  let description: string | null = null;
  if (typeof raw === 'string') {
    description = raw;
  } else if (isObject(raw) && typeof raw['value'] === 'string') {
    description = raw['value'];
  }

  return { id, description: description === null ? null : cleanDescription(description) || null };
}

function cleanDescription(text: string): string {
  const [main] = text.split(/\n\s*-{5,}/);
  return main.replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, '$1').trim();
}
