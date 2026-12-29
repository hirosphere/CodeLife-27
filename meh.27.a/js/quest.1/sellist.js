import { ef } from "../meh/index.js";
export var VC;
(function (VC) {
    VC.Select = (vm) => {
        return ef.ul({});
    };
    const Item = (vm) => ef.li({}, ef.span({}, vm.title));
})(VC || (VC = {}));
//# sourceMappingURL=sellist.js.map