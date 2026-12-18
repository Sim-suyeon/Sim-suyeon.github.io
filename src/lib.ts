import { getCollection } from 'astro:content';
import folders from './data/folders.json';

export type Node = { n: string; k: string; d?: string; c?: Node[] };

// 마크다운 노트들을 폴더 트리로 묶는다. 폴더 한국어 이름은 src/data/folders.json 에서.
export async function buildTree(): Promise<{ tree: Node; docs: { id: string; entry: any }[] }> {
  const entries = (await getCollection('notes')).filter((e) => !e.data.draft);
  const root: Node = { n: '', k: 'sim-suyeon', c: [] };
  const fmap = folders as Record<string, string>;
  const docs: { id: string; entry: any }[] = [];
  for (const e of entries) {
    const parts = e.id.split('/');
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      const key = parts.slice(0, i + 1).join('/');
      let next = node.c!.find((x) => x.n === seg && x.c);
      if (!next) {
        next = { n: seg, k: fmap[key] ?? seg, c: [] };
        node.c!.push(next);
      }
      node = next;
    }
    const d = e.data.date ? e.data.date.toISOString().slice(0, 10) : undefined;
    node.c!.push({ n: parts[parts.length - 1] + '.md', k: e.data.title, d });
    docs.push({ id: e.id, entry: e });
  }
  // 폴더 먼저, 그다음 글. 각각 이름순
  const sort = (n: Node) => {
    n.c?.sort((a, b) => (a.c ? 0 : 1) - (b.c ? 0 : 1) || a.n.localeCompare(b.n));
    n.c?.forEach(sort);
  };
  sort(root);
  // 최상위 폴더는 folders.json 에 적힌 순서대로 (행성 궤도 순서)
  const order = Object.keys(fmap).filter((k) => !k.includes('/'));
  root.c!.sort((a, b) => (order.indexOf(a.n) + 1 || 99) - (order.indexOf(b.n) + 1 || 99));
  return { tree: root, docs };
}

export function folderPaths(n: Node, prefix = ''): string[] {
  const out: string[] = [];
  for (const c of n.c ?? []) {
    if (c.c) {
      const p = prefix ? `${prefix}/${c.n}` : c.n;
      out.push(p, ...folderPaths(c, p));
    }
  }
  return out;
}
