/**
 * Готовит файлы, которые VS Code читает уже из установленного расширения.
 *
 * И language-configuration, и схема настроек живут в `mkon-language` — там же,
 * откуда их берёт браузерный редактор. Копируем в `dist`, чтобы не держать
 * вторые копии и не ссылаться на `node_modules` (vsce его не пакует).
 */
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import schema from 'mkon-language/options.schema.json' with { type: 'json' }

const dist = new URL('../dist/', import.meta.url)
const language = new URL('../mkon-language/src/', import.meta.url)

await mkdir(dist, { recursive: true })
await copyFile(
    new URL('language-configuration.json', language),
    new URL('language-configuration.json', dist)
)
await writeFile(
    new URL('configuration.json', dist),
    JSON.stringify(schema, null, 4) + '\n'
)

console.log('dist: configuration.json и language-configuration.json готовы')
