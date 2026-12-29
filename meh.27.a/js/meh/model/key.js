import { ud } from "../prime.js";
import { State, _TERM_ } from "./index.js";
export class Key extends State.Ref {
    target;
    constructor(target) {
        const acts = {
            term: () => this[_TERM_](),
            change: () => { }
        };
        super(target, acts);
        this.target = target;
    }
    match(key) {
        let rt = this.#_matches?.get(key);
        if (!rt) {
            rt = new RealMatch(this.target, key, key === this.target.$);
            this.#_matches?.set(key, rt);
        }
        return rt;
    }
    update() {
        const old = this.#_current !== ud ? this.#_matches?.get(this.#_current) : ud;
        if (old)
            old.$ = false;
        this.#_current = this.target.$;
        const now = this.#_matches?.get(this.#_current);
        if (now)
            now.$ = true;
    }
    [_TERM_]() {
        this.#_matches = ud;
        super[_TERM_]();
    }
    #_matches = new Map;
    #_current;
}
class RealMatch extends State.Entity {
    key;
    constructor(com, key, iv) {
        super(com, iv);
        this.key = key;
    }
}
//# sourceMappingURL=key.js.map