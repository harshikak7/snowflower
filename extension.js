'use strict';

const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { getRendererScript, normalizeCompanion } = require('./renderer');

const MARKER_START = '<!-- SNOWFLOWER-START -->';
const MARKER_END = '<!-- SNOWFLOWER-END -->';
const MARKER_REGEX = /\s*<!-- SNOWFLOWER-START -->[\s\S]*?<!-- SNOWFLOWER-END -->/g;
const SCRIPT_FILE = 'snowflower.js';
const STATE_ENABLED = 'snowflower.enabled';

const WORKBENCH_RELATIVE = [
  'vs/code/electron-sandbox/workbench/workbench.html',
  'vs/code/electron-browser/workbench/workbench.html',
  'vs/code/electron-sandbox/workbench/workbench.esm.html',
  'vs/code/electron-browser/workbench/workbench.esm.html'
];

const COMPANION_ITEMS = [
  { id: 'catSnowman', label: '🐱⛄ Cat Snowman', detail: 'A cat-eared snowman with a tilted top hat, carrot nose, peach cheeks and a cozy red scarf' },
  { id: 'penguin', label: '🐧 Cozy Scarf Penguin', detail: 'A chubby penguin with glossy eyes, rosy cheeks, a yellow beak & feet and a red scarf' },
  { id: 'none', label: '❄️ Snow Only (No Companion)', detail: 'Just the falling snowflakes' }
];

const ROAM_SPEED_ITEMS = [
  { id: 'slow', label: '🐢 Slow stroll', detail: 'An unhurried little waddle' },
  { id: 'normal', label: '🚶 Normal', detail: 'The default walking pace' },
  { id: 'fast', label: '🏃 Fast', detail: 'A brisk, busy trot' }
];

const INTENSITY_ITEMS = [
  { id: 'gentle', label: '🌨️ Gentle Flurries', detail: 'A few slow, drifting flakes' },
  { id: 'cozy', label: '❄️ Cozy Snowfall', detail: 'A comfy, steady snowfall (default)' },
  { id: 'blizzard', label: '🌬️ Winter Blizzard', detail: 'Lots of fast, wind-swept snow' }
];

let statusBarItem;
let suppressConfigListener = false;

/* ------------------------------------------------------------------ *
 * Workbench file helpers
 * ------------------------------------------------------------------ */

function candidateRoots() {
  const roots = [];
  if (require.main && require.main.filename) roots.push(path.dirname(require.main.filename));
  if (vscode.env.appRoot) roots.push(path.join(vscode.env.appRoot, 'out'));
  return [...new Set(roots)];
}

function findWorkbenchHtml() {
  for (const root of candidateRoots()) {
    for (const rel of WORKBENCH_RELATIVE) {
      const full = path.join(root, rel);
      if (fs.existsSync(full)) return full;
    }
  }
  return null;
}

function readConfig() {
  const cfg = vscode.workspace.getConfiguration('snowflower');
  return {
    companion: normalizeCompanion(cfg.get('companion', 'catSnowman')),
    intensity: cfg.get('intensity', 'cozy'),
    hoverMessages: cfg.get('hoverMessages', true),
    typingSnowflake: cfg.get('typingSnowflake', true),
    roamSpeed: cfg.get('roamSpeed', 'normal')
  };
}

function isInjected(htmlPath) {
  try {
    return fs.readFileSync(htmlPath, 'utf8').includes(MARKER_START);
  } catch {
    return false;
  }
}

function isPermissionError(err) {
  return err && (err.code === 'EACCES' || err.code === 'EPERM');
}

function showPermissionHelp(htmlPath) {
  const how = process.platform === 'win32'
    ? 'Close VS Code, right-click it and choose "Run as administrator", then run the command again (only needed once).'
    : 'Quit VS Code and start it once with elevated rights (e.g. `sudo code --user-data-dir ~/.vscode-root`), or give your user write access to the VS Code install folder.';
  vscode.window.showErrorMessage(
    `Snowflower needs permission to modify VS Code's workbench file:\n${htmlPath}\n\n${how}`,
    { modal: true }
  );
}

function promptReload(message) {
  vscode.window.showInformationMessage(message, 'Reload Window', 'Later').then((choice) => {
    if (choice === 'Reload Window') vscode.commands.executeCommand('workbench.action.reloadWindow');
  });
}

/**
 * Write snowflower.js next to workbench.html and add (or refresh) the script tag
 * between the SNOWFLOWER markers. Returns true on success.
 */
function inject(context, { silent = false } = {}) {
  const htmlPath = findWorkbenchHtml();
  if (!htmlPath) {
    vscode.window.showErrorMessage(
      'Snowflower could not find VS Code\'s workbench.html. Your VS Code build may use an unsupported layout.'
    );
    return false;
  }

  const dir = path.dirname(htmlPath);
  const scriptPath = path.join(dir, SCRIPT_FILE);

  try {
    fs.writeFileSync(scriptPath, getRendererScript(readConfig()), 'utf8');

    const html = fs.readFileSync(htmlPath, 'utf8').replace(MARKER_REGEX, '');
    // Cache-buster so a plain window reload always picks up the latest script.
    const tag = `\n${MARKER_START}<script src="${SCRIPT_FILE}?v=${Date.now()}"></script>${MARKER_END}\n`;
    const patched = html.includes('</html>')
      ? html.replace('</html>', `${tag}</html>`)
      : html + tag;
    fs.writeFileSync(htmlPath, patched, 'utf8');
  } catch (err) {
    if (isPermissionError(err)) showPermissionHelp(htmlPath);
    else vscode.window.showErrorMessage(`Snowflower failed to inject: ${err.message}`);
    return false;
  }

  context.globalState.update(STATE_ENABLED, true);
  updateStatusBar(true);
  if (!silent) {
    promptReload('❄️ Snowflower is ready! Reload the window to let it snow. (If VS Code says your installation is "corrupt", that is expected — choose "Don\'t Show Again".)');
  }
  return true;
}

function remove(context) {
  const htmlPath = findWorkbenchHtml();
  if (!htmlPath) {
    vscode.window.showErrorMessage('Snowflower could not find VS Code\'s workbench.html.');
    return false;
  }

  try {
    const html = fs.readFileSync(htmlPath, 'utf8');
    if (html.includes(MARKER_START)) {
      fs.writeFileSync(htmlPath, html.replace(MARKER_REGEX, '\n'), 'utf8');
    }
    const scriptPath = path.join(path.dirname(htmlPath), SCRIPT_FILE);
    if (fs.existsSync(scriptPath)) fs.unlinkSync(scriptPath);
  } catch (err) {
    if (isPermissionError(err)) showPermissionHelp(htmlPath);
    else vscode.window.showErrorMessage(`Snowflower failed to remove itself: ${err.message}`);
    return false;
  }

  context.globalState.update(STATE_ENABLED, false);
  updateStatusBar(false);
  promptReload('Snowflower has been removed. Reload the window to melt the snow. 💧');
  return true;
}

/* ------------------------------------------------------------------ *
 * UI
 * ------------------------------------------------------------------ */

function updateStatusBar(enabled) {
  if (!statusBarItem) return;
  const { companion, intensity } = readConfig();
  const comp = COMPANION_ITEMS.find((c) => c.id === companion);
  const snow = INTENSITY_ITEMS.find((i) => i.id === intensity);
  statusBarItem.text = '❄️ Snowflower';
  statusBarItem.tooltip = new vscode.MarkdownString(
    `**Snowflower** — ${enabled ? 'snowing ☃️' : 'not active'}\n\n` +
    `Companion: ${comp ? comp.label : companion}  \n` +
    `Snow: ${snow ? snow.label : intensity}\n\n` +
    'Click to choose your companion & snow.'
  );
}

function markCurrent(items, currentId) {
  return items.map((item) => ({
    ...item,
    description: item.id === currentId ? '$(check) current' : undefined
  }));
}

/**
 * Steps 3 and 4 of the menu: on/off toggles plus walking speed.
 * Pressing Escape on a step keeps the current values for that step.
 */
async function pickExtras(current) {
  const result = {
    hoverMessages: current.hoverMessages,
    typingSnowflake: current.typingSnowflake,
    roamSpeed: current.roamSpeed
  };

  const toggles = [
    { id: 'hoverMessages', label: '💬 Hover messages', detail: 'Hover your companion to get a cute speech bubble' },
    { id: 'typingSnowflake', label: '❄️ Typing snowflake', detail: 'A tiny pixel snowflake drifts by the caret while you type' }
  ].map((t) => ({ ...t, picked: !!current[t.id] }));
  const picked = await vscode.window.showQuickPick(toggles, {
    title: 'Snowflower (3/4): Extras (Space to toggle, Enter to confirm)',
    placeHolder: 'Checked items are on',
    canPickMany: true,
    ignoreFocusOut: true
  });
  if (picked) {
    for (const t of toggles) result[t.id] = picked.some((p) => p.id === t.id);
  }

  const speed = await vscode.window.showQuickPick(markCurrent(ROAM_SPEED_ITEMS, current.roamSpeed), {
    title: 'Snowflower (4/4): Companion walking speed',
    placeHolder: 'How fast should your companion roam?',
    ignoreFocusOut: true
  });
  if (speed) result.roamSpeed = speed.id;
  return result;
}

async function configure(context) {
  const current = readConfig();

  const companion = await vscode.window.showQuickPick(markCurrent(COMPANION_ITEMS, current.companion), {
    title: 'Snowflower (1/4): Choose your companion',
    placeHolder: 'Who should roam along the bottom of your editor?',
    ignoreFocusOut: true
  });
  if (!companion) return;

  const intensity = await vscode.window.showQuickPick(markCurrent(INTENSITY_ITEMS, current.intensity), {
    title: 'Snowflower (2/4): Choose your snowfall',
    placeHolder: 'How much snow would you like?',
    ignoreFocusOut: true
  });
  const intensityId = intensity ? intensity.id : current.intensity;
  const extras = await pickExtras(current);

  const cfg = vscode.workspace.getConfiguration('snowflower');
  suppressConfigListener = true;
  try {
    await cfg.update('companion', companion.id, vscode.ConfigurationTarget.Global);
    await cfg.update('intensity', intensityId, vscode.ConfigurationTarget.Global);
    for (const key of ['hoverMessages', 'typingSnowflake', 'roamSpeed']) {
      if (extras[key] !== current[key]) await cfg.update(key, extras[key], vscode.ConfigurationTarget.Global);
    }
  } finally {
    suppressConfigListener = false;
  }

  if (inject(context, { silent: true })) {
    promptReload(`❄️ Snowflower updated: ${companion.label} with ${(intensity || INTENSITY_ITEMS.find((i) => i.id === intensityId)).label}. Reload to see the change.`);
  }
}

/* ------------------------------------------------------------------ *
 * Activation
 * ------------------------------------------------------------------ */

function activate(context) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  statusBarItem.command = 'snowflower.configure';
  statusBarItem.name = 'Snowflower';
  context.subscriptions.push(statusBarItem);

  const htmlPath = findWorkbenchHtml();
  const injected = htmlPath ? isInjected(htmlPath) : false;
  updateStatusBar(injected);
  statusBarItem.show();

  context.subscriptions.push(
    vscode.commands.registerCommand('snowflower.start', () => inject(context)),
    vscode.commands.registerCommand('snowflower.stop', () => remove(context)),
    vscode.commands.registerCommand('snowflower.configure', () => configure(context)),

    // Settings edited by hand (settings.json / Settings UI) → refresh the injected script.
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (suppressConfigListener || !e.affectsConfiguration('snowflower')) return;
      const file = findWorkbenchHtml();
      if (file && isInjected(file)) {
        if (inject(context, { silent: true })) promptReload('❄️ Snowflower settings changed. Reload to apply them.');
      } else {
        updateStatusBar(false);
      }
    })
  );

  // VS Code updates replace workbench.html and wipe the injection — offer to bring the snow back.
  if (htmlPath && !injected && context.globalState.get(STATE_ENABLED)) {
    vscode.window
      .showInformationMessage('❄️ It looks like VS Code was updated and Snowflower was removed. Re-enable it?', 'Let it snow', 'No thanks')
      .then((choice) => {
        if (choice === 'Let it snow') inject(context);
        else if (choice === 'No thanks') context.globalState.update(STATE_ENABLED, false);
      });
  }
}

function deactivate() {}

module.exports = { activate, deactivate };
