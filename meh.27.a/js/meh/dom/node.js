import { ud } from "../prime.js";
import { create_part_slot } from "./part_slot.js";
import { State, PolyRefr } from "../model/index.js";
const log = console.log;
export class Node {
    build(ce, rel = null) { }
    bind_value(src, update) {
        if (src instanceof State) {
            let change = () => update(src.$);
            src.ref({ change }, this.refr ??= new PolyRefr);
        }
        else
            update(src);
    }
    dispose(isroot = true) {
        if (this.node_ && isroot)
            this.node_.remove();
        this.node_ = undefined;
        this.refr = this.refr?.dispose();
    }
    get node() { return this.node_; }
    node_;
    refr;
}
export class Text extends Node {
    decl;
    constructor(decl) {
        super();
        this.decl = decl;
    }
    build(ce, rel) {
        this.node_ = document.createTextNode("");
        this.bind_value(this.decl, new_v => this.node_ && (this.node_.textContent = String(new_v)));
        ce.insertBefore(this.node_, rel);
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
        if (decl.parts)
            this.parts = create_part_slot(decl.parts, this);
    }
    build(ce, rel = null) {
        let decl = this.decl;
        if (!decl)
            return;
        const el = this.#_el = this.node_ = document.createElement(decl.type);
        let spec = decl.spec;
        if (spec) {
            spec.life?.ref({ term: () => { this.dispose(); } }, this.refr ??= new PolyRefr);
            this.build_class(el, spec.class);
            this.build_style(el, spec.style);
            this.build_props(el, spec.props);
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
    build_props(el, decl) {
        if (!decl)
            return;
        for (const [name, val] of Object.entries(decl)) {
            this.bind_value(val, val => el[name] = val);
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
        // log ( `[Element] dispose ${ this.#_el } ${ isroot }` ) ;
        super.dispose();
        this.clist = this.clist?.dispose();
        this.parts = this.parts?.dispose(false);
    }
    get el() { return this.#_el; }
    parts;
    clist;
    #_el;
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