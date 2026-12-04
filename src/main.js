import './styles/main.css';
import { AppController } from './ui/appController.js';

window.addEventListener('DOMContentLoaded', () => {
  window.__mazeApp = new AppController();
});
