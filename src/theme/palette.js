// Harbor, the site's colours, in a light and a dark theme. The page and the 3D scene both read from here.
// g: the ground of each part of the page, top to bottom. s: panels. t: headings. m: body text. a: accent. on: text on the accent. l: lines.
// The rest colours the blocks: ui, api and data are the three layers of the stack.
export const PALETTE = {
light: { g: ['#eef2f5', '#e1e8ee', '#d6dfe7', '#cad6e0'], s: '#fbfcfd', t: '#17283a', m: '#43566a', a: '#9c4530', on: '#ffffff', l: '#b3c1cd', ui: '#fbfdfe', api: '#3d5a76', data: '#7f9db8', data2: '#66849f', ink: '#28415a', b1: '#c97b63', b2: '#7f9db8', pipe: '#a9bccd', gate: '#e9eff4', hot: '#c4654b', req: '#dc9c4c' },
    dark: { g: ['#121a23', '#16212d', '#1a2836', '#1e2f3f'], s: '#293b4c', t: '#edf2f6', m: '#b9c7d3', a: '#eba48e', on: '#1b1310', l: '#40566a', ui: '#bccad6', api: '#34516c', data: '#52748f', data2: '#3f5c77', ink: '#22364a', b1: '#c97b63', b2: '#6f90ad', pipe: '#7891a8', gate: '#a9bac9', hot: '#e08a70', req: '#e9b872' }
};
