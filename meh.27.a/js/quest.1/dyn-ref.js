import { State, st, ef, times, ud, } from "../meh/index.js";
var DM;
(function (DM) {
    class Node {
        constructor() {
            ;
        }
    }
    DM.Node = Node;
})(DM || (DM = {}));
var VM;
(function (VM) {
    class App {
        constructor() {
        }
        listset = times(7, i => new RefList(i));
    }
    VM.App = App;
    class RefList {
        depth;
        constructor(depth) {
            this.depth = depth;
            this.items = times(20, pos => new NodeRef(depth, pos));
            this.update();
        }
        update() {
            this.items.forEach((nref, i) => nref.bc.$ = col_bc(this.depth, i / 20));
        }
        items;
    }
    VM.RefList = RefList;
    const col_bc = (depth, ph) => {
        const hue = 50 + depth * 30;
        const lig = 0.88 + 0.12 * (1 - ph);
        return `hsl( ${hue} , 60% , ${lig * 100}% )`;
    };
    class NodeRef {
        depth;
        pos;
        constructor(depth, pos) {
            this.depth = depth;
            this.pos = pos;
            this.title = st.ent(`${depth}.${pos}`);
        }
        title;
        bc = new State.Entity(ud, "");
        count = st.ent(0);
    }
    VM.NodeRef = NodeRef;
})(VM || (VM = {}));
var VC;
(function (VC) {
    VC.App = () => {
        const vm = new VM.App;
        return ef.article({ class: "GC" }, ef.h2("Ref Col Tree"), ef.div({ class: "NR_BODY" }, VC.ListSet(vm.listset)));
    };
    VC.ListSet = (vm) => {
        return ef.div({ class: "NR_LIST_SET" }, ...vm.map(vm => VC.NodeList(vm)));
    };
    VC.NodeList = (vm) => {
        return ef.ul({ class: "NR_LIST" }, ...vm.items.map(vm => NodeRef(vm)));
    };
    const NodeRef = (vm) => {
        return ef.div({
            class: "NR_ITEM",
            style: { background: vm.bc },
            attrs: { title: vm.title.$ },
            passive: { mousemove: () => vm.count.$++ },
        }, ef.span(vm.count), "");
    };
})(VC || (VC = {}));
export const main = (ce) => {
    VC.App().build(ce);
};
//# sourceMappingURL=dyn-ref.js.map