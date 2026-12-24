import '@fontsource/share-tech-mono/400.css';
import '@fontsource/space-mono/700.css';
import '@fontsource/vt323/400.css';
import './ui/styles.css';
import { loadSave } from './state/save';
import { loadSettings } from './state/settings';
import { showBootScreen } from './ui/boot';
import { setBrandMotion } from './ui/brand';
import { briefHinlegen } from './ui/brief';

const params = new URLSearchParams(location.search);

async function boot(): Promise<void> {
  if (import.meta.env.DEV && params.has('lab')) {
    const { runArtLab } = await import('./dev/artlab');
    runArtLab(document.getElementById('ui-root')!);
    return;
  }
  // Start fetching the engine first; the boot screen renders while it loads.
  const appModule = import('./game/app');
  const settings = loadSettings();
  setBrandMotion(settings.reducedMotion);
  document.body.classList.toggle('reduce-motion', settings.reducedMotion);
  const save = loadSave();
  const bootScreen = showBootScreen({ reduced: settings.reducedMotion, signal: save.ok && !!save.file.slots[0]?.chapterComplete });
  const { GameApp } = await appModule;
  const app = new GameApp();
  app.bootScreen = bootScreen;
  if (params.has('e2e') || params.has('debug')) {
    (window as unknown as { __ka3: unknown }).__ka3 = app;
  }
  app.start();
  briefHinlegen((boegen) => void app.openLetter(boegen));
}

void boot();
