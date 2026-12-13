import { Life, _TERM_ } from "./life.js";
import { State } from "./state.js";
export class Renn extends Life {
    constructor(iv = [], com) {
        super(com);
        this.#_orders = iv.map((iv, pos) => new RealOrder(this, iv, pos));
        this.#_length = new State.Entity(this, iv.length);
    }
    get len() { return this.#_length.$; }
    get length() { return this.#_length; }
    get els() {
        return this.#_orders.map(o => o.target);
    }
    at(pos) {
        return this.#_orders[pos];
    }
    each(fn) {
        this.#_orders.forEach((o, pos) => fn(o.target, o, pos));
    }
    [_TERM_](isroot) {
        this.#_orders.length = 0;
        super[_TERM_](isroot);
    }
    #_orders;
    #_length;
}
(function (Renn) {
    class Ref extends Life.Ref {
    }
    Renn.Ref = Ref;
})(Renn || (Renn = {}));
class RealOrder extends State.Entity {
    constructor(com, target, pos) {
        super(com, pos);
        this.#_target = target;
    }
    get target() { return this.#_target; }
    #_target;
}
//# sourceMappingURL=renn.js.map