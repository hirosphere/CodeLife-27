import { ud } from "../prime.js";
import { Life } from "./life.js";
import { State } from "./state.js";
import { Renn } from "./renn.js";
export function ease(iv, com) {
    if (iv instanceof Array)
        return new Row(com, iv);
    if (iv instanceof Object)
        return branch.create(com, iv);
    return (new State.Entity(com, iv));
}
/* Row */
export class Row extends State {
    constructor(com, iv = []) {
        super(com);
        this.#_renn = new Renn(iv.map(iv => ease(iv)), this);
        // log ( `[Row] ctor ${ this.#_renn.els.map ( e => e?.$ ) }` ) ;
    }
    get $() {
        return this.#_renn.els.map(e => e.$);
    }
    set $(new_v) { }
    get renn() { return this.#_renn; }
    at(pos) { return this.renn.at(pos)?.target; }
    add(new_v, pos) {
        const e = ease(new_v, ud);
        Life.set_com(e, this.renn.add(e, pos));
    }
    clear() {
        this.#_renn.clear();
    }
    get length() { return this.renn.length; }
    #_renn;
}
var branch;
(function (branch) {
    class Entity extends State {
        constructor(com, iv) {
            super(com);
            make_fields(this, iv);
            //	log ( `[Branch] ctor ${ Object.keys ( iv ) }` ) ;
        }
        get $() { return get_fields(this); }
        set $(nv) { set_fields(this, nv); }
        tag = "Branch.Entity";
    }
    branch.Entity = Entity;
    function create(com, iv) {
        return new Entity(com, iv);
    }
    branch.create = create;
    const make_fields = (ent, iv) => {
        for (const [name, value] of Object.entries(iv)) {
            ent[name] = ease(value, ent);
        }
    };
    const get_fields = (ent) => {
        const rt = {};
        for (const [name, st] of Object.entries(ent)) {
            if (st instanceof State)
                rt[name] = st.$;
        }
        return rt;
    };
    const set_fields = (ent, nv) => {
        for (const [name, st] of Object.entries(ent)) {
            if (st instanceof State)
                st.$ = nv[name];
        }
    };
})(branch || (branch = {}));
//# sourceMappingURL=ease.js.map