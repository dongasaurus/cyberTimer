import { svg } from 'lit';

// A ringing alarm clock, drawn round its own centre for the 200 unit dial.
// Rounded for the plain theme, angular for the cyberpunk ones. Colours come from themes.js.

const ROUND = {
  body: 'M0 -23A31 31 0 0 1 0 39A31 31 0 0 1 0 -23Z',
  bell: 'M-14 0A14 14 0 0 1 14 0Z',
  waves: 'M-42 21A44 44 0 0 1 -42 -5M-51 27A55 55 0 0 1 -51 -11',
};
const ANGULAR = {
  body: 'M-13 -23H13L31 -5V21L13 39H-13L-31 21V-5Z',
  bell: 'M-14 0V-4L-7 -12H7L14 -4V0Z',
  waves: 'M-41 21L-45 14V2L-41 -5M-50 27L-55 17V-1L-50 -11',
};
const mirrored = (part) => [part, svg`<g transform="scale(-1 1)">${part}</g>`];

export function alarmIcon(angular) {
  const { body, bell, waves } = angular ? ANGULAR : ROUND;
  return svg`<g class=${angular ? 'clock' : 'clock round'} transform="translate(100 97) scale(1.15)">
    ${mirrored(svg`<path class="clock-line" d="M-19 32L-28 42" />
      <path class="clock-bell" d=${bell} transform="translate(-23 -23) rotate(-42)" />
      <path class="clock-wave" d=${waves} />`)}
    <path class="clock-line" d="M0 -23V-33M-6 -34H6" />
    <path class="clock-line clock-body" d=${body} />
    <path class="clock-hand" d="M0 -11V9L11 16" />
  </g>`;
}
