import { z } from 'zod';

// One set of rules, used by the browser form and by the API.
export const articleSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120, 'Title must be 120 characters or fewer.'),
  body: z.string().trim().min(20, 'Body must be at least 20 characters.').max(5000, 'Body must be 5000 characters or fewer.'),
  tags: z
    .array(z.string().regex(/^[a-z0-9-]{2,24}$/, 'Tags must be 2-24 characters: lowercase letters, numbers and hyphens only.'))
    .min(1, 'Add at least one tag.')
    .max(5, 'Use at most 5 tags.'),
  status: z.enum(['draft', 'published'], { message: 'Status must be draft or published.' }),
});

export function parseTags(input) {
  const list = Array.isArray(input) ? input : String(input ?? '').split(',');
  return [...new Set(list.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
}

// Returns { data } when valid, or { fields } with one message per field.
export function validate(input) {
  const result = articleSchema.safeParse({ ...input, tags: parseTags(input?.tags) });
  if (result.success) return { data: result.data, fields: null };
  const fields = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fields[key]) fields[key] = issue.message;
  }
  return { data: null, fields };
}
