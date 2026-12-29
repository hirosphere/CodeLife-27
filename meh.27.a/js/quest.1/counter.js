import { ease, ef } from "../meh/index.js";
export const Counter = () => {
    const count = ease(0);
    return ef.div({ style: { display: "flex", gap: "1em" } }, ef.button({ passive: { click: () => count.$++ } }, "+"), ef.span(count));
};
//# sourceMappingURL=counter.js.map