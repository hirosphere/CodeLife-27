/* part slot */
export const each = (target, create) => new EachSlot(target, create);
export const key = () => new KeySlot();
const slot_tag = Symbol();
export class PartSlot {
    [slot_tag] = slot_tag;
}
export class EachSlot extends PartSlot {
    renn;
    create;
    constructor(renn, create) {
        super();
        this.renn = renn;
        this.create = create;
    }
}
export class KeySlot extends PartSlot {
}
//# sourceMappingURL=dd.js.map