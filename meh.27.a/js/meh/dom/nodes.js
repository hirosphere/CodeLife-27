import * as dd from "./dd.js";
import { Text } from "./node.js";
const log = console.log;
export const create_nodes = (decl) => {
    return new reader(decl).next_slot();
};
class reader {
    decls;
    pos = 0;
    constructor(decls) {
        this.decls = decls;
    }
    next_slot() {
        return new StaticNodes(this);
    }
    next_node() {
        const decl = this.decls[this.pos++];
        if (decl instanceof dd.PartSlot) {
            if (decl instanceof dd.EachSlot)
                new RennSlot(decl, this);
            else if (decl instanceof dd.KeySlot)
                new KeySlot(decl, this);
            return;
        }
        else if (typeof decl == "object")
            return decl; // Element
        else if (decl !== undefined)
            return new Text(decl);
        return;
    }
}
export class Nodes {
}
class StaticNodes extends Nodes {
    constructor(rdr) {
        super();
        this.content = [];
        while (true) {
            const node = rdr.next_node();
            if (node)
                this.content.push(node);
            else
                return;
        }
    }
    build(ce) {
        if (this.content === undefined)
            return;
        for (const node of this.content) {
            node.build(ce);
        }
    }
    dispose(isroot) {
        if (this.content === undefined)
            return;
        for (const node of this.content) {
            node.dispose(false);
        }
        delete this.content;
        log(`Nodes [ dispose ]`);
    }
    content;
}
class RennSlot extends Nodes {
    decl;
    constructor(decl, rdr) {
        super();
        this.decl = decl;
    }
    build(ce) {
        log(`RennSlot [ build ]`);
    }
    dispose(isroot) {
        log(`RennSlot [ dispose ]`);
    }
}
class KeySlot extends Nodes {
    decl;
    constructor(decl, rdr) {
        super();
        this.decl = decl;
    }
    build(ce) {
        log(`KeySlot [ build ]`);
    }
    dispose(isroot) {
        log(`KeySlot [ dispose ]`);
    }
}
//# sourceMappingURL=nodes.js.map