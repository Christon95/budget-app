export interface OrderedAccount { id: string; name: string; arch?: boolean }

export function orderedAccounts<T extends OrderedAccount>(accounts: T[], sortMode: string | undefined, order: string[] | undefined, compare: (a: string, b: string) => number): T[] {
 const result = [...accounts];
 if (sortMode !== 'manual') return result.sort((a, b) => compare(a.name, b.name) || a.id.localeCompare(b.id));
 const positions = order || [];
 return result.sort((a, b) => {
  const ai = positions.indexOf(a.id), bi = positions.indexOf(b.id);
  return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi) || compare(a.name, b.name);
 });
}

export function moveAccountOrder(order: string[], id: string, target: string, after: boolean): string[] {
 const from = order.indexOf(id), targetIndex = order.indexOf(target);
 if (from < 0 || targetIndex < 0 || id === target) return order;
 const result = [...order];
 result.splice(from, 1);
 const insertionIndex = result.indexOf(target);
 result.splice(insertionIndex + (after ? 1 : 0), 0, id);
 return result;
}
