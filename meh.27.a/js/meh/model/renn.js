import { ud, log } from "../prime.js";
import { Life, _COM_, _REFS_, _TERM_ } from "./life.js";
import { State } from "./state.js";
export class Renn extends Life {
    constructor(iv = [], com) {
        super(com);
        this.#_orders = iv.map((iv, pos) => new RealOrder(this, iv, pos));
        this.#_length = new State.Entity(this, iv.length);
    }
    ref(acts, refr) {
        const ref = new Renn.Ref(this, acts, refr);
        this[_REFS_].add(ref);
        ref.acts.create?.({ start: 0, next: this.len });
    }
    add(e, pos = this.len) {
        pos = this.rpos(pos);
        const o = new RealOrder(this, e, pos);
        this.#_orders.splice(pos, 0, o);
        this.update(pos + 1);
        this[_REFS_].forEach(ref => ref.acts.create?.({ start: pos, next: pos + 1 }));
        // log ( `[Renn] add ${ pos }` )
        return o;
    }
    delete(start, next = start + 1) {
        start = this.rpos(start);
        next = this.rpos(next);
        log(`[Renn] delete()`, start, next);
        if (next <= start)
            return;
        this.note_delete(start, next);
        const del = this.#_orders.splice(start, next - start);
        for (const o of del)
            Life.term(o);
        this.update(start);
    }
    clear() {
        this.note_delete(0, this.len);
        this.#_orders.forEach(o => Life.term(o));
        this.#_orders.length = 0;
        this.#_length.$ = 0;
    }
    get els() {
        return this.#_orders.map(o => o.target);
    }
    get length() { return this.#_length; }
    at(pos) {
        return this.#_orders[pos];
    }
    each(op) {
        this.#_orders.forEach((o, pos) => op(o.target, o, pos));
    }
    [_TERM_](isroot) {
        this.#_orders.length = 0;
        super[_TERM_](isroot);
    }
    /* */
    update(start) {
        this.#_length.$ = this.#_orders.length;
        let o;
        for (let pos = start; o = this.#_orders[pos]; pos++) {
            o.$ = pos;
        }
    }
    note_create(start, next) {
        this[_REFS_].forEach(ref => ref.acts.create?.({ start, next }));
    }
    note_sort(start, next) {
        this[_REFS_].forEach(ref => ref.acts.sort?.({ start, next }));
    }
    note_delete(start, next) {
        this[_REFS_].forEach(ref => ref.acts.delete?.({ start, next }));
    }
    rpos(pos) {
        return pos > this.len ? this.len : pos < 0 ? 0 : pos;
    }
    rrng(start, next) {
        start = this.rpos(start);
        next = this.rpos(next);
        return start <= next ? [start, next] : [next, start];
    }
    get len() { return this.#_length.$; }
    #_orders;
    #_length;
    [_REFS_] = new Set;
}
(function (Renn) {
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
    Renn.Ref = Ref;
})(Renn || (Renn = {}));
class RealOrder extends State.Entity {
    target;
    constructor(com, target, pos) {
        super(com, pos);
        this.target = target;
    }
    delete() {
        renn(this)?.delete(this.$);
    }
}
const renn = (o) => o[_COM_] instanceof Renn ? o[_COM_] : ud;
//# sourceMappingURL=renn.js.map