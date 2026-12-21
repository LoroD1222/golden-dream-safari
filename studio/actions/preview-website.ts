import type {DocumentActionComponent} from 'sanity'

export const previewWebsite: DocumentActionComponent = ({draft, published, type, onComplete}) => {
  const slug = (draft ?? published)?.slug as {current?: string} | undefined
  if (!slug?.current || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current)) return null

  const website = process.env.SANITY_STUDIO_PREVIEW_ORIGIN || 'http://127.0.0.1:3100'
  return {
    label: 'Open website preview',
    onHandle: () => {
      const path = type === 'goldenDreamItinerary' ? `/preview/trips/${slug.current}` : `/preview/${slug.current}`
      const url = new URL(path, website)
      if (url.protocol === 'https:' || url.protocol === 'http:') window.open(url, '_blank', 'noopener,noreferrer')
      onComplete()
    },
  }
}
