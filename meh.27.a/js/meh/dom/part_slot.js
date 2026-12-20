import { ud, log } from "../prime.js";
import * as dd from "./dd.js";
import { Node, Text } from "./node.js";
export const create_part_slot = (decls, com) => {
    return decls && new Parser(decls, com).next_slot(ud);
};
class Parser {
    decls;
    com;
    pos = 0;
    constructor(decls, com) {
        this.decls = decls;
        this.com = com;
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
        // log ( `[dispose] Static Slot` ) ;
    }
    get first_node() {
        return this.contents?.[0]?.node;
    }
    contents = [];
}
class RennSlot extends PartSlot {
    decl;
    constructor(decl, rdr, prev) {
        super(prev);
        this.decl = decl;
        log(`[RennSlot] ctor`);
        this.#_com = rdr.com;
        const acts = {
            term: () => { },
            create: r => this.create(r),
            delete: r => this.delete(r),
        };
        decl?.renn.ref(acts);
        rdr.next_slot(this);
    }
    build(ce) {
        log(`[RennSlot] build()`);
        for (const node of this.#_nodes)
            node.build(ce);
        this.next?.build(ce);
    }
    create({ start, next }) {
        if (!this.decl)
            return;
        const ce = this.#_com?.el;
        const rel = (this.#_nodes[start]?.node ??
            this.next?.first_node);
        // log ( `[RennSlot] create() ${ start } < ${ next }` ) ;
        for (let pos = start; pos < next; pos++) {
            const o = this.decl.renn.at(pos);
            const node = o && this.decl.create(o.target, o);
            node && this.#_nodes.splice(pos, 0, node);
            ce && node?.build(ce, rel);
        }
    }
    delete({ start, next }) {
        log(`[RennSlot] delete ${start} < ${next}`);
        for (let pos = next - 1; pos >= start; pos--) {
            this.#_nodes[pos]?.dispose();
        }
        this.#_nodes.splice(start, next - start);
    }
    dispose(isroot) {
        log(`[dispose] RennSlot`);
        this.#_com = ud;
        this.#_nodes.length = 0;
        this.decl = ud;
        this.next?.dispose(isroot);
    }
    get first_node() {
        return this.#_nodes[0]?.node ?? this.next?.first_node;
    }
    #_nodes = [];
    #_com;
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
    get first_node() {
        return ud;
    }
}
//# sourceMappingURL=part_slot.js.map