import { Life, _REFS_ } from "./life.js";
export class StateRo extends Life {
    ref(acts, refr) {
        const ref = acts instanceof State.Ref ? acts : new State.Ref(this, acts, refr);
        this[_REFS_].add(ref);
        ref.acts.change?.(this.$);
    }
    [_REFS_] = new Set;
}
export class State extends StateRo {
    mod(fn) { this.$ = fn(this.$); }
}
(function (State) {
    class Ref extends Life.Ref {
        src;
        acts;
        refr;
        constructor(src, acts, refr) {
            super(src, acts, refr);
            this.src = src;
            this.acts = acts;
            this.refr = refr;
        }
    }
    State.Ref = Ref;
})(State || (State = {}));
(function (State) {
    State.ent = (iv, com) => new Entity(com, iv);
    class Entity extends State {
        constructor(com, iv) {
            super(com);
            this.#_value = iv;
        }
        get $() {
            return this.#_value;
        }
        set $(new_v) {
            if (new_v === this.#_value)
                return;
            this.#_value = new_v;
            this[_REFS_].forEach(ref => ref.acts.change?.(new_v));
        }
        #_value;
    }
    State.Entity = Entity;
})(State || (State = {}));
export var st = State;
//# sourceMappingURL=state.js.map