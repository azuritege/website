import { useSyncExternalStore } from "react";

import * as ops from "./ops";
import { defaultGame } from "./default";
import { saveGameSoon, loadSavedGame } from "./storage";
import type { Script } from "./script";
import type { Entity, Game, Scene } from "./types";

export interface GameState {
    game: Game;
    sceneIndex: number;
    selectedEntity: string | null;
    dirty: boolean;
}

let state: GameState = { game: loadSavedGame() ?? defaultGame, sceneIndex: 0, selectedEntity: null, dirty: false };
const listeners = new Set<() => void>();

function setState(next: Partial<GameState>) {
    const previous = state.game;
    state = { ...state, ...next };
    if (state.game !== previous) saveGameSoon(state.game);
    listeners.forEach((listener) => listener());
}

export const getState = () => state;

export const getCurrentScene = (s: Pick<GameState, "game" | "sceneIndex"> = state): Scene => s.game.scenes[s.sceneIndex];

export function loadGame(game: Game) {
    setState({ game, sceneIndex: 0, selectedEntity: null, dirty: false });
}

export const newGame = (name: string) =>
    loadGame({ name: name.trim() || defaultGame.name, scenes: [{ name: "Main Scene", entities: [] }] });

export const markSaved = () => setState({ dirty: false });

export function renameGame(name: string) {
    name = name.trim();
    if (name) setState({ game: { ...state.game, name }, dirty: true });
}

export function setScene(sceneIndex: number) {
    setState({ sceneIndex, selectedEntity: null });
}

export function selectEntity(id: string | null) {
    setState({ selectedEntity: id });
}

function edit(fn: (entities: Entity[]) => Entity[], selectedEntity = state.selectedEntity) {
    const scenes = state.game.scenes.map((scene, i) =>
        i === state.sceneIndex ? { ...scene, entities: fn(scene.entities) } : scene,
    );
    setState({ game: { ...state.game, scenes }, selectedEntity, dirty: true });
}

export const addEntity = () => edit(ops.addEntity);
export const editScript = (id: string, change: (script: Script) => Script) =>
    edit((entities) => entities.map((e) => (e.id === id ? { ...e, script: change(e.script) } : e)));
export const reorderEntities = (from: string, to: string) => edit((e) => ops.reorderEntities(e, from, to));
export const reorderComponents = (id: string, from: string, to: string) => edit((e) => ops.reorderComponents(e, id, from, to));
export const renameEntity = (id: string, name: string) => edit((e) => ops.renameEntity(e, id, name));
export const removeEntity = (id: string) =>
    edit((e) => ops.removeEntity(e, id), state.selectedEntity === id ? null : state.selectedEntity);
export const addComponent = (id: string, name: string) => edit((e) => ops.addComponent(e, id, name));
export const removeComponent = (id: string, name: string) => edit((e) => ops.removeComponent(e, id, name));
export const addTag = (id: string, tag: string) => edit((e) => ops.addTag(e, id, tag));
export const removeTag = (id: string, tag: string) => edit((e) => ops.removeTag(e, id, tag));
export const setValue = (id: string, component: string, field: string, raw: string) =>
    edit((e) => ops.setValue(e, id, component, field, raw));

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useGameState() {
    return useSyncExternalStore(subscribe, getState);
}
