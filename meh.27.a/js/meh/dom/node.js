import { ud } from "../prime.js";
import { create_part_slot } from "./part_slot.js";
import { State, Refr } from "../model/index.js";
const log = console.log;
export class Node {
    build(ce, rel = null) { }
    bind_value(src, update) {
        if (src instanceof State) {
            let change = () => update(src.$);
            src.ref({ change }, this.refr ??= new Refr);
        }
        else
            update(src);
    }
    dispose(isroot = true) {
        if (this.node && isroot)
            this.node.remove();
        this.node = undefined;
        this.refr = this.refr?.dispose();
    }
    node;
    refr;
}
export class Text extends Node {
    decl;
    constructor(decl) {
        super();
        this.decl = decl;
    }
    build(ce, rel) {
        this.node = document.createTextNode("");
        this.bind_value(this.decl, new_v => this.node && (this.node.textContent = String(new_v)));
        ce.insertBefore(this.node, rel);
        this.decl = undefined;
    }
}
export class Element extends Node {
    decl;
    constructor(decl) {
        super();
        this.decl = decl;
        if (!decl)
            return;
        this.parts = create_part_slot(decl.parts);
    }
    build(ce, rel = null) {
        let decl = this.decl;
        if (!decl)
            return;
        const el = this.node = document.createElement(decl.type);
        let spec = decl.spec;
        if (spec) {
            spec.life?.ref({ term: () => { this.dispose(); } }, this.refr ??= new Refr);
            this.build_class(el, spec.class);
            this.build_style(el, spec.style);
            this.build_attrs(el, spec.attrs, decl.ns);
            this.build_act(el, true, spec.passive);
            this.build_act(el, false, spec.active);
        }
        if (this.parts) {
            const fr = document.createDocumentFragment();
            this.parts.build(fr);
            el.appendChild(fr);
        }
        ce.insertBefore(el, rel ?? null);
        spec = undefined;
        this.decl = decl = undefined;
    }
    build_class(el, decl) {
        if (!decl)
            return;
        this.clist = new ClassList(el, decl);
    }
    build_style(el, decl) {
        if (!decl)
            return;
        for (const [prop, val] of Object.entries(decl)) {
            this.bind_value(val, val => el.style[prop] = val);
        }
    }
    build_attrs(el, decl, ns) {
        if (!decl)
            return;
        for (const [name, val] of Object.entries(decl)) {
            this.bind_value(val, val => set_attr(el, name, val, ns));
        }
    }
    build_act(el, passive, decl) {
        if (!decl)
            return;
        for (const [name, action] of Object.entries(decl)) {
            el.addEventListener(name, action, { passive });
        }
    }
    dispose(isroot = true) {
        log(`[dispose] Element ${this.node} ${isroot}`);
        super.dispose();
        this.clist = this.clist?.dispose();
        this.parts = this.parts?.dispose(false);
    }
    parts;
    clist;
}
const set_attr = (el, name, val, ns) => {
    ns ?
        val !== ud ? el.setAttributeNS(ns, name, val) : el.removeAttributeNS(ns, name) :
        val !== ud ? el.setAttribute(name, val) : el.removeAttribute(name);
};
class ClassList {
    el;
    constructor(el, decl) {
        this.el = el;
        this.liststr = decl;
    }
    set liststr(liststr) {
        if (!this.el)
            return;
        const prev = this.prev;
        const now = ClassList.to_set(liststr);
        prev && this.el.classList.remove(...prev.difference(now));
        this.el.classList.add(...now);
        this.prev = now;
    }
    prev;
    static to_set(liststr) {
        if (liststr == "")
            return new Set;
        const set = new Set(liststr.split(/\s+/g));
        return set;
    }
    dispose() {
        this.el = undefined;
        this.prev = undefined;
    }
}
//# sourceMappingURL=node.js.map