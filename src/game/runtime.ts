import type { Script } from "./script";
import type { Scene, Value } from "./types";

interface FluoriteScene {
    objects: { name: string; components: { type: string; data: Record<string, Value> | { events: Script } }[] }[];
}

export function toFluoriteScene(scene: Scene): FluoriteScene {
    return {
        objects: scene.entities.map((entity) => ({
            name: entity.name,
            components: Object.entries(entity.components).map(([type, data]) =>
                type === "behavior" ? { type, data: { events: entity.script } } : { type, data },
            ),
        })),
    };
}
