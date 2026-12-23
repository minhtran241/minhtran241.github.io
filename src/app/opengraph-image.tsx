import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/content/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const claim =
  'I study whether machine learning holds up outside the benchmark.';
const address = new URL(site.url).host;
export const alt = `${site.name}: ${claim}`;

async function get(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response;
}

/** The site's own typeface, cut down to the letters on the card. */
async function archivo(text: string) {
  const css = await get(
    `https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@88,700&text=${encodeURIComponent(text)}`,
  ).then((response) => response.text());
  const url = css.match(/url\((.+?)\) format\('truetype'\)/)?.[1];
  if (!url) throw new Error('Google Fonts returned no TrueType file');
  return get(url).then((response) => response.arrayBuffer());
}

const gap = 42;
const dots = Array.from({ length: 11 * 15 }, (_, i) => {
  const column = i % 11;
  const row = Math.floor(i / 11);
  return {
    id: i,
    x: 1200 - (10.5 - column) * gap,
    y: (row + 0.5) * gap,
    r: 2 + ((Math.sin(column * 0.8 + row * 0.9) + 1) / 2) ** 3 * 4,
    opacity: (column + 1) / 14,
  };
});

export default async function OpengraphImage() {
  const [font, photo] = await Promise.all([
    archivo(claim + site.name + address),
    readFile(join(process.cwd(), 'src/content/portrait.jpg'), 'base64'),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 64,
        background: '#ff7a5c',
        color: '#1d1011',
        fontFamily: 'Archivo',
      }}
    >
      <svg
        role="presentation"
        width={size.width}
        height={size.height}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {dots.map((dot) => (
          <circle
            key={dot.id}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill="#1d1011"
            opacity={dot.opacity}
          />
        ))}
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        {/* biome-ignore lint/performance/noImgElement: next/og draws plain images */}
        <img
          src={`data:image/jpeg;base64,${photo}`}
          alt=""
          width={132}
          height={132}
          style={{ borderRadius: 66 }}
        />
        <div style={{ fontSize: 44 }}>{site.name}</div>
      </div>
      <div
        style={{
          fontSize: 82,
          lineHeight: 1.04,
          letterSpacing: -1.5,
          maxWidth: 940,
        }}
      >
        {claim}
      </div>
      <div style={{ fontSize: 30 }}>{address}</div>
    </div>,
    { ...size, fonts: [{ name: 'Archivo', data: font, weight: 700 }] },
  );
}
