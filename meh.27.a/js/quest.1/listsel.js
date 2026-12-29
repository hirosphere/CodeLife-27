import { st, Renn, Key, ef, each, ud } from "../meh/index.js";
export var vm;
(function (vm) {
    class Select {
        list;
        constructor(list) {
            this.list = list;
            ;
        }
        key = new Key(st.ent(ud));
    }
    vm.Select = Select;
})(vm || (vm = {}));
export var vc;
(function (vc) {
    vc.App1 = () => {
        const list = ["Il", "I", "Sam", "Sa", "O", "Yug", "Chil", "Pal"];
        const vm = {
            key: st.ent(ud),
            list: new Renn(list.map(title => ({ title })), ud)
        };
        return ef.article(ef.h2("ListSel"), ef.div({ style: { padding: "2em" } }, vc.Select(vm)));
    };
    vc.Select = (vm) => {
        return ef.ul({ class: "TABS" }, each(vm.list, (vm, o) => Item(o)));
    };
    const Item = (o) => {
        const vm = o.target;
        return ef.li({}, ef.span({}, vm.title));
    };
})(vc || (vc = {}));
//# sourceMappingURL=listsel.js.map