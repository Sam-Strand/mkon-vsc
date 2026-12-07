# mkon-formatter

Форматирование файлов `.mkon` в Visual Studio Code.

![Пример](example.gif)

## Что такое mkon?

[mkon](https://github.com/Sam-Strand-org/mkon-js) — это удобный для чтения формат JSON, допускающий более свободный синтаксис.

После установки расширения файлы `.mkon` можно форматировать стандартной командой VS Code **Форматировать документ** (`Shift+Alt+F`).

## Настройка

Расширение поддерживает настройку параметров форматирования. Доступные параметры соответствуют API пакета [mkon](https://github.com/Sam-Strand-org/mkon-js).

## Форматировщик по умолчанию

Если у вас установлено несколько расширений, поддерживающих форматирование mkon, можно явно назначить `mkon-vsc` форматировщиком по умолчанию.

Откройте настройки VS Code в формате JSON и добавьте:

```json
{
  "[mkon]": {
    "editor.defaultFormatter": "Sam-Strand.mkon-vsc"
  }
}
```

Расширение использует пакет mkon.

## Сборка

Репозиторий — pnpm-workspace из трёх частей: корень (само расширение) и два пакета —
`mkon-js` (библиотека, требует сборки в `dist`) и `mkon-language` (только исходники).
Нужны Node.js 26+ и pnpm 10.

```bash
pnpm install          # зависимости всех пакетов (алиас: pnpm run setup)
pnpm run build:packages   # то же, что pnpm -r build: сборка mkon-js и др. пакетов
pnpm run build        # пакеты + сборка расширения в dist/
pnpm run package      # то же, что build (используется в vscode:prepublish)
pnpm test             # тесты всех пакетов (pnpm -r test)
```

Порядок важен: бандл расширения импортирует `mkon-language`, а тот — собранный
`mkon` из `mkon-js/dist`, поэтому библиотеки собираются до `vite build`.

Полный цикл до `.vsix` — `./build.sh` (install → сборка пакетов → `vsce package`).
То же в контейнере:

```bash
docker compose run --rm ext ./build.sh
```

Спасибо авторам hjson!
