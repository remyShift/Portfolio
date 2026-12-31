import { COLOURS, type Colour } from '../colours';
import type { ColourWords } from '../helloWords';
import { LOOKS } from '../looks';
import { PUFF } from './styles';

interface ColourPickerProps {
  words: ColourWords;
  picked: Colour;
  onPick: (colour: Colour) => void;
}

/** A ball of each colour that the line can have. */
export default function ColourPicker({ words, picked, onPick }: ColourPickerProps) {
  return (
    <fieldset className={`${PUFF} upright:col-start-2 upright:flex-col upright:justify-self-end flex rounded-full`}>
      <legend className="sr-only">{words.legend}</legend>
      {COLOURS.map((colour) => (
        <label key={colour} title={words[colour]} className="grid size-12 cursor-pointer place-items-center">
          <input
            type="radio"
            name="colour"
            value={colour}
            checked={colour === picked}
            onChange={() => onPick(colour)}
            aria-label={words[colour]}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            style={{ backgroundColor: LOOKS[colour].line.color }}
            className="outline-ink size-7 rounded-full shadow-[inset_-3px_-4px_6px_#0004,inset_3px_4px_6px_#fff9] outline-offset-3 peer-checked:outline-3 peer-focus-visible:outline-3 peer-focus-visible:outline-dashed"
          />
        </label>
      ))}
    </fieldset>
  );
}
