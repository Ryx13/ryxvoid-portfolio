// The public address of a project, certificate or post. The id at the end is
// what identifies it, so links keep working after a title changes.
export function itemPath(item) {
  const slug = String(item.title || '').normalize('NFKD').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
  return `/${item.category}/${slug ? `${slug}-` : ''}${encodeURIComponent(item.id)}`;
}

export function findByPath(pathname, items) {
  const [, category, slug = ''] = pathname.split('/');
  return items.find((i) => i.category === category && (slug === i.id || slug.endsWith(`-${i.id}`))) || null;
}
