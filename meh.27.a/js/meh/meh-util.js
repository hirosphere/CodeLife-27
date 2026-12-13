export const ud = undefined;
export const log = console.log;
export const times = (length, fn) => {
    const rt = [];
    for (let i = 0; i < length; i++) {
        rt[i] = fn(i);
    }
    return rt;
};
//# sourceMappingURL=meh-util.js.map