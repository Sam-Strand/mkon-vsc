/**
 * Готовит то, что VS Code читает уже из установленного расширения.
 *
 * Единственный источник правды по настройкам — `mkon-language/src/options.schema.json`
 * (его же использует браузерный редактор и `FORMAT_OPTIONS` в самой библиотеке).
 * Но `contributes.configuration` VS Code принимает только объектом или массивом
 * объектов ПРЯМО в package.json: строковый путь
 * `"configuration": "./dist/configuration.json"` не поддерживается и валит весь
 * extension point configuration:
 *
 *   TypeError: Cannot create property 'id' on string './dist/configuration.json'
 *
 * После этого не регистрируется ни одна настройка — включая `git.*`, из-за чего
 * VS Code начинает писать в SCM «включите Git в параметрах».
 *
 * Поэтому здесь:
 *   1) `language-configuration.json` копируется в `dist` (vsce не пакует node_modules);
 *   2) блок `contributes.configuration` в package.json перегенерируется из схемы.
 *
 * `node scripts/prepare.mjs --check` только сверяет файлы и падает при рассинхроне
 * (используется в `pnpm test` и CI).
 */
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import schema from 'mkon-language/options.schema.json' with { type: 'json' }

const checkOnly = process.argv.includes('--check')

const MANIFEST_INDENT = 4

const distUrl = new URL('../dist/', import.meta.url)
const languageUrl = new URL('../mkon-language/src/', import.meta.url)
const manifestPath = fileURLToPath(new URL('../package.json', import.meta.url))

/** Рендерит манифест: настройки в нём всегда равны схеме, стиль файла сохраняется. */
function renderManifest(manifest, eol) {
	const json = JSON.stringify(manifest, null, MANIFEST_INDENT)
	return (eol === '\n' ? json : json.replaceAll('\n', eol)) + eol
}

// language-configuration.json нужен установленному расширению — копируем всегда.
if (!checkOnly) {
	await mkdir(distUrl, { recursive: true })
	await copyFile(
		new URL('language-configuration.json', languageUrl),
		new URL('language-configuration.json', distUrl)
	)
	console.log('dist: language-configuration.json готов')
}

const original = await readFile(manifestPath, 'utf8')
// package.json в репозитории с CRLF — сохраняем его стиль, чтобы диффы были по делу.
const eol = original.includes('\r\n') ? '\r\n' : '\n'

const manifest = JSON.parse(original)
manifest.contributes ??= {}
manifest.contributes.configuration = schema

const updated = renderManifest(manifest, eol)

if (updated === original) {
	console.log('package.json: настройки уже совпадают со схемой')
} else if (checkOnly) {
	console.error(
		'package.json: contributes.configuration расходится с mkon-language/src/options.schema.json\n' +
			'Запустите `node scripts/prepare.mjs`, чтобы перегенерировать манифест.'
	)
	process.exitCode = 1
} else {
	await writeFile(manifestPath, updated)
	console.log('package.json: contributes.configuration установлен из options.schema.json')
}

