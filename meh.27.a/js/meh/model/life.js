import { ud } from "../prime.js";
export const _COM_ = Symbol();
export const _PARTS_ = Symbol();
export const _REFS_ = Symbol();
export const _TERM_ = Symbol();
export class Life {
    constructor(com) {
        this[_COM_] = com;
        com && parts(com).add(this);
    }
    ref(acts, refr) {
        const ref = new Life.Ref(this, acts, refr);
        this[_REFS_]?.add(ref);
    }
    [_TERM_](isroot) {
        this[_PARTS_]?.forEach(part => part[_TERM_](false));
        this[_REFS_]?.forEach(ref => ref[_TERM_]());
        if (isroot)
            this[_COM_]?.[_PARTS_]?.delete(this);
        this[_REFS_] = ud;
        this[_PARTS_] = ud;
        this[_COM_] = ud;
    }
    [_COM_];
    [_PARTS_];
    [_REFS_] = new Set;
    /* */
    static set_com = (lf, com) => {
        lf[_COM_] && lf[_COM_][_PARTS_]?.delete(lf);
        lf[_COM_] = com;
        com?.[_PARTS_]?.add(lf);
    };
    static term(life) {
        life[_TERM_](true);
    }
}
const parts = (lf) => (lf[_PARTS_] ??= new Set);
(function (Life) {
    class Ref {
        src;
        acts;
        refr;
        constructor(src, acts, refr) {
            this.src = src;
            this.acts = acts;
            this.refr = refr;
            refr?.set(this);
        }
        un() {
            this.src?.[_REFS_]?.delete(this);
            this.src = ud;
        }
        [_TERM_]() {
            this.acts.term?.();
            this.src = ud;
            this.refr?.remove(this);
        }
    }
    Life.Ref = Ref;
})(Life || (Life = {}));
export class PolyRefr {
    set(ref) {
        this.#_refs?.add(ref);
    }
    remove(ref) {
        this.#_refs?.delete(ref);
    }
    dispose() {
        this.#_refs?.forEach(ref => ref.un());
        this.#_refs = ud;
    }
    #_refs = new Set;
}
//# sourceMappingURL=life.js.map