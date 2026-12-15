import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Album, AlbumTrack, PersonalRecordDetails, RecordCondition } from '../types'
import { AlbumArtwork } from './AlbumArtwork'

interface AlbumDetailProps {
  album: Album
  details?: PersonalRecordDetails
  onClose: () => void
  onSave: (albumId: string, details: PersonalRecordDetails) => void
}

const conditions: RecordCondition[] = ['Not graded', 'Mint', 'Near Mint', 'Very Good Plus', 'Very Good', 'Good']

interface TrackGroup {
  key: string
  label?: string
  disc: number
  tracks: AlbumTrack[]
}

function groupTracks(album: Album): TrackGroup[] {
  const tracks = album.tracks ?? []
  const isCd = album.format.includes('CD')
  const hasVinylSides = !isCd && tracks.some((track) => /^[A-Z]/.test(track.position))

  if (hasVinylSides) {
    const groups = new Map<string, AlbumTrack[]>()
    tracks.forEach((track) => {
      const side = track.position.match(/^[A-Z]+/)?.[0] ?? String(track.disc)
      groups.set(side, [...(groups.get(side) ?? []), track])
    })
    return Array.from(groups, ([side, sideTracks]) => ({
      key: `side-${side}`,
      label: `Side ${side}`,
      disc: sideTracks[0]?.disc ?? 1,
      tracks: sideTracks,
    }))
  }

  const groups = new Map<number, AlbumTrack[]>()
  tracks.forEach((track) => groups.set(track.disc, [...(groups.get(track.disc) ?? []), track]))
  const showDiscLabels = groups.size > 1
  return Array.from(groups, ([disc, discTracks]) => ({
    key: `disc-${disc}`,
    label: showDiscLabels ? `Disc ${disc}` : undefined,
    disc,
    tracks: discTracks,
  }))
}

function initialDetails(album: Album, details?: PersonalRecordDetails): PersonalRecordDetails {
  return details ?? {
    recordCondition: album.recordCondition,
    acquiredOn: album.acquiredOn ?? '',
    acquiredFrom: album.acquiredFrom ?? '',
    favorite: album.favorite,
    notes: '',
  }
}

export function AlbumDetail({ album, details, onClose, onSave }: AlbumDetailProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState<PersonalRecordDetails>(() => initialDetails(album, details))
  const [saved, setSaved] = useState(false)
  const isCd = album.format.includes('CD')
  const trackGroups = groupTracks(album)
  const releaseDisplay = album.releaseDate
    ? new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
        .format(new Date(`${album.releaseDate}T00:00:00Z`))
    : album.year.toString()

  useEffect(() => {
    setDraft(initialDetails(album, details))
    setSaved(false)
  }, [album.id])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  const update = <Key extends keyof PersonalRecordDetails>(key: Key, value: PersonalRecordDetails[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave(album.id, draft)
    setSaved(true)
  }

  return (
    <div className="detail-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="album-detail" role="dialog" aria-modal="true" aria-labelledby="album-detail-title">
        <button ref={closeRef} className="close-button" onClick={onClose} aria-label="Close album details">
          <span aria-hidden="true">×</span>
        </button>
        <div className="detail-art-column">
          <AlbumArtwork album={album} large />
          <div className="sample-stamp">{isCd ? 'CD' : 'Vinyl'} from the collection</div>
        </div>
        <div className="detail-copy">
          <h2 id="album-detail-title">{album.title}</h2>
          <p className="detail-artist">{album.artist}</p>

          <dl className="detail-facts essential-facts">
            <div><dt>Released</dt><dd>{releaseDisplay}</dd></div>
            <div><dt>Genre</dt><dd>{album.genres.join(', ')}</dd></div>
            <div><dt>Style</dt><dd>{album.styles.join(', ')}</dd></div>
            <div><dt>Label</dt><dd>{album.label}</dd></div>
            <div><dt>Format</dt><dd>{album.format}</dd></div>
          </dl>

          {album.tracks && album.tracks.length > 0 && (
            <details className="tracklist-section">
              <summary>
                <span>
                  <small>Track list</small>
                  <strong>{album.tracks.length} tracks</strong>
                </span>
                <span className="tracklist-toggle" aria-hidden="true" />
              </summary>
              <div className="tracklist-content">
                <div className="tracklist-groups">
                  {trackGroups.map((group) => (
                    <section className="track-group" key={group.key} aria-label={group.label ?? 'Album sequence'}>
                      {group.label && <h4>{group.label}</h4>}
                      <ol>
                        {group.tracks.map((track, index) => (
                          <li key={`${group.key}-${track.position}-${track.title}`}>
                            <span className="track-position">
                              {isCd ? (trackGroups.length > 1 ? `${group.disc}-${index + 1}` : index + 1) : track.position}
                            </span>
                            <span className="track-title">{track.title}</span>
                            {track.duration && <span className="track-duration">{track.duration}</span>}
                          </li>
                        ))}
                      </ol>
                    </section>
                  ))}
                </div>
                <p className="tracklist-note">Standard album sequence. Bonus tracks and vinyl side divisions can vary by edition.</p>
              </div>
            </details>
          )}

          <form className="personal-form" onSubmit={save}>
            <div className="personal-form-heading">
              <div>
                <p className="eyebrow">My copy</p>
                <h3>Personal details</h3>
              </div>
              <label className="favorite-toggle">
                <input
                  type="checkbox"
                  checked={draft.favorite}
                  onChange={(event) => update('favorite', event.target.checked)}
                />
                <span aria-hidden="true">★</span>
                Favorite
              </label>
            </div>

            <div className="personal-fields">
              <label>
                <span>{isCd ? 'Disc condition' : 'Vinyl condition'}</span>
                <select
                  value={draft.recordCondition}
                  onChange={(event) => update('recordCondition', event.target.value as RecordCondition)}
                >
                  {conditions.map((condition) => <option key={condition}>{condition}</option>)}
                </select>
              </label>
              <label>
                <span>Acquired on</span>
                <input
                  type="date"
                  value={draft.acquiredOn}
                  onChange={(event) => update('acquiredOn', event.target.value)}
                />
              </label>
              <label className="wide-field">
                <span>Acquired from</span>
                <input
                  type="text"
                  value={draft.acquiredFrom}
                  onChange={(event) => update('acquiredFrom', event.target.value)}
                  placeholder="Record shop, gift, flea market…"
                />
              </label>
              <label className="wide-field">
                <span>Notes</span>
                <textarea
                  value={draft.notes}
                  onChange={(event) => update('notes', event.target.value)}
                  placeholder="Memories, favorite tracks, or anything worth remembering…"
                  rows={3}
                />
              </label>
            </div>

            <div className="personal-form-actions">
              <button type="submit">Save details</button>
              <p aria-live="polite">{saved ? 'Saved on this device.' : 'Private to this browser.'}</p>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}
