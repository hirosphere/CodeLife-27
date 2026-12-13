import { Life, _REFS_ } from "./life.js";
export class State extends Life {
    ref(acts) {
        const ref = new State.Ref(this, acts);
        this[_REFS_].add(ref);
        ref.acts.change?.(this.$);
        return ref;
    }
    [_REFS_] = new Set;
}
(function (State) {
    class Ref extends Life.Ref {
        src;
        acts;
        constructor(src, acts) {
            super(src, acts);
            this.src = src;
            this.acts = acts;
        }
    }
    State.Ref = Ref;
})(State || (State = {}));
(function (State) {
    State.ent = (iv) => new Entity(iv);
    class Entity extends State {
        constructor(iv) {
            super();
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