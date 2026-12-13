import { Life, State } from "./index.js";
const g1 = console.log;
/* class Renn */
export class Renn extends Life {
    add(e) { }
    clear() { }
    /*  */
    es = [];
}
/* class Order */
export class Order extends State.Entity {
    target;
    constructor(target, pos) {
        super(pos);
        this.target = target;
    }
}
//# sourceMappingURL=renn.js.map