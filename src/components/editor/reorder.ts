import { useState, type DragEvent } from "react";

export function useReorder(ids: string[], move: (from: string, to: string) => void) {
    const [dragging, setDragging] = useState<string | null>(null);
    const [over, setOver] = useState<string | null>(null);

    const end = () => {
        setDragging(null);
        setOver(null);
    };

    const item = (id: string) => ({
        "data-reorder-item": "",
        "data-dragging": dragging === id || undefined,
        "data-drop":
            over === id && dragging !== null && dragging !== id ? (ids.indexOf(dragging) < ids.indexOf(id) ? "after" : "before") : undefined,
        onDragOver: (e: DragEvent<HTMLElement>) => {
            if (dragging === null || dragging === id) return;
            e.preventDefault();
            e.stopPropagation();
            e.dataTransfer.dropEffect = "move";
            setOver(id);
        },
        onDragLeave: (e: DragEvent<HTMLElement>) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((current) => (current === id ? null : current));
        },
        onDrop: (e: DragEvent<HTMLElement>) => {
            if (dragging === null) return;
            e.preventDefault();
            e.stopPropagation();
            if (dragging !== id) move(dragging, id);
            end();
        },
    });

    const handle = (id: string) => ({
        draggable: true,
        onDragStart: (e: DragEvent<HTMLElement>) => {
            e.stopPropagation();
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", id);
            const row = e.currentTarget.closest("[data-reorder-item]");
            if (row) e.dataTransfer.setDragImage(row, 0, 0);
            setDragging(id);
        },
        onDragEnd: end,
        onClick: (e: { stopPropagation: () => void; preventDefault: () => void }) => {
            e.preventDefault();
            e.stopPropagation();
        },
    });

    return { item, handle };
}
