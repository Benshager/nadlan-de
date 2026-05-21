import { createRoot } from 'react-dom/client';
import App from './App.jsx';

const font = document.createElement('link');
font.href =
  'https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap';
font.rel = 'stylesheet';
document.head.appendChild(font);

const style = document.createElement('style');
style.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
document.head.appendChild(style);

createRoot(document.getElementById('root')).render(<App />);
