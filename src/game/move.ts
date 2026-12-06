export function moveItem<T>(list: T[], from: number, to: number): T[] {
    if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return list;
    const moved = [...list];
    moved.splice(to, 0, ...moved.splice(from, 1));
    return moved;
}
