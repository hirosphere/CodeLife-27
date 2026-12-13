import { _TERM_ } from "./_SYMBOL_.js";
export class Life {
    ref() { }
    [_TERM_]() {
        this._refs.forEach(ref => ref);
    }
    _refs = new Set;
}
const act_term = (acts) => {
    acts.src = undefined;
};
//# sourceMappingURL=life.js.map