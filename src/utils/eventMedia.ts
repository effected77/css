import fs from 'node:fs'
import path from 'node:path'
import { isSupportedEventMedia } from '@/utils/media'

const MEDIA_ORDER_FILE = '.media-order.json'

function archiveOrder(fileName: string): number | null {
  const match = /^archive-(\d+)-/i.exec(fileName)
  return match ? Number(match[1]) : null
}

export function readEventMediaOrder(folderPath: string): string[] {
  const orderPath = path.join(folderPath, MEDIA_ORDER_FILE)
  try {
    if (!fs.existsSync(orderPath)) return []
    const parsed = JSON.parse(fs.readFileSync(orderPath, 'utf8'))
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => path.basename(item.split('?')[0]))
  } catch {
    return []
  }
}

export function saveEventMediaOrder(folderPath: string, orderedItems: string[]): void {
  if (!fs.existsSync(folderPath)) return
  const normalized = Array.from(
    new Set(
      orderedItems
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => path.basename(item.split('?')[0]))
    )
  )
  fs.writeFileSync(path.join(folderPath, MEDIA_ORDER_FILE), JSON.stringify(normalized, null, 2), 'utf8')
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

  const diskFiles = sortEventMediaFiles(
    fs
      .readdirSync(folderPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && isSupportedEventMedia(entry.name))
      .map((entry) => entry.name)
  )

  const customOrder = readEventMediaOrder(folderPath)
  if (customOrder.length === 0) return diskFiles

  const diskSet = new Set(diskFiles)
  const ordered: string[] = []
  const seen = new Set<string>()

  for (const name of customOrder) {
    if (diskSet.has(name) && !seen.has(name)) {
      ordered.push(name)
      seen.add(name)
    }
  }
  for (const name of diskFiles) {
    if (!seen.has(name)) {
      ordered.push(name)
      seen.add(name)
    }
  }
  return ordered
}

export function nextEventMediaOrder(folderPath: string): number {
  const highestOrder = listEventMedia(folderPath).reduce((highest, fileName) => {
    return Math.max(highest, archiveOrder(fileName) ?? 0)
  }, 0)

  return highestOrder + 1
}
