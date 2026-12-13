import * as dd from "./dd.js";
import { Node, Text } from "./node.js";
//const log = console.log ;
const log = (...args) => { };
const ud = undefined;
export const create_part_slot = (decls) => {
    return decls && new Parser(decls).next_slot(ud);
};
class Parser {
    decls;
    pos = 0;
    constructor(decls) {
        this.decls = decls;
    }
    next_slot(prev) {
        const decls = [];
        while (this.pos < this.decls.length) {
            const decl = this.decls[this.pos++];
            if (decl instanceof dd.PartSlot) {
                if (decls.length) {
                    prev = new StaticSlot(decls, this, prev);
                }
                let ps;
                if (decl instanceof dd.EachSlot)
                    ps = new RennSlot(decl, this, prev);
                else if (decl instanceof dd.KeySlot)
                    ps = new KeySlot(decl, this, prev);
                return prev ?? ps;
            }
            decl !== undefined && decls.push(decl);
        }
        if (decls.length)
            return new StaticSlot(decls, this, prev);
        return;
    }
}
export class PartSlot {
    prev;
    constructor(prev) {
        this.prev = prev;
        if (prev)
            prev.next = this;
    }
    make_node(decl) {
        if (decl instanceof Node)
            return decl;
        return new Text(decl);
    }
    next;
}
class StaticSlot extends PartSlot {
    decls;
    constructor(decls, rdr, prev) {
        super(prev);
        this.decls = decls;
        if (!decls)
            return;
        if (!this.contents)
            return;
        log(`[ctor] StaticSlot`);
        for (const decl of decls) {
            this.contents.push(this.make_node(decl));
        }
    }
    build(ce) {
        if (!this.contents)
            return;
        for (const node of this.contents) {
            node.build(ce);
        }
        this.next?.build(ce);
        this.decls = undefined;
    }
    dispose(isroot) {
        if (this.contents === undefined)
            return;
        for (const node of this.contents) {
            node.dispose(isroot);
        }
        this.contents = undefined;
        this.next?.dispose(isroot);
        log(`[dispose] Static Slot`);
    }
    contents = [];
}
class RennSlot extends PartSlot {
    decl;
    constructor(decl, rdr, prev) {
        super(prev);
        this.decl = decl;
        log(`[ctor] RennSlot`);
        rdr.next_slot(this);
    }
    build(ce) {
        log(`[build] RennSlot`);
        this.decl.renn.each(e => this.decl.create(e));
        this.next?.build(ce);
    }
    create(start, next) {
        ;
    }
    dispose(isroot) {
        log(`[dispose] RennSlot`);
        this.next?.dispose(isroot);
    }
}
class KeySlot extends PartSlot {
    decl;
    constructor(decl, rdr, prev) {
        super(prev);
        this.decl = decl;
        log(`[ctor] KeySlot`);
        rdr.next_slot(this);
    }
    build(ce) {
        log(`[build] KeySlot`);
        this.next?.build(ce);
    }
    dispose(isroot) {
        log(`[dispose] KeySlot`);
        this.next?.dispose(isroot);
    }
}
//# sourceMappingURL=part_slot.js.map