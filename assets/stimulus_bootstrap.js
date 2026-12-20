import { startStimulusApp } from '@symfony/stimulus-bundle';
import NavController from './controllers/nav_controller.js';
import CursorController from './controllers/cursor_controller.js';

const app = startStimulusApp();
// register any custom, 3rd party controllers here
// app.register('some_controller_name', SomeImportedController);
app.register('nav', NavController);
app.register('cursor', CursorController);
