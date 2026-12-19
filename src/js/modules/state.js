// src/js/modules/state.js
import { msg } from './render.js';

export const S = {
    lanc: [],
    contas: [],
    folgas: [],
    pagos: [],
    cfg: [],
    orc: [],
    metas: [],
    prefs: [],
    vals: [],
};

export function persist(S) {
    try {
        localStorage.setItem("cf27", JSON.stringify(S));
    } catch (e) {}
}

export function put(k, o, S, cols, render) {
    if (cols) {
        cols[k]
            .doc(o.id)
            .set(o)
            .catch(function () {
                msg("Não consegui salvar. Tente de novo.");
            });
    } else {
        var i = S[k].findIndex(function (x) {
            return x.id == o.id;
        });
        if (i < 0) S[k].push(o);
        else S[k][i] = o;
        persist(S);
        render();
    }
}

export function rem(k, id, S, cols, render) {
    if (cols) {
        cols[k]
            .doc(id)
            .delete()
            .catch(function () {
                msg("Não consegui excluir.");
            });
    } else {
        S[k] = S[k].filter(function (x) {
            return x.id != id;
        });
        persist(S);
        render();
    }
}
