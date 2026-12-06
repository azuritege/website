const FUNCTIONS: Record<string, (...args: number[]) => number> = {
    abs: Math.abs,
    min: Math.min,
    max: Math.max,
    round: Math.round,
    floor: Math.floor,
    ceil: Math.ceil,
    sqrt: Math.sqrt,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    pow: Math.pow,
};

const NAMES: Record<string, number> = { PI: Math.PI, SW: 800, SH: 600 };

export function evaluate(text: string): number {
    const tokens = text.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?|[A-Za-z_]\w*|\S/gi) ?? [];
    let pos = 0;

    function expect(symbol: string) {
        if (tokens[pos] !== symbol) throw new SyntaxError(`Expected "${symbol}"`);
        pos++;
    }

    function sum(): number {
        let result = product();
        while (tokens[pos] === "+" || tokens[pos] === "-") {
            const symbol = tokens[pos++];
            const next = product();
            result = symbol === "+" ? result + next : result - next;
        }
        return result;
    }

    function product(): number {
        let result = unary();
        while (tokens[pos] === "*" || tokens[pos] === "/" || tokens[pos] === "%") {
            const symbol = tokens[pos++];
            const next = unary();
            if (symbol === "*") result = result * next;
            else if (symbol === "/") result = result / next;
            else result = result % next;
        }
        return result;
    }

    function unary(): number {
        if (tokens[pos] === "-") {
            pos++;
            return -unary();
        }
        if (tokens[pos] === "+") {
            pos++;
            return unary();
        }
        return power();
    }

    function power(): number {
        const base = primary();
        if (tokens[pos] === "^") {
            pos++;
            return base ** unary();
        }
        return base;
    }

    function primary(): number {
        const token = tokens[pos++];
        if (token === undefined) throw new SyntaxError("Unexpected end");

        if (/^[\d.]/.test(token)) return Number(token);

        if (token === "(") {
            const result = sum();
            expect(")");
            return result;
        }

        if (/^[A-Za-z_]/.test(token)) {
            if (tokens[pos] === "(") {
                const fn = FUNCTIONS[token];
                if (!fn) throw new SyntaxError(`Unknown function "${token}"`);
                pos++;
                const args: number[] = [];
                if (tokens[pos] !== ")") {
                    args.push(sum());
                    while (tokens[pos] === ",") {
                        pos++;
                        args.push(sum());
                    }
                }
                expect(")");
                return fn(...args);
            }
            if (token in NAMES) return NAMES[token];
            throw new SyntaxError(`Unknown name "${token}"`);
        }

        throw new SyntaxError(`Unexpected "${token}"`);
    }

    const result = sum();
    if (pos < tokens.length) throw new SyntaxError(`Unexpected "${tokens[pos]}"`);
    if (!Number.isFinite(result)) throw new RangeError(`"${text}" is not a finite number`);
    return result;
}
