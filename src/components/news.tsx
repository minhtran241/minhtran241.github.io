import { news } from '@/content/news';
import { Fold } from './fold';

export function News() {
  return (
    <div className="border-t border-rule pt-5">
      <Fold
        limit={5}
        noun="news"
        className="grid gap-3 pb-4"
        items={news.map((item) => (
          <li
            key={item.id}
            className="reveal grid sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-4"
          >
            <span className="text-soft tabular-nums">{item.date}</span>
            <p className="max-w-[66ch]">{item.text}</p>
          </li>
        ))}
      />
    </div>
  );
}
