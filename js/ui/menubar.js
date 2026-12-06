// js/ui/menubar.js
import { log } from '../core/log.js';

const ACTIONS = {
    'file-new':          'new',
    'file-open':         'open',
    'file-import-project':'importProject',
    'file-export-project':'exportProject',
    'file-import-channels': 'importChannels',
    'file-import-nsf': 'importNsf',
    'file-import-wav': 'importWav',
    'file-open-project': 'openProject',
	'file-project-settings': 'projectSettings',
    'file-save':         'save',
    'file-save-as':      'saveAs',
    'file-save-tracks':  'saveTracks',
    'file-save-channel-files': 'saveChannelFiles',
    'file-export-wav': 'exportWav',

    'edit-undo':         'undo',
    'edit-redo':         'redo',
    'edit-cut':          'cut',
    'edit-copy':         'copy',
    'edit-paste':        'paste',
    'edit-delete':       'del',

    'generate-arrangement-form':'arrangementForm',
    'generate-library': 'patternLibrary',
    'generate-reconstruction': 'reconstruction',
    'generate-compose':   'composeTrack',
    'generate-variation': 'varyTrack',
    'generate-recompose': 'recomposeTrack',

    'player-open':       'openPlayer',
    'player-save-playlist':  'savePlaylist',
    'player-clear-playlist': 'clearPlaylist',
};

export function mountMenubar(handlers = {}) {
    const menus = document.querySelectorAll('.menu');
    let openMenu = null;

    const closeAll = () => {
        menus.forEach(m => m.classList.remove('open'));
        openMenu = null;
    };

    menus.forEach(menu => {
        const btn = menu.querySelector('.menu-btn');
        btn?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (openMenu === menu) { closeAll(); return; }
            closeAll();
            menu.classList.add('open');
            openMenu = menu;
        });
    });

    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAll();
    });

    document.querySelectorAll('.menu-dropdown button[data-action]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = ACTIONS[btn.dataset.action];
            closeAll();
            if (!action) return;
            const fn = handlers[action];
            if (typeof fn === 'function') {
                try { Promise.resolve(fn()).catch(err => log(`Menu [${action}] failed: ${err}`, 'error')); }
                catch (err) { log(`Menu [${action}] failed: ${err}`, 'error'); }
            } else {
                log(`Menu [${action}] — not wired yet`, 'warn');
            }
        });
    });

    return {
        setEnabled(action, enabled) {
            const map = Object.entries(ACTIONS).find(([, a]) => a === action);
            if (!map) return;
            const btn = document.querySelector(`[data-action="${map[0]}"]`);
            if (btn) btn.disabled = !enabled;
        },
    };
}