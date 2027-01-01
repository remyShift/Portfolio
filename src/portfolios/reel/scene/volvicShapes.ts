/** A shape of Volvic: filled, or drawn as a line this wide. */
export interface Shape {
  path: string;
  colour: string;
  width?: number;
  /** A line with straight ends. Otherwise they are round. */
  isCut?: boolean;
}

const GINGER = '#f58634';
const STRIPES = '#c2511a';
const WHITE = '#fff4e3';
const DARK = '#1b120c';
const PINK = '#ff9fb0';

// Every figure stands on y = 0, in its middle. Y goes down, as on a canvas.

export const HEAD: readonly Shape[] = [
  {
    path: 'M52-120L54-178L100-152C118-156 138-156 154-152L200-180L204-118C214-98 216-76 212-58C204-20 172 0 128 0C84 0 50-20 44-58C40-78 42-100 52-120Z',
    colour: GINGER,
  },
  { path: 'M66-138L67-158L86-146ZM190-138L189-160L168-146Z', colour: PINK },
  {
    path: 'M128-84C142-84 148-66 166-58C182-50 184-26 166-14C154-5 142 0 128 0C114 0 102-5 90-14C72-26 74-50 90-58C108-66 114-84 128-84Z',
    colour: WHITE,
  },
  { path: 'M120-154h16l-3 34h-10ZM98-151h13l-1 22h-7ZM145-151h13l-5 22h-7Z', colour: STRIPES },
  { path: 'M118-50h20l-10 12Z', colour: DARK },
  { path: 'M128-38c-2 10-14 12-20 5M128-38c2 10 14 12 20 5', colour: DARK, width: 5 },
];

export const SHUT_EYES: readonly Shape[] = [
  { path: 'M70-68c6 12 22 12 28 0M158-68c6 12 22 12 28 0', colour: DARK, width: 8 },
];

export const OPEN_EYES: readonly Shape[] = [
  { path: 'M76 -74a10 14 0 1 0 20 0a10 14 0 1 0 -20 0Z', colour: DARK },
  { path: 'M162 -74a10 14 0 1 0 20 0a10 14 0 1 0 -20 0Z', colour: DARK },
];

export const CURLED_UP: readonly Shape[] = [
  { path: 'M-190 0C-215-95-140-172-20-172C95-172 165-120 172 0Z', colour: GINGER },
  {
    path: 'M-88-163C-96-130-92-112-84-98C-70-112-58-136-56-170ZM-22-172C-28-136-22-114-12-98C2-116 12-140 14-170ZM46-166C42-138 48-118 56-106C68-120 78-136 78-154Z',
    colour: STRIPES,
  },
  { path: 'M-172-24C-120-22-60-22-6-22', colour: GINGER, width: 46 },
  { path: 'M-132-23h18M-88-22h18', colour: STRIPES, width: 46, isCut: true },
  { path: 'M-30-22H-6', colour: WHITE, width: 46 },
];

export const ON_THE_MOVE: readonly Shape[] = [
  { path: 'M-150-120C-215-130-236-190-206-246', colour: GINGER, width: 38 },
  { path: 'M-212-228C-212-236-209-241-206-246', colour: WHITE, width: 38 },
  { path: 'M-90-80L-66-22M70-80L46-22', colour: STRIPES, width: 44 },
  {
    path: 'M-172-110C-172-168-130-184-70-180L70-178C130-176 150-140 142-100C134-62 100-54 60-56L-100-54C-150-54-172-72-172-110Z',
    colour: GINGER,
  },
  { path: 'M-98-54C-60-88 50-92 96-60C86-56 74-55 60-56Z', colour: WHITE },
  {
    path: 'M-122-178c-6 30-2 46 6 60c14-14 22-34 24-62ZM-62-180c-6 30-2 46 6 60c14-14 22-34 24-60ZM-4-179c-6 28-2 44 6 56c14-14 20-32 22-55Z',
    colour: STRIPES,
  },
  { path: 'M-136-84L-150-40M108-84L124-40', colour: GINGER, width: 44 },
  { path: 'M-151-32L-152-22M126-32L128-22', colour: WHITE, width: 44 },
];

export const FROM_BEHIND: readonly Shape[] = [
  { path: 'M50-20C130-10 176-50 156-112', colour: GINGER, width: 38 },
  { path: 'M160-92C160-100 158-106 156-112', colour: WHITE, width: 38 },
  { path: 'M-104 0C-124-70-92-150-54-176H54C92-150 124-70 104 0Z', colour: GINGER },
  {
    path: 'M-78-226L-80-296L-32-266C-12-271 12-271 32-266L80-296L78-226C88-208 90-190 86-176C76-146 44-134 0-134C-44-134-76-146-86-176C-90-190-88-208-78-226Z',
    colour: GINGER,
  },
  {
    path: 'M-9-268h18l-4 44h-10ZM-36-264h15l-2 28h-8ZM21-264h15l-5 28h-8ZM-40-128c24 10 56 10 80 0c-6 24-20 30-40 30s-34-6-40-30ZM-56-84c34 12 78 12 112 0c-8 26-28 32-56 32s-48-6-56-32ZM-60-36c36 12 84 12 120 0c-8 24-28 28-60 28s-52-4-60-28Z',
    colour: STRIPES,
  },
];

export const PEEKING: readonly Shape[] = [
  {
    path: 'M-78 -86L-80-156L-32-126C-12-131 12-131 32-126L80-156L78-86C88-68 92-40 90 0H-90C-92-40-88-68-78-86Z',
    colour: GINGER,
  },
  { path: 'M-65-106L-66-132L-44-118ZM65-106L66-132L44-118Z', colour: PINK },
  { path: 'M-9-128h18l-4 38h-10ZM-36-124h15l-2 24h-8ZM21-124h15l-5 24h-8Z', colour: STRIPES },
  { path: 'M0-34C14-34 20-16 38-8L44 0H-44L-38-8C-20-16-14-34 0-34Z', colour: WHITE },
  { path: 'M-61 -46a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z', colour: WHITE },
  { path: 'M23 -46a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z', colour: WHITE },
  { path: 'M-48 -44a10 15 0 1 0 20 0a10 15 0 1 0 -20 0Z', colour: DARK },
  { path: 'M36 -44a10 15 0 1 0 20 0a10 15 0 1 0 -20 0Z', colour: DARK },
  { path: 'M-10-14h20l-10 12Z', colour: DARK },
  {
    path: 'M-128 24V-6a24 24 0 0 1 48 0V24a24 20 0 0 1-48 0ZM80 24V-6a24 24 0 0 1 48 0V24a24 20 0 0 1-48 0Z',
    colour: WHITE,
  },
  { path: 'M-112 24v12M-96 24v12M96 24v12M112 24v12', colour: STRIPES, width: 5 },
];

export const LYING: readonly Shape[] = [
  { path: 'M-330-24C-400-20-424-70-396-112', colour: GINGER, width: 38 },
  { path: 'M-405-92C-403-100-400-106-396-112', colour: WHITE, width: 38 },
  { path: 'M-352 0C-372-90-310-128-230-122L-70-112C-20-106 0-60-6 0Z', colour: GINGER },
  { path: 'M-250 0C-200-34-90-34-40 0Z', colour: WHITE },
  {
    path: 'M-284-121c-10 30-6 50 4 64c14-14 24-36 26-66ZM-222-122c-10 30-6 50 4 64c14-14 24-36 26-62ZM-160-117c-8 28-4 44 4 56c14-14 20-32 22-54Z',
    colour: STRIPES,
  },
];

/** His arm over the edge of the letters, down to a height. */
export function armDownTo(height: number): readonly Shape[] {
  return [
    { path: `M-44-30C10-30 44-10 50 ${height}`, colour: GINGER, width: 42 },
    { path: `M50 ${height - 16}V${height}`, colour: WHITE, width: 42 },
  ];
}
