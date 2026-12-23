import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** The home screen icon on iOS, which can't use icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    <svg
      role="presentation"
      width={size.width}
      height={size.height}
      viewBox="0 0 32 32"
      style={{ background: '#ff7a5c' }}
    >
      <path
        fill="none"
        stroke="#1d1011"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 23V9l8 9 8-9v14"
      />
    </svg>,
    size,
  );
}
