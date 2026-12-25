import './index.css';
import { bootstrapApp } from '@/app';

const rootElement = document.getElementById('app');

if (!rootElement) {
  throw new Error('Root mount element "#app" not found');
}

bootstrapApp(rootElement);
