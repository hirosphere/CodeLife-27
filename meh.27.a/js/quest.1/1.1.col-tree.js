import { Life, State, ef, ud } from "../meh/index.js";
const log = console.log;
var vm;
(function (vm) {
    class Node extends Life {
        title;
        constructor(title, depth_limit, part_count, phase, com, path = [], lser_path = []) {
            super(com);
            this.title = title;
            const depth = path.length;
            const lig = 0.80 + (phase * 0.15);
            const hue = 40 + (depth - 1) * 30;
            this.bc = `hsl( ${hue} , 60% , ${lig * 100}% )`;
            if (path.length >= depth_limit)
                return;
            for (let i = 0; i < part_count; i++) {
                const p_phase = i / part_count;
                const lser = lser_path[depth] ?? 0;
                lser_path[depth] = lser + 1;
                const p_path = [...path, i];
                const p_depth = p_path.length;
                const part = new Node(`${p_path.join("")}`, depth_limit, part_count, p_phase, this, p_path, lser_path);
                this.parts.push(part);
            }
        }
        parts = [];
        bc = "";
        counter = new State.Entity(0, this);
    }
    vm.Node = Node;
})(vm || (vm = {}));
var vc;
(function (vc) {
    vc.App = () => {
        const node_vm = new vm.Node("Root", 5, 5, 0, ud);
        const nodes_el = Nodes(node_vm.parts);
        return ef.article({ life: node_vm }, ef.h2("Col Tree"), ef.div({ class: "GR" }, ef.button({ passive: { click: () => nodes_el.dispose() } }, "Node.dispose ()"), ef.button({ passive: { click: () => Life.term(node_vm) } }, "Life.term ()")), ef.div(nodes_el));
    };
    const Node = (vm) => ef.div({ class: "CT_NODE" }, ef.div({
        class: "CT_TITLE",
        style: { background: vm.bc },
        passive: { mousemove: () => vm.counter.mod(v => v + 1) }
    }, vm.title, " / ", vm.counter), Nodes(vm.parts));
    const Nodes = (vm) => ef.div({ class: "CT_PARTS" }, ...vm.map((vm) => Node(vm)));
})(vc || (vc = {}));
export const main = () => {
    return vc.App();
};
//# sourceMappingURL=1.1.col-tree.js.map