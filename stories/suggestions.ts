import type { Actions } from '../src/api';
export const suggestTags: Actions['suggestTags'] = async (query) => ({
  suggestions: ['sea', 'seaside', 'sunset', 'shore']
    .filter((tag) => tag.startsWith(query))
    .map((tag) => ({ tag, files: 1 }))
});
