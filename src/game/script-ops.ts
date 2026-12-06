import { moveItem } from "./move";
import { listsOf, type Script, type Statement } from "./script";

function everyList(script: Script, change: (list: Statement[]) => Statement[]): Script {
    const visit = (list: Statement[]): Statement[] =>
        change(
            list.map((statement) => {
                switch (statement.type) {
                    case "if":
                        return { ...statement, then: visit(statement.then), else: visit(statement.else) };
                    case "while":
                    case "for":
                        return { ...statement, body: visit(statement.body) };
                    default:
                        return statement;
                }
            }),
        );
    return script.map((event) => ({ ...event, actions: visit(event.actions) }));
}

export const addEvent = (script: Script, event: Script[number]) => [...script, event];

export const moveEvent = (script: Script, from: string, to: string): Script =>
    moveItem(script, script.findIndex((e) => e.id === from), script.findIndex((e) => e.id === to));

export const moveStatementTo = (script: Script, from: string, to: string) =>
    everyList(script, (list) =>
        moveItem(list, list.findIndex((s) => s.id === from), list.findIndex((s) => s.id === to)),
    );

export const removeEvent = (script: Script, id: string) => script.filter((event) => event.id !== id);

export function addStatement(script: Script, key: string, statement: Statement): Script {
    const addInto = (list: Statement[]): Statement[] =>
        list.map((item) => {
            switch (item.type) {
                case "if":
                    return {
                        ...item,
                        then: key === `${item.id}/then` ? [...item.then, statement] : addInto(item.then),
                        else: key === `${item.id}/else` ? [...item.else, statement] : addInto(item.else),
                    };
                case "while":
                case "for":
                    return { ...item, body: key === `${item.id}/body` ? [...item.body, statement] : addInto(item.body) };
                default:
                    return item;
            }
        });
    return script.map((event) =>
        event.id === key
            ? { ...event, actions: [...event.actions, statement] }
            : { ...event, actions: addInto(event.actions) },
    );
}

export const removeStatement = (script: Script, id: string) =>
    everyList(script, (list) => list.filter((statement) => statement.id !== id));

export const updateStatement = (script: Script, id: string, patch: Record<string, unknown>) =>
    everyList(script, (list) =>
        list.map((statement) => (statement.id === id ? ({ ...statement, ...patch } as Statement) : statement)),
    );

export const moveStatement = (script: Script, id: string, direction: -1 | 1) =>
    everyList(script, (list) => {
        const from = list.findIndex((statement) => statement.id === id);
        const to = from + direction;
        if (from < 0 || to < 0 || to >= list.length) return list;
        const moved = [...list];
        [moved[from], moved[to]] = [moved[to], moved[from]];
        return moved;
    });

export function findStatement(script: Script, id: string): Statement | undefined {
    let found: Statement | undefined;
    everyList(script, (list) => {
        found ??= list.find((statement) => statement.id === id);
        return list;
    });
    return found;
}

export function allStatements(script: Script): Statement[] {
    const found: Statement[] = [];
    everyList(script, (list) => {
        found.push(...list);
        return list;
    });
    return found;
}

export function listKeys(script: Script): string[] {
    const keys = script.map((event) => event.id);
    for (const statement of allStatements(script)) keys.push(...listsOf(statement).map((l) => l.key));
    return keys;
}
