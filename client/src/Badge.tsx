// The photo next to a mail, and a small face for how this person feels about the player.
import type { Badge } from '../../shared/types.ts'

export const SAYS = ['can\'t stand you', 'doesn\'t like you', 'isn\'t sure about you', 'likes you', 'likes you very much']
/** Mouths from very bad to very good, in a face of 16 by 16 pixels. */
const MOUTHS = ['M4 12h1v-1h1v-1h4v1h1v1h1v-1h-1v-1h-1v-1h-4v1h-1v1h-1z', 'M5 11h1v-1h4v1h1v-1h-1v-1h-4v1h-1z', 'M5 10h6v1h-6z', 'M5 10h1v1h4v-1h1v1h-1v1h-4v-1h-1z', 'M4 9h8v2h-1v1h-1v1h-4v-1h-1v-1h-1z']

export function Face({ mood }: { mood: number }) {
  return (
    <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1h-6v-1h-2v-1h-1v-2h-1v-6h1v-2h1v-1h2z" fill="#000" />
      <path d="M5 2h6v1h2v2h1v6h-1v2h-2v1h-6v-1h-2v-2h-1v-6h1v-2h2z" fill={mood < 1 ? '#ff8060' : '#ffff40'} />
      <path d="M5 5h2v2h-2zM9 5h2v2h-2z" />
      {mood < 1 && <path d="M4 3h1v1h1v1h-1v-1h-1zM11 3h1v1h-1v1h-1v-1h1z" />}
      <path d={MOUTHS[mood]} />
    </svg>
  )
}

export function BadgeCard({ badge, name }: { badge: Badge; name: string }) {
  const first = name.split(' ')[0]
  return (
    <figure className="badge">
      <img src={`${import.meta.env.BASE_URL}b/${badge.photo}.jpg`} alt={`Photo of ${name}.${badge.alt ? ` ${badge.alt}` : ''}`} width={120} height={150} />
      <figcaption><b>{name}</b>{badge.mood !== undefined && <span><Face mood={badge.mood} />{first} {SAYS[badge.mood]}.</span>}</figcaption>
    </figure>
  )
}
