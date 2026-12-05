import './styles/main.css';
import { AppController } from './ui/appController.js';
import { TankController } from './tank/tankController.js';

window.addEventListener('DOMContentLoaded', () => {
  let mazeApp = null;
  let tankApp = null;

  const showHub = () => {
    mazeApp?.deactivate();
    tankApp?.deactivate();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById('screen-hub')?.classList.add('screen--active');
  };

  mazeApp = new AppController({ deferInitialScreen: true, onBackToHub: showHub });
  tankApp = new TankController({ onBackToHub: showHub });

  window.__mazeApp = mazeApp;
  window.__tankApp = tankApp;

  const enterMaze = () => {
    tankApp.deactivate();
    mazeApp.activate();
  };

  const enterTank = () => {
    mazeApp.deactivate();
    tankApp.activate();
  };

  document.getElementById('btn-hub-maze')?.addEventListener('click', enterMaze);
  document.getElementById('btn-hub-tank')?.addEventListener('click', enterTank);

  const params = new URLSearchParams(window.location.search);
  const game = params.get('game');
  const room = params.get('room');
  if (game === 'tank') {
    enterTank();
  } else if (game === 'maze' || (room && /^\d{4}$/.test(room))) {
    enterMaze();
  } else {
    showHub();
  }
});
