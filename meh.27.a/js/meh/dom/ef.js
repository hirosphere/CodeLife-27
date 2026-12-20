import * as dd from "./dd.js";
import { StateRo } from "../model/index.js";
import { Element } from "./node.js";
const log = console.log;
const create_factory = (ns, type) => (first, ...remain) => {
    if (first instanceof Element ||
        first instanceof dd.PartSlot) {
        return new Element({ ns, type, parts: [first, ...remain] });
    }
    if (typeof first == "object") {
        if (first instanceof StateRo) {
            return new Element({ ns, type, parts: [first, ...remain] });
        }
        return new Element({ ns, type, spec: first, parts: remain });
    }
    if (first !== undefined) {
        return new Element({ ns, type, parts: [first, ...remain] });
    }
    return new Element({ ns, type });
};
class Handler {
    ns;
    constructor(ns) {
        this.ns = ns;
    }
    get(target, type) {
        let fac = this.fac_map.get(type);
        if (!fac) {
            fac = create_factory(this.ns, type);
            this.fac_map.set(type, fac);
        }
        return fac;
    }
    fac_map = new Map;
}
export const ef = new Proxy({}, new Handler(""));
export const sf = new Proxy({}, new Handler("http://www.w3.org/2000/svg"));
export const mf = new Proxy({}, new Handler(""));
//# sourceMappingURL=ef.js.map