import { COLOURS, STORAGE_KEY } from './colours';

const SHOW_THE_LAST_COLOUR = `(() => {
  try {
    const last = localStorage.getItem('${STORAGE_KEY}');
    if (!${JSON.stringify(COLOURS)}.includes(last)) return;
    const page = document.currentScript.parentElement;
    page.dataset.colour = last;
    page.querySelector(\`input[value=\${last}]\`).checked = true;
  } catch {}
})()`;

/**
 * Gives its parent, and the picker written before it, the colour that the visitor picked last time. Why a script of the
 * page: React comes long after the first image, and the page would change its colour in front of the visitor.
 */
export default function LastColour() {
  /* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- the script is written above, and React would escape its quotes */
  return <script dangerouslySetInnerHTML={{ __html: SHOW_THE_LAST_COLOUR }} />;
}
