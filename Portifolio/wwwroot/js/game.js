import { loadInOrder } from './pictures.js';

if (document.readyState === 'complete') loadInOrder();
else addEventListener('load', loadInOrder);
