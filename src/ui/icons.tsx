type P = { size?: number };
const base = (size = 16) => ({ width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true as const, focusable: false as const });
export const ArrowDown = ({ size }: P) => <svg {...base(size)}><path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" /></svg>;
export const ArrowOut = ({ size }: P) => <svg {...base(size)}><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>;
export const Download = ({ size }: P) => <svg {...base(size)}><path d="M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11" /></svg>;
export const Mail = ({ size }: P) => <svg {...base(size)}><path d="M2 3.5h12v9H2zM2 4l6 4.8L14 4" /></svg>;
export const Plus = ({ size }: P) => <svg {...base(size)} className="icon-plus"><path d="M2.5 8h11" /><path d="M8 2.5v11" /></svg>;
export const Close = ({ size }: P) => <svg {...base(size)}><path d="m3 3 10 10M13 3 3 13" /></svg>;
