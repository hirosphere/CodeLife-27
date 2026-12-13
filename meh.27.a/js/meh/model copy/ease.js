import { State } from "./state.js";
export function ease(iv) {
    if (iv instanceof Array)
        return new Row(iv);
    if (iv instanceof Object)
        return branch.create(iv);
    return (new State.Entity(iv));
}
/* Row */
export class Row extends State {
    constructor(iv) {
        super();
    }
    get $() {
        return [];
    }
    set $(new_v) { }
    at(pos) {
        return;
    }
    add(new_v) { }
    #_es = [];
}
var branch;
(function (branch) {
    class Entity extends State {
        constructor(iv) {
            super();
        }
        get $() {
            return {};
        }
        set $(new_v) { }
        tag = "Branch.Entity";
    }
    branch.Entity = Entity;
    function create(iv) {
        return new Entity(iv);
    }
    branch.create = create;
})(branch || (branch = {}));
//# sourceMappingURL=ease.js.map