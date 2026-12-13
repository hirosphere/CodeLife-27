const log1 = console.log;
export const ud = undefined;
const _refs_ = Symbol();
const _term = Symbol();
const _acts = Symbol();
export class Life {
    /* 内部構成 */
    [_refs_] = new Set;
    [_term]() {
        log1(`[_term] ${this[_refs_] && ([...this[_refs_].values()].length)}`);
        this[_refs_]?.forEach(ref => ref[_acts].term?.());
        this[_refs_] = ud;
    }
    /* 公開メソッド */
    static ref(life, acts, refr) {
        let ref = new Ref(life, acts, refr);
        life[_refs_]?.add(ref);
        return ref;
    }
    static term(life) {
        life[_term]();
    }
}
export class Ref {
    target;
    acts;
    refr;
    constructor(target, acts, refr) {
        this.target = target;
        this.acts = acts;
        this.refr = refr;
        refr?.add(this);
    }
    get [_acts]() { return this.acts; }
    unref() {
        log1(`undef ${refid++}`);
        this.target?.[_refs_]?.delete(this);
    }
    [_term]() {
        this.refr?.delete(this);
        this.refr = ud;
    }
}
let refid = 1;
export class Refferer extends Set {
    dispose() {
        this.forEach(ref => ref.unref());
    }
}
/*  State  */
const _get = Symbol();
const _set = Symbol();
export class State extends Life {
    /* 公開メソッド */
    static ref(state, acts, refr) {
        let ref = new Ref(state, acts, refr);
        state[_refs_]?.add(ref);
        acts.change?.();
        return ref;
    }
    static get(state) {
        return state[_get]();
    }
    static set(state, new_v, actor) {
        state[_set](new_v, actor);
        return new_v;
    }
    static mod(state, fn) {
        return State.set(state, fn(State.get(state)));
    }
}
const change = (state) => state[_refs_]?.forEach(ref => ref[_acts].change?.());
(function (State) {
    /* Entity */
    const _entity = Symbol();
    class Entity extends State {
        constructor(new_v) {
            super();
            this[_entity] = new_v;
        }
        [_get]() {
            return this[_entity];
        }
        [_set](new_v) {
            if (new_v === this[_entity])
                return;
            this[_entity] = new_v;
            change(this);
        }
        [_entity];
    }
    State.Entity = Entity;
    class Agg extends State {
    }
    State.Agg = Agg;
})(State || (State = {}));
//# sourceMappingURL=life.js.map