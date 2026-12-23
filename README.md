# Shivansh Bharti's portfolio

A single page built with React, Three.js and Motion. A set of small blocks follows the visitor down the page and builds a different object for each section. Live at https://shivanshbharti.github.io/React_Portfolio/

## Run it

```sh
npm install
npm run dev      # local site with live reload
npm test         # content and contact form
npm run lint
npm run build    # the finished site, in dist/
```

## Where things are

| To change | Look in |
| --- | --- |
| Any text, link, job, skill or project | `src/content/content.js` |
| Colours of the light and dark theme | `src/theme/palette.js` |
| A section of the page | `src/components/` |
| Layout and type | `src/index.css` |
| The 3D objects | `src/scene/forms.js` (shapes), `src/scene/bricks.js` (how blocks move between them) |
| Where the camera and the objects stand in each section | `POSES` in `src/scene/world.js` |
| The contact form | `src/contact/` |

The scene lines up with the page through `data-key`: each element that has it gets one entry in `POSES`, in order. A new job, point or project adds its own entry. A new job or project also needs an object in `FORMS`, in the same place in the order.

On screens narrower than 760 px the scene is not fixed behind the page. Each part has a `<Figure />` above its words, and the same scene draws each one's object into it (`aim` in `src/scene/world.js`).

Visitors get the light theme, whatever their device is set to, until they use the switch in the header. Their choice is remembered. With reduced motion turned on, nothing moves by itself. Without WebGL, the page shows without the 3D scene.

## Contact form

Messages are sent with [EmailJS](https://www.emailjs.com). The ids in `src/contact/sendMessage.js` are public by design. The address that receives the messages is set in the "To Email" field of the template in the EmailJS dashboard, not in this repository.

## Publishing

A push to `main` runs the tests, builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).
