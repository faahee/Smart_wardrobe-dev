"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

interface DraggableItemProps {
    item: {
        id: number;
        image_url: string;
        name: string;
        category: string;
    };
    id?: string; // Optional ID override
}

export function DraggableItem({ item, id }: DraggableItemProps) {
    const uniqueId = id || `sidebar-${item.id}`;

    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: uniqueId,
        data: item,
    });

    // We DO NOT apply transform here because we are using DragOverlay.
    // This keeps the item in the list (dimmed) while the user drags the "ghost".
    const style = undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`relative aspect-square rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm group touch-none cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${isDragging ? 'opacity-50' : 'opacity-100'}`}
        >
            <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover pointer-events-none"
            />

            {/* Mini Overlay for info */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2 pointer-events-none">
                <div className="text-xs text-white truncate w-full font-medium">
                    {item.name}
                </div>
            </div>
        </div>
    );
}
