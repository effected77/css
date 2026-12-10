import fs from 'node:fs'
import { isSupportedEventMedia } from '@/utils/media'

function archiveOrder(fileName: string): number | null {
  const match = /^archive-(\d+)-/i.exec(fileName)
  return match ? Number(match[1]) : null
}

export function sortEventMediaFiles(fileNames: string[]): string[] {
  return [...fileNames].sort((left, right) => {
    const leftOrder = archiveOrder(left)
    const rightOrder = archiveOrder(right)

    if (leftOrder !== null && rightOrder !== null) {
      return leftOrder - rightOrder || left.localeCompare(right, undefined, { numeric: true })
    }

    // Keep existing archive files in their prior alphabetical order, followed by
    // newly uploaded files in the order they were selected in the file picker.
    if (leftOrder !== null) return 1
    if (rightOrder !== null) return -1
    return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })
  })
}

export function listEventMedia(folderPath: string): string[] {
  if (!fs.existsSync(folderPath)) return []

  return sortEventMediaFiles(
    fs
      .readdirSync(folderPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && isSupportedEventMedia(entry.name))
      .map((entry) => entry.name)
  )
}

export function nextEventMediaOrder(folderPath: string): number {
  const highestOrder = listEventMedia(folderPath).reduce((highest, fileName) => {
    return Math.max(highest, archiveOrder(fileName) ?? 0)
  }, 0)

  return highestOrder + 1
}
