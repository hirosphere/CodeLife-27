import { ease, ef, each } from "../meh/index.js";
var VM;
(function (VM) {
    class App {
        color = new HSLInput(ease({ hue: 90, sat: 0.6, light: 0.6 }));
    }
    VM.App = App;
    class HSLInput {
        constructor(iv) { }
    }
    VM.HSLInput = HSLInput;
    class Input {
        title;
        target;
        constructor(title, target) {
            this.title = title;
            this.target = target;
        }
    }
    VM.Input = Input;
})(VM || (VM = {}));
var VC;
(function (VC) {
    VC.App = () => {
        const vm = new VM.App;
        return ef.article({ class: "GC", attrs: { tabIndex: 1 } }, ef.h2("Ease Quest"), Quest());
    };
    const Input = (vm) => ef.div({ class: "GR  AC" }, ef.span(vm.title), ef.button({ passive: { click: () => vm.target.$ = 0 } }, "= 0"), ef.button({ passive: { click: () => vm.target.$ /= 7 } }, "/= 7"), ef.button({ passive: { click: () => vm.target.$-- } }, "--"), ef.button({ passive: { click: () => vm.target.$++ } }, "++"), ef.button({ passive: { click: () => vm.target.$ *= 13 } }, "*= 13"), Num(vm.target));
    const Num = (v) => ef.span({ style: { minWidth: "7em", background: "hsl( 45 , 3% , 97% )", padding: "0.3ex  1ex", textAlign: "left" } }, v);
    const B = (title, op) => ef.button({ passive: { click: op } }, title);
    const Quest = () => {
        const num = ease(0);
        const str = ease("****");
        const bool_t = ease(false);
        const row = ease([5, 6, 7]);
        const bra = ease({ h: 90, s: 0.6, l: 0.6, ar: ["eins", "deux", "tri"] });
        num.mod(v => v / 77);
        str.mod(v => v + "..");
        bool_t.$ = true;
        bool_t.$ = 0 != 0;
        bool_t.mod(v => 0 === num.$);
        bra.h.$ += 10;
        return ef.div({ class: "GC" }, ef.div({ class: "GR" }, Input({ title: "Number", target: num })), ef.div({ class: "GC" }, ef.h3("... ar.map"), ...row.renn.els.map((m, i) => Input({ title: `map ${i}`, target: m }))), ef.div({ class: "GC" }, ef.h3("each ( row )"), ef.div({ class: "GR" }, B("Clear", () => row.clear()), B("+N", () => row.add(rnd(20))), Num(row.length)), each(row.renn, (e, o) => ef.li(Input({ title: `each ${o.$}`, target: e }))), ef.div({ class: "GR" }, "Next")), ef.div({ class: "GC" }, each(row.renn, (e, o) => Ord(o))));
    };
    const Ord = (o) => {
        return ef.div({ class: "GR" }, B("D", () => o.delete()), Num(o.target));
    };
    const rnd = (n) => Math.floor(Math.random() * n);
})(VC || (VC = {}));
export const main = () => {
    return VC.App();
};
//# sourceMappingURL=ease-quest.js.map