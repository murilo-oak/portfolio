import { loadInOrder } from './pictures.js';
import './screen.js';

if (document.readyState === 'complete') loadInOrder();
else addEventListener('load', loadInOrder);
