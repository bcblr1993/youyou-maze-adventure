import './styles/main.css';
import { AppController } from './ui/appController.js';
import { TankController } from './tank/tankController.js';
import { ParkingController } from './parking/parkingController.js';
import { WaterSortController } from './watersort/waterSortController.js';

window.addEventListener('DOMContentLoaded', () => {
  let mazeApp = null;
  let tankApp = null;
  let parkingApp = null;
  let waterSortApp = null;

  const deactivateAll = () => {
    mazeApp?.deactivate();
    tankApp?.deactivate();
    parkingApp?.deactivate();
    waterSortApp?.deactivate();
  };

  const showHub = () => {
    deactivateAll();
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('screen--active'));
    document.getElementById('screen-hub')?.classList.add('screen--active');
  };

  mazeApp = new AppController({ deferInitialScreen: true, onBackToHub: showHub });
  tankApp = new TankController({ onBackToHub: showHub });
  parkingApp = new ParkingController({ onBackToHub: showHub });
  waterSortApp = new WaterSortController({ onBackToHub: showHub });

  window.__mazeApp = mazeApp;
  window.__tankApp = tankApp;
  window.__parkingApp = parkingApp;
  window.__waterSortApp = waterSortApp;

  const enterMaze = () => {
    deactivateAll();
    mazeApp.activate();
  };

  const enterTank = () => {
    deactivateAll();
    tankApp.activate();
  };

  const enterParking = () => {
    deactivateAll();
    parkingApp.activate();
  };

  const enterWaterSort = () => {
    deactivateAll();
    waterSortApp.activate();
  };

  document.getElementById('btn-hub-maze')?.addEventListener('click', enterMaze);
  document.getElementById('btn-hub-tank')?.addEventListener('click', enterTank);
  document.getElementById('btn-hub-parking')?.addEventListener('click', enterParking);
  document.getElementById('btn-hub-watersort')?.addEventListener('click', enterWaterSort);

  const params = new URLSearchParams(window.location.search);
  const game = params.get('game');
  const room = params.get('room');
  if (game === 'parking') {
    enterParking();
  } else if (game === 'watersort') {
    enterWaterSort();
  } else if (game === 'tank') {
    enterTank();
  } else if (game === 'maze' || (room && /^\d{4}$/.test(room))) {
    enterMaze();
  } else {
    showHub();
  }
});
