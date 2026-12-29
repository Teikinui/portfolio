import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
export { seo, identity, contact, epitech, domains } from './content/portfolio';
export const render = () => renderToString(<StrictMode><App /></StrictMode>);
