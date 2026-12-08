const VIDEO_EXTENSIONS = new Set(['.mp4', '.m4v', '.webm', '.mov', '.ogv'])
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp'])

export function getMediaExtension(source: string): string {
  const path = source.split(/[?#]/, 1)[0]
  const separator = path.lastIndexOf('.')
  return separator >= 0 ? path.slice(separator).toLowerCase() : ''
}

export function isVideoMedia(source: string): boolean {
  return VIDEO_EXTENSIONS.has(getMediaExtension(source))
}

export function isSupportedEventMedia(source: string): boolean {
  const extension = getMediaExtension(source)
  return IMAGE_EXTENSIONS.has(extension) || VIDEO_EXTENSIONS.has(extension)
}
