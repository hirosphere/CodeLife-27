import { State, st, Renn, Mel, ef } from "../meh/index.js";
export { State, st, Renn, Mel };
var vm;
(function (vm) {
    class Eval {
        code = st.ent("this.input.$");
        output = st.ent("[ output ]");
        input = st.ent("御茶ノ水,秋葉原,浅草橋");
        exec() {
            try {
                this.output.$ = eval(this.code.$);
            }
            catch (exc) {
                this.output.$ = String(exc);
            }
        }
    }
    vm.Eval = Eval;
})(vm || (vm = {}));
const Eval = (vm) => {
    return ef.div({}, ef.div({ class: "GC" }, Edit(vm.code, "15em", vm), Edit(vm.output, "5em", vm), Edit(vm.input, "5em", vm)));
};
const Edit = (text, height = "", vm) => {
    const keydown = (ev) => {
        const tx = ev.target;
        if (!(tx instanceof HTMLTextAreaElement))
            return;
        text.$ = tx.value;
        if ((ev.altKey || ev.ctrlKey) && ev.key == "]") {
            tx.setRangeText("\t", tx.selectionStart, tx.selectionEnd, "end");
            ev.preventDefault();
        }
        if ((ev.altKey || ev.ctrlKey) && ev.key == "Enter") {
            vm.exec();
            ev.preventDefault();
        }
    };
    const style = {
        height: height,
        fontFamily: "monospace",
        tabSize: "4ex",
        color: "hsl( 0 , 10% , 18% )"
    };
    return ef.textarea({ style, props: { value: text }, active: { keydown } });
};
export const EvalApp = () => {
    return ef.article({ class: "GC" }, ef.h2("Eval"), Eval(new vm.Eval));
};
//# sourceMappingURL=eval.js.map