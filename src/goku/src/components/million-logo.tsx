import * as stylex from '@stylexjs/stylex';

/**
 * Million's mark, from SVGL (svgl.app/library/million.svg). Drawn in `currentColor` rather than
 * its purple gradient so it takes the colour of the text it sits beside.
 */
export function MillionLogo({ style }: { style?: stylex.StyleXStyles }) {
  return (
    <svg viewBox="0 0 256 182" fill="currentColor" aria-hidden="true" focusable="false" {...stylex.props(style)}>
      <path d="M64.995 153.355c11.777-16.858 35.745-28.399 63.396-28.399 27.65 0 51.62 11.54 63.397 28.4-11.778 16.856-35.746 28.397-63.397 28.397-27.651 0-51.619-11.54-63.396-28.398Z" />
      <path d="M64.567 28.097C76.337 11.418 100.289 0 127.923 0c27.633 0 51.586 11.418 63.356 28.097-11.77 16.679-35.723 28.097-63.356 28.097-27.634 0-51.586-11.418-63.356-28.097Z" />
      <path d="M129.133 91.209c-17.124 16.54-40.349 25.831-64.566 25.831-24.217 0-47.443-9.292-64.567-25.831l64.567-63.112 64.566 63.112Z" />
      <path d="M256 91.24c-17.124 16.54-40.35 25.831-64.567 25.831-24.217 0-47.443-9.292-64.567-25.831l64.567-63.143L256 91.24Z" />
    </svg>
  );
}
