// src/js/main.js
import './platform.js';
import { S } from './modules/state.js';
import * as Utils from './modules/utils.js';
import * as Theme from './modules/theme.js';
import * as Render from './modules/render.js';
import * as Logic from './modules/logic.js';

// Expose necessary items to global scope
window.S = S;
window.IC = Utils.IC;
window.fmt = Utils.fmt;
window.esc = Utils.esc;
window.iso = Utils.iso;
window.dmy = Utils.dmy;
window.nid = Utils.nid;
window.Utils = Utils;
window.Theme = Theme;
window.Render = Render;
window.Logic = Logic;
window.$ = (i) => document.getElementById(i);

// Load legacy logic
import './app.js';

// Initialize Theme
Theme.applyTheme(window.tm || 'dark', document, window.$);
