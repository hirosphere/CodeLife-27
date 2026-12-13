import { log, ease } from "./index.js";
import { Life } from "./model/index.js";
const life_quest = () => {
    log("LIFE_QUEST");
    const lf = new Life;
    const ref = lf.ref({ term: () => log("term") });
    Life.term(lf);
    ref.un();
};
const state_quest = (st) => {
    log("STATE_QUEST");
    (st) => { };
    const acts = {
        term: () => log(`state term`),
        change: (val) => log(`state change ${val}`),
    };
    let ref = st.ref(acts);
    st.$ += " Wo Wow";
    st.$ += " Wo Woww";
    st.$ += " Wo Wowww";
    let ro = st;
    ro.$ + "";
    Life.term(st);
};
var ease_quest;
(function (ease_quest) {
    (bool, num, com) => {
        bool.$ = false;
        bool.$ = true;
        num.$ = 555;
        com.$ = { eatable: false, count: 7777, title: "beauty", colors: [] };
        com.eatable.$ = false;
        com.count.$ *= 10;
        com.title.$ += " & perfect";
        com.colors.$ = [{ hue: 0, sat: 0, light: 0 }];
        com.colors.at(0)?.$.hue;
        com.colors.add({ hue: 30, sat: 50, light: 70 });
    };
    ease_quest.main = () => {
        log("EASE_QUEST");
        const st = ease(3);
        st.ref({ change: v => log(`[Ease] change`, v) });
        st.$++;
        st.$ *= 10;
    };
})(ease_quest || (ease_quest = {}));
export const main = () => {
    // life_quest () ;
    // state_quest ( st.ent ( "Wow" ) ) ;
    ease_quest.main();
};
//# sourceMappingURL=use_meh.js.map