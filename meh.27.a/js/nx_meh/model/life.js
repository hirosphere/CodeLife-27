import { ud } from "../prime.js";
export const _REFS_ = Symbol();
export const _TERM_ = Symbol();
export class Life {
    ref(acts) {
        const ref = new Life.Ref(this, acts);
        this[_REFS_].add(ref);
        return ref;
    }
    [_TERM_]() {
        this[_REFS_].forEach(ref => {
            ref.src = ud;
            ref.acts.term?.();
        });
    }
    [_REFS_] = new Set;
    /* */
    static term(lf) {
        lf[_TERM_]();
    }
}
(function (Life) {
    class Ref {
        src;
        acts;
        constructor(src, acts) {
            this.src = src;
            this.acts = acts;
        }
        un() {
            this.src?.[_REFS_].delete(this);
            this.src = ud;
        }
    }
    Life.Ref = Ref;
})(Life || (Life = {}));
//# sourceMappingURL=life.js.map