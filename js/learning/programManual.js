// Offline application manual. Keep feature descriptions aligned with the editor.
export const PROGRAM_MANUAL={
  "groups": [
    [
      "start",
      {
        "ru": "Начало работы",
        "en": "Getting started"
      }
    ],
    [
      "files",
      {
        "ru": "Проекты и файлы",
        "en": "Projects and files"
      }
    ],
    [
      "arrange",
      {
        "ru": "Аранжировщик",
        "en": "Arranger"
      }
    ],
    [
      "notes",
      {
        "ru": "Ноты и паттерны",
        "en": "Notes and patterns"
      }
    ],
    [
      "sound",
      {
        "ru": "Звук и параметры",
        "en": "Sound and parameters"
      }
    ],
    [
      "generate",
      {
        "ru": "Генерация",
        "en": "Generation"
      }
    ],
    [
      "output",
      {
        "ru": "Экспорт и плеер",
        "en": "Export and player"
      }
    ],
    [
      "reference",
      {
        "ru": "Справочные материалы",
        "en": "Reference"
      }
    ]
  ],
  "chapters": [
    {
      "id": "overview",
      "group": "start",
      "title": {
        "ru": "Карта программы и основные понятия",
        "en": "Workspace and core concepts"
      },
      "body": {
        "ru": "<h3>Два редактора и плеер</h3><p>Аранжировщик собирает композицию из размещений паттернов. Piano Roll редактирует ноты определения паттерна; открывайте его через заголовок MIDI-канала. Player — отдельный проигрыватель MIDI с плейлистом, не замена редактируемой аранжировке.</p><h3>Определение и размещение</h3><p>Паттерн содержит ноты, длину и автоматизацию. Клип в аранжировщике — ссылка на этот паттерн в определённом месте времени. Несколько размещений одного определения используют одни ноты: правка затрагивает их все. Для независимого варианта создавайте Clone.</p><h3>Что хранится локально</h3><p>Проекты, настройки, библиотека фраз и копии банков находятся в браузере по адресу сайта. Локальный сервер раздаёт файлы приложения; он не хранит автоматически все проекты в папке репозитория. Программа не подключает AI, облачные модели или API генерации.</p>",
        "en": "<h3>Editors and player</h3><p>The Arranger assembles pattern placements. Piano Roll edits the pattern definition; open it from a MIDI channel header. Player is a separate MIDI playlist player, not the editable arrangement.</p><h3>Definitions versus placements</h3><p>A pattern holds notes, length and automation. An arranger clip references that definition at a time position. Editing a shared definition changes every placement. Clone it for an independent variation.</p><h3>Local operation</h3><p>Projects, preferences, phrase libraries and remembered banks live in browser storage for this site address. The local server serves application files; it does not automatically save projects into the repository. No AI service, cloud model or generation API is used.</p>"
      },
      "exercise": {
        "ru": "Создайте паттерн и разместите его дважды. Измените одну ноту и сравните оба размещения.",
        "en": "Place a pattern twice, edit a note and compare both placements."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "first-track",
      "group": "start",
      "title": {
        "ru": "Первый проект: от пустого окна до файла",
        "en": "First project: from blank workspace to file"
      },
      "body": {
        "ru": "<h3>Начало</h3><p>File → New Project создаёт проект; задайте имя и темп. Если текущая работа изменена, используйте Save / Discard / Cancel осознанно: Cancel оставляет её на месте. Нажмите Enable audio и выберите доступный SoundFont.</p><h3>Ноты и размещение</h3><p>Добавьте MIDI-канал через + ADD, откройте Piano Roll заголовком, нарисуйте несколько нот или используйте Generate. Вернитесь в Arranger и нарисуйте размещение выбранного для канала паттерна на сетке. Play запускает композицию.</p><h3>Сохранение</h3><p>Save Project сохраняет в этом браузере. Export Project создаёт переносимый .specca. Экспорт MIDI нужен для других секвенсоров, WAV — для готовой записи звука. Эти файлы решают разные задачи.</p>",
        "en": "<h3>Start</h3><p>Use File → New Project, choose a name and tempo. Save / Discard / Cancel protects changed work; Cancel leaves it in place. Enable audio and select an available SoundFont.</p><h3>Notes and placement</h3><p>Add a MIDI channel with + ADD, open its header, draw notes or use Generate. Return to Arranger and draw a placement of that channel’s selected pattern on the grid. Play starts the arrangement.</p><h3>Save</h3><p>Save Project stores work in this browser. Export Project creates a portable .specca. MIDI is for other sequencers; WAV is a rendered sound recording. These formats serve different purposes.</p>"
      },
      "exercise": {
        "ru": "Сохраните и .specca, и MIDI; сравните, какие данные можно восстановить из каждого.",
        "en": "Save both .specca and MIDI and compare what each restores."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "projects",
      "group": "files",
      "title": {
        "ru": "Сохранённые проекты и несохранённые изменения",
        "en": "Saved projects and unsaved changes"
      },
      "body": {
        "ru": "<h3>Save и Open</h3><p>File → Save Project сохраняет редактируемый проект в локальной библиотеке браузера. Назначенное имя используется при следующих сохранениях. Open Project открывает список сохранённых проектов с поиском и действиями библиотеки. Имя композиции видно справа внизу рабочего окна.</p><h3>Защита работы</h3><p>Перед заменой изменённого проекта программа предлагает сохранить, отбросить изменения или отменить действие. Не используйте Discard, если нужна текущая версия. Undo/Redo — история редактирования, а не резервное копирование между компьютерами.</p><h3>Граница хранения</h3><p>Другой браузер, порт или адрес localhost/127.0.0.1 может иметь отдельное хранилище. Очистка данных сайта удаляет локальные записи. Перед очисткой, переустановкой или переносом сделайте Export Project.</p>",
        "en": "<h3>Save and Open</h3><p>File → Save Project stores the editable project in the browser library. Later saves reuse its assigned name. Open Project lists saved projects with search and library actions. The composition name appears at the lower right.</p><h3>Protecting work</h3><p>Replacing a modified project offers Save, Discard or Cancel. Avoid Discard when you need the current version. Undo/Redo is editing history, not a backup across computers.</p><h3>Storage boundary</h3><p>A different browser, port or localhost/127.0.0.1 address may have separate storage. Clearing site data removes local records. Export Project before clearing data, reinstalling or moving machines.</p>"
      },
      "exercise": {
        "ru": "Экспортируйте резервную копию до экспериментов с очисткой браузера.",
        "en": "Export a backup before experimenting with browser storage."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "portable",
      "group": "files",
      "title": {
        "ru": "Import / Export Project и диагностика загрузки",
        "en": "Import / Export Project and import diagnostics"
      },
      "body": {
        "ru": "<h3>Перенос .specca</h3><p>Export Project сохраняет структуру, ноты, размещения, настройки проекта и вложенные WAV. Import Project читает этот файл обратно. SoundFont не вкладывается: передайте банк отдельно и выберите его на другом компьютере.</p><h3>Этапы импорта</h3><p>Окно показывает чтение, JSON, проверку нот, подготовку каналов, сравнение дубликатов, передачу, установку аудио и отрисовку. В современных браузерах тяжёлая подготовка идёт в Worker. Cancel останавливает её до применения; на время применения отмена блокируется. Ошибка проверки файла не заменяет открытый проект.</p><h3>Details</h3><p>После завершения окно остаётся открытым. Copy details копирует локальный JSON: версия, размер файла, количество нот, времена этапов, браузер, SR и размер банка. Это не сетевой отчёт. Для сравнения двух запусков используйте одинаковый файл, версию, банк и SR.</p>",
        "en": "<h3>Portable .specca</h3><p>Export Project includes structure, notes, placements, project settings and embedded WAV. Import Project restores it. SoundFont is not embedded: transfer the bank separately and select it on the destination computer.</p><h3>Import stages</h3><p>The dialog shows reading, JSON parsing, validation, lane preparation, deduplication, transfer, audio installation and drawing. Modern browsers prepare data in a Worker. Cancel stops processing before apply; cancellation is locked during apply. Validation errors do not replace the open project.</p><h3>Details</h3><p>The completed dialog stays open. Copy details copies local JSON with version, file size, note counts, stage times, browser, SR and bank size. Nothing is uploaded. Compare the same file, version, bank and SR across runs.</p>"
      },
      "exercise": {
        "ru": "Импортируйте .specca и раскройте Details; найдите самый долгий этап.",
        "en": "Import .specca, open Details and find the slowest stage."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "midi",
      "group": "files",
      "title": {
        "ru": "Импорт MIDI и экспорт по каналам",
        "en": "MIDI import and channel export"
      },
      "body": {
        "ru": "<h3>Редактируемый импорт</h3><p>File → Import MIDI as channels добавляет MIDI в редактор как каналы и паттерны. Это другой путь, чем загрузка файла в Player. Проверьте инструменты, ударные, темп и размещения после переноса: MIDI описывает события, а не точный звук конкретного банка.</p><h3>Два экспорта</h3><p>Export MIDI (separate tracks) создаёт один .mid с отдельными треками каналов. Export MIDI by channel (ZIP) создаёт архив отдельных .mid. WAV-дорожки не превращаются от этого в MIDI; комментарии не звучат.</p><h3>Одинаковые паттерны</h3><p>Импорт проекта объединяет точные дубликаты содержимого, а не просто одинаковые имена. Разный материал с одним названием остаётся разным. Номера каналов и банки важны: одинаковое название инструмента не гарантирует одинаковое звучание.</p>",
        "en": "<h3>Editable import</h3><p>File → Import MIDI as channels brings MIDI into editor lanes and patterns, unlike opening a file in Player. Check instruments, drums, tempo and placements afterward: MIDI describes events, not the exact sound of a specific bank.</p><h3>Two exports</h3><p>Export MIDI (separate tracks) writes one .mid with separate channel tracks. Export MIDI by channel (ZIP) writes an archive of separate .mid files. WAV lanes do not become MIDI and comments stay silent.</p><h3>Identical patterns</h3><p>Project import merges exact content duplicates, not merely equal names. Different material sharing a name stays distinct. Channel and bank identity matter; identical instrument labels need not sound identical.</p>"
      },
      "exercise": {
        "ru": "Импортируйте короткий MIDI в каналы и экспортируйте его обоими способами.",
        "en": "Import a short MIDI into channels and try both export modes."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "nsf",
      "group": "files",
      "title": {
        "ru": "NSF: преобразование чиптюна в ноты",
        "en": "NSF: chiptune to editable notes"
      },
      "body": {
        "ru": "<h3>Где открыть</h3><p>File → Import NSF as notes запускает отдельное окно импорта NES-музыки. Выберите файл, композицию и доступные параметры записи/анализа, затем дождитесь трассировки. Результат — редактируемые ноты и чиптюн-каналы, а не просто аудиозапись.</p><h3>Что проверить</h3><p>Сравните высоты, длительности, шумовые и DPCM-партии с оригиналом. Аппаратные эффекты, очень быстрые изменения регистров и семпловые ударные не обязаны переводиться в обычные MIDI-ноты без потерь. Храните исходный NSF отдельно.</p><h3>Дальнейшая работа</h3><p>После импорта можно менять ноты, инструменты и аранжировку, сохранять .specca и рендерить WAV. Экспорт MIDI передаёт события, но другой проигрыватель не получает автоматически синтезированные здесь чиптюн-тембры.</p>",
        "en": "<h3>Entry point</h3><p>File → Import NSF as notes opens the NES import dialog. Choose a file, subsong and available capture/analysis settings, then wait for tracing. The result is editable notes and chiptune channels, not just a recording.</p><h3>Check the result</h3><p>Compare pitches, lengths, noise and DPCM parts with the original. Hardware effects, rapid register changes and sampled percussion may not translate losslessly into ordinary MIDI notes. Keep the source NSF separately.</p><h3>After import</h3><p>Edit notes, instruments and arrangement, save .specca or render WAV. MIDI export transfers events but does not automatically supply another player with this application’s generated chip timbres.</p>"
      },
      "exercise": {
        "ru": "Сначала проверьте небольшой фрагмент NSF, затем сравните партии с оригиналом.",
        "en": "Try a short NSF passage and compare its parts with the original."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "wav",
      "group": "files",
      "title": {
        "ru": "WAV-дорожки, волна и перенос аудио",
        "en": "WAV lanes, waveform and audio transfer"
      },
      "body": {
        "ru": "<h3>Добавление</h3><p>File → Import WAV as audio channel создаёт отдельный аудиоканал с волной. Это воспроизведение исходного звука, не распознавание MIDI. Настройки канала позволяют редактировать доступные параметры имени, начала и микса.</p><h3>Работа рядом с MIDI</h3><p>WAV можно использовать как подложку или ориентир. Его визуальная волна показывает амплитуду во времени, но не высоты нот. Для высот включите Ghost в MIDI-канале непосредственно над WAV.</p><h3>Сохранение</h3><p>Export Project включает исходные WAV-ресурсы в .specca; обычный MIDI их не содержит. Большие аудиофайлы увеличивают проект и расход хранилища браузера. WAV export создаёт итоговую звуковую запись композиции.</p><h3>Определение лупа</h3><p>Piano Roll канала над WAV → Generate → Source → Loop detection. Окно берёт первый WAV-клип под паттерном целиком. Find repeat ищет повтор начального фрагмента вправо после минимальной длины. При тишине измените Loop start. Волнограмма и линии показывают начало/конец; выбирайте кандидатов или вводите секунды вручную. Loop preview позволяет проверить стык, Stop останавливает. Trim clip после подтверждения обрезает размещение, не исходный файл; Edit → Undo отменяет. Export loop WAV скачивает выделенное PCM16 с исходными каналами/частотой и заданным именем. Поиск до 10 минут, без crossfade и гарантии музыкального совпадения. При нескольких WAV-пересечениях оставьте нужный клип отдельно.</p><h3>Проверка повторяющейся секции</h3><p>Loop detection проверяет весь предполагаемый период и паузы, не только короткое начало. Нужны почти два полных периода в исходном клипе; при отсутствии подтверждения выставьте границы вручную. Zoom selection увеличивает выделение, волнограмма показывает реальные min/max, тишина лежит на центральной линии. Seam проигрывает конец → начало с сохранённой паузой. Сходство не гарантирует музыкальной структуры: всегда сравнивайте всю фразу, не только отсутствие щелчка.</p>",
        "en": "<h3>Add audio</h3><p>File → Import WAV as audio channel creates an audio lane with a waveform. This plays the original sound; it is not MIDI recognition. Channel settings expose available name, start and mix controls.</p><h3>Alongside MIDI</h3><p>Use WAV as backing or a reference. A waveform shows amplitude over time, not pitch. For pitch context enable Ghost in the MIDI lane immediately above the WAV.</p><h3>Saving</h3><p>Export Project embeds WAV resources in .specca; ordinary MIDI does not. Large audio files increase project size and browser storage use. WAV export renders the final arrangement audio.</p><h3>Loop detection</h3><p>In the MIDI Piano Roll above WAV, choose Generate → Source → Loop detection. The first overlapping WAV clip is analyzed in full. Find repeat searches for its beginning beyond a minimum length. Move Loop start past silence if needed. Waveform markers and numeric seconds control boundaries. Loop preview auditions the seam; Stop ends playback. Confirmed Trim clip changes the placement, not the original asset, with project Undo. Export loop WAV downloads the selection as PCM16 at source rate/channel count with a chosen filename. Search is limited to ten minutes; there is no crossfade or guarantee of musical repetition. Isolate the desired clip if several WAV clips overlap.</p><h3>Verify the repeated section</h3><p>Loop detection verifies the proposed full period and pauses rather than a short prefix alone. Nearly two complete periods are required; otherwise set boundaries manually. Zoom selection enlarges the loop; waveform bins show actual min/max and silence on the center line. Seam auditions end → beginning without removing the pause. Similarity does not guarantee musical structure: check the whole phrase, not only clicks.</p>"
      },
      "exercise": {
        "ru": "Разместите MIDI над WAV и сравните волну с высотной картиной Ghost.",
        "en": "Put MIDI above WAV and compare the waveform with Ghost pitch information."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "arranger",
      "group": "arrange",
      "title": {
        "ru": "Каналы, Draw и определения паттернов",
        "en": "Channels, Draw and pattern definitions"
      },
      "body": {
        "ru": "<h3>Каналы</h3><p>+ ADD внизу добавляет дорожки; контекстное меню канала открывает доступные действия. Канал имеет имя, цвет, тип и настройки звука. Заголовок MIDI-канала открывает Piano Roll. Аудио и комментарии имеют другой набор действий.</p><h3>Рисование клипов</h3><p>Draw выбирает, какое определение паттерна рисуется в канале. Щелчок/рисование на сетке создаёт его размещение в выбранном времени. Список паттернов различает определения; одно определение может использоваться много раз.</p><h3>Независимые варианты</h3><p>Clone создаёт отдельную копию под исходным паттерном. Правьте копию для другого окончания, а не исходное определение, если остальные повторы должны остаться прежними. Переименование не меняет музыкальное содержание и не доказывает уникальность.</p>",
        "en": "<h3>Channels</h3><p>+ ADD at the bottom adds lanes; channel context menus expose their actions. A channel has a name, color, type and sound settings. MIDI headers open Piano Roll; audio and comment lanes have different actions.</p><h3>Draw clips</h3><p>Draw selects the pattern definition used when drawing placements in that lane. Drawing on the grid places it at the chosen time. Pattern lists distinguish definitions; one definition may be placed many times.</p><h3>Independent variations</h3><p>Clone makes a separate copy below the original. Edit a clone for a different ending when other repeats must stay unchanged. Renaming does not change musical content or prove uniqueness.</p>"
      },
      "exercise": {
        "ru": "Выберите другой паттерн в Draw и разместите его рядом с первым.",
        "en": "Choose another Draw pattern and place it beside the first."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "clip-edit",
      "group": "arrange",
      "title": {
        "ru": "Выделение, перемещение и буфер клипов",
        "en": "Clip selection, movement and clipboard"
      },
      "body": {
        "ru": "<h3>Выделение</h3><p>Shift+клик собирает произвольную группу; рамка выделяет область. Перетаскивание выбранного клипа переносит группу. ПКМ в пустом месте снимает выделение; ПКМ на клипе используется для удаления, поэтому следите за целью.</p><h3>Буфер</h3><p>Edit → Copy/Cut/Paste и Ctrl/Cmd+C/X/V работают с текущим редактором. В аранжировщике вставка ориентирована на курсор воспроизведения. Перед вставкой проверяется вся группа: если место занято, операция отклоняется, а не вставляет только свободную часть. Смотрите статус внизу.</p><h3>Отмена</h3><p>Undo возвращает предыдущую правку; Redo повторяет отменённую. Сохранение, смена проекта и очистка браузера — не то же самое, что редактирование размещений. Делайте переносимую копию перед масштабной перестройкой.</p>",
        "en": "<h3>Selection</h3><p>Shift-click builds a custom selection; a rectangle selects an area. Dragging a selected clip moves the group. Right-click empty space deselects; right-click a clip erases it, so check the target.</p><h3>Clipboard</h3><p>Edit → Copy/Cut/Paste and Ctrl/Cmd+C/X/V follow the active editor. Arranger paste uses the playhead position. The whole group is checked first: occupied destinations reject the operation instead of partially inserting it. Read the bottom status.</p><h3>Undo</h3><p>Undo restores the previous edit; Redo reapplies it. Saving, changing projects and clearing browser data are not placement edits. Export a backup before major restructuring.</p>"
      },
      "exercise": {
        "ru": "Скопируйте группу и попробуйте вставить в свободное, затем занятое место.",
        "en": "Copy a group and paste into free space, then into occupied space."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "timeline",
      "group": "arrange",
      "title": {
        "ru": "Транспорт, курсор, петля и масштаб",
        "en": "Transport, playhead, loop and zoom"
      },
      "body": {
        "ru": "<h3>Транспорт</h3><p>Play запускает, Pause сохраняет текущую позицию, Stop сбрасывает её. To start возвращает к началу; To end перемещает к концу без автоматического перехода в начало. Перемещение курсора при остановке не должно само включать звук.</p><h3>Петля и следование</h3><p>LOOP повторяет выбранный диапазон или всю композицию в соответствующем режиме. Контекстные действия петли относятся к полосе петли, а не всей сетке. Follow сопровождает курсор; при работе с длинным треком регулируйте масштаб и прокрутку.</p><h3>Точная позиция</h3><p>Поле Playhead принимает таймкод 00:00:00, при необходимости с долями секунды. Snap bars привязывает курсор к началу такта B1/B2/B3, но точный ввод таймкода остаётся точным. Не путайте позицию воспроизведения с началом выделенного клипа.</p>",
        "en": "<h3>Transport</h3><p>Play starts, Pause preserves position and Stop resets it. To start returns to the beginning; To end seeks to the end without wrapping. Seeking while stopped does not automatically start audio.</p><h3>Loop and follow</h3><p>LOOP repeats a selected range or the whole composition in its corresponding mode. Loop context actions belong to the loop strip, not the entire grid. Follow tracks the playhead; adjust zoom and scroll for long arrangements.</p><h3>Exact position</h3><p>Playhead accepts 00:00:00 timecode with optional fractional seconds. Snap bars seeks to bar starts B1/B2/B3 while exact timecode input stays exact. Playback position is not necessarily the selected clip’s start.</p>"
      },
      "exercise": {
        "ru": "Остановите трек, введите таймкод, затем проверьте Pause и Stop.",
        "en": "Seek while stopped, then compare Pause and Stop."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "markers",
      "group": "arrange",
      "title": {
        "ru": "Маркеры, вставка тактов и комментарии",
        "en": "Markers, bar insertion and comments"
      },
      "body": {
        "ru": "<h3>Маркеры</h3><p>Панель Time markers добавляет маркер у курсора и позволяет переходить к предыдущему/следующему, менять и удалять отметки. Используйте их для вступления, куплета, перехода и проверки длинного трека. Маркеры — навигация, не музыкальные ноты.</p><h3>Такты</h3><p>+1 bar вставляет место у курсора. −1 удаляет пустой такт; это не команда безусловно срезать звучащий материал. После структурной правки проверяйте границы разделов и размещения.</p><h3>Комментарии</h3><p>Comment-каналы и паттерны служат видимым заметкам. Их можно размещать и растягивать правой границей; они не звучат и не должны превращаться в MIDI-ноты. Назовите блок по роли: «вступление», «проверить бас», «переход».</p>",
        "en": "<h3>Markers</h3><p>Time markers adds a marker at the playhead and provides previous/next, edit and delete actions. Mark intros, verses, transitions and review points. Markers navigate; they are not notes.</p><h3>Bars</h3><p>+1 bar inserts space at the cursor. −1 removes an empty bar; it is not an unconditional command to cut sounding material. Recheck section boundaries after structural edits.</p><h3>Comments</h3><p>Comment lanes and patterns hold visual notes. Place them and resize their right edge; they stay silent and are not MIDI notes. Label sections or reminders such as “intro” or “check bass”.</p>"
      },
      "exercise": {
        "ru": "Добавьте маркер и блок комментария для одного раздела.",
        "en": "Add a marker and a comment block for a section."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "form",
      "group": "arrange",
      "title": {
        "ru": "Форма A–D: сборка из готовых фраз",
        "en": "A–D form: assemble existing phrases"
      },
      "body": {
        "ru": "<h3>Назначения</h3><p>Generate → Arrangement form открывает матрицу. Для каждого раздела A/B/C/D назначьте по одному паттерну на канал. Один паттерн может относиться к нескольким буквам; одинаковые названия не означают одинаковые определения. Сохраняйте назначения отдельно от генерации размещений.</p><h3>Длина раздела</h3><p>Длина определяется самым длинным назначенным паттерном и округляется до такта. Короткие паттерны не повторяются автоматически до конца раздела. Повторы A/B задаются формой наверху, а не дублированием строк.</p><h3>Применение</h3><p>Generate перестраивает MIDI-размещения после подтверждения; WAV и маркеры остаются на своих местах. Это сборка ваших фраз, а не сочинение новых нот. Проверьте совпадение с аудиоподложкой после изменения формы.</p>",
        "en": "<h3>Assignments</h3><p>Generate → Arrangement form opens a matrix. Assign one pattern per channel to each A/B/C/D section. A pattern may serve several letters; equal names do not imply equal definitions. Saving assignments is separate from generating placements.</p><h3>Section length</h3><p>The longest assigned pattern sets the section length, rounded to a bar. Shorter patterns do not automatically loop to fill it. Set A/B repeats in the form selector rather than duplicate rows.</p><h3>Apply</h3><p>Generate rebuilds MIDI placements after confirmation; WAV and markers stay in place. This assembles existing phrases, not new notes. Recheck alignment with audio backing after changing the form.</p>"
      },
      "exercise": {
        "ru": "Соберите A–B–A из двух коротких фраз и проверьте длины разделов.",
        "en": "Build A–B–A from two phrases and check section lengths."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "notes",
      "group": "notes",
      "title": {
        "ru": "Piano Roll: рисование и правка нот",
        "en": "Piano Roll: drawing and editing notes"
      },
      "body": {
        "ru": "<h3>Сетка</h3><p>Вертикаль — высота, горизонталь — время. Нарисуйте ноту, перетащите её для смены времени/высоты, правой границей меняйте длительность. ПКМ стирает ноту. Клавиши слева позволяют прослушать высоту текущим инструментом.</p><h3>Выделение и длительность</h3><p>Shift и рамка помогают выделять несколько нот. Пресеты длительности меняют выделенные ноты вправо от их начала. Буфер C/X/V работает в Piano Roll отдельно от клипов аранжировщика. Clear очищает текущий паттерн; проверьте выбор определения перед нажатием.</p><h3>Привязка</h3><p>Snap задаёт шаг сетки. Alt временно обходит привязку для точной ручной правки. Масштаб и прокрутка помогают работать с короткими нотами; длина паттерна определяет его границу, а не только последняя нарисованная нота.</p>",
        "en": "<h3>Grid</h3><p>Pitch is vertical and time horizontal. Draw a note, drag it to change time/pitch and resize its right edge for duration. Right-click erases a note. Keys on the left audition pitches with the current instrument.</p><h3>Selection and duration</h3><p>Use Shift and a rectangle for multiple notes. Duration presets resize selected notes to the right from their starts. Piano Roll C/X/V edits notes, not arranger clips. Clear empties the current pattern; check the chosen definition first.</p><h3>Snap</h3><p>Snap sets grid resolution. Alt temporarily bypasses snapping for fine edits. Zoom and scroll help with short notes. Pattern length sets the boundary, not just the last note.</p>"
      },
      "exercise": {
        "ru": "Нарисуйте три ноты, выделите их и примените другой пресет длительности.",
        "en": "Draw three notes, select them and apply another duration preset."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "pattern-play",
      "group": "notes",
      "title": {
        "ru": "Паттерны, MIX и прослушивание в контексте",
        "en": "Patterns, MIX and contextual playback"
      },
      "body": {
        "ru": "<h3>Выбор определения</h3><p>Список паттернов в Piano Roll выбирает определение текущего канала. Подсказки показывают данные и использования, чтобы различать одноимённые варианты. Правка повторяемого определения слышна во всех его размещениях.</p><h3>MIX</h3><p>При MIX ON проигрывается окружение аранжировки в контексте текущего размещения, с учётом mute. При MIX OFF прослушивается сам паттерн. MIX не управляет Ghost: фоновые ноты могут быть видны даже при отключённом совместном звуке.</p><h3>Проверка фразы</h3><p>To start, Play/Pause, Stop, To end и Loop позволяют проверять фразу. Перед выводом «партия не звучит» проверьте mute канала, выбранное определение, положение курсора, MIX и текущий инструмент.</p>",
        "en": "<h3>Definition selection</h3><p>The Piano Roll pattern list chooses a definition for the current channel. Tooltips expose data and usage to distinguish equally named versions. Editing a repeated definition affects every placement.</p><h3>MIX</h3><p>MIX ON plays the arrangement context for the current placement, respecting mute. MIX OFF auditions the pattern itself. MIX does not control Ghost; background notes may remain visible with contextual sound off.</p><h3>Review</h3><p>To start, Play/Pause, Stop, To end and Loop help review a phrase. If a part seems silent, check channel mute, chosen definition, cursor position, MIX and the current instrument.</p>"
      },
      "exercise": {
        "ru": "Прослушайте один паттерн с MIX ON и OFF, не меняя Ghost.",
        "en": "Listen with MIX ON and OFF without changing Ghost."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "record",
      "group": "notes",
      "title": {
        "ru": "Клавиатура и живая запись REC",
        "en": "Keyboard audition and live REC"
      },
      "body": {
        "ru": "<h3>Прослушивание</h3><p>Экранная клавиатура и поддерживаемый клавиатурный ввод позволяют играть текущим инструментом. Без REC это прослушивание, не автоматическая запись всех нажатий в проект. Не вводите ноты, когда фокус находится в текстовом поле.</p><h3>Запись</h3><p>В Piano Roll включите REC, запустите воспроизведение и сыграйте партию. Старые ноты сохраняются: запись добавляет новые. Stop или отключение REC завершает дубль. Один Undo отменяет завершённый дубль.</p><h3>Проверка результата</h3><p>Длительности зависят от отпускания клавиш, текущего темпа и сетки записи. На петле нота у границы может быть разделена. После дубля проверьте начало, конец и наложения в Piano Roll; это не запись звука с микрофона.</p>",
        "en": "<h3>Audition</h3><p>The on-screen keyboard and supported keyboard input play the current instrument. Without REC this is audition, not automatic insertion into the project. Avoid note entry while a text field has focus.</p><h3>Record</h3><p>Arm REC in Piano Roll, start playback and perform. Existing notes are kept and new notes added. Stop or disarm REC to finish the take. One Undo removes the completed take.</p><h3>Review</h3><p>Lengths depend on key release, tempo and recording grid. Notes crossing a loop boundary may split. Check starts, ends and overlaps afterward. This is note recording, not microphone audio capture.</p>"
      },
      "exercise": {
        "ru": "Запишите короткий дубль поверх двух готовых нот и отмените его одним Undo.",
        "en": "Record a short take over two existing notes and undo the take."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "drums",
      "group": "notes",
      "title": {
        "ru": "Ударные и пошаговый секвенсор",
        "en": "Drums and step sequencer"
      },
      "body": {
        "ru": "<h3>Тип канала</h3><p>Ударные редактируются отдельно от мелодических инструментов. Номер ноты выбирает удар, а не обычную высоту мелодии. Выбранный Drum Kit влияет на доступные названия и звучание; используйте фактический набор банка, включая нестандартные киты.</p><h3>Матрица</h3><p>Drum sequencer в Piano Roll ударного канала открывает шаги по времени и строки ударов. Включайте ячейки для ритма, ПКМ стирает. Сверяйте длину цикла и шаг с длиной паттерна. После применения результат остаётся обычными редактируемыми нотами.</p><h3>Генерация</h3><p>Generate drum groove предлагает ритмы и секции для ударных. Перед применением проверьте Existing notes: Replace удаляет прежние ноты паттерна, Keep and add сохраняет их и добавляет новые.</p>",
        "en": "<h3>Channel type</h3><p>Drum editing is separate from melodic instruments. Note number selects a drum hit rather than ordinary melody pitch. The selected Drum Kit determines names and sound; actual bank kits, including custom kits, matter.</p><h3>Matrix</h3><p>Drum sequencer in a drum channel’s Piano Roll opens rows of hits and time steps. Enable cells to build a groove; right-click erases. Match cycle length and step resolution to the pattern. Applied results remain editable notes.</p><h3>Generation</h3><p>Generate drum groove offers drum rhythms and sections. Check Existing notes: Replace removes the old pattern notes; Keep and add retains them and adds the new result.</p>"
      },
      "exercise": {
        "ru": "Соберите бочку, малый и хэт в матрице и проверьте ноты в Piano Roll.",
        "en": "Build kick, snare and hi-hat in the matrix and inspect the Piano Roll notes."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "ghost",
      "group": "notes",
      "title": {
        "ru": "Ghost: соседние MIDI-ноты и спектр WAV",
        "en": "Ghost: adjacent MIDI notes and WAV spectrum"
      },
      "body": {
        "ru": "<h3>Источник</h3><p>Ghost берёт канал непосредственно под текущим. Для MIDI это полупрозрачные ноты в контексте размещений, для WAV — жёлтая высотная спектрограмма. Переставьте каналы, если нужен другой ориентир.</p><h3>Только изображение</h3><p>Ghost сам не добавляет нот и не включает звук нижнего канала. MIX независимо управляет совместным прослушиванием. Текущие ноты рисуются поверх фона, чтобы их можно было редактировать.</p><h3>Как читать WAV</h3><p>Яркие полосы показывают энергию частот. Обертоны одного инструмента выглядят как несколько высот; шум и реверберация дают ложные следы. Это не готовая партитура. Для создания кандидатов нот используйте отдельный источник WAV spectrogram в Generate.</p>",
        "en": "<h3>Source</h3><p>Ghost references the lane immediately below. MIDI appears as translucent notes in placement context; WAV appears as a yellow pitch spectrogram. Reorder lanes to change the reference.</p><h3>Visual only</h3><p>Ghost neither inserts notes nor enables the lower lane’s audio. MIX independently controls contextual playback. Current notes remain on top for editing.</p><h3>Reading WAV</h3><p>Bright bands show frequency energy. One instrument’s harmonics may resemble several pitches; noise and reverb create misleading traces. This is not a finished transcription. Use the separate WAV spectrogram source in Generate to produce candidate notes.</p>"
      },
      "exercise": {
        "ru": "Проверьте Ghost при выключенном MIX: фон должен оставаться визуальным ориентиром.",
        "en": "Check Ghost with MIX off: it remains a visual reference."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "automation",
      "group": "sound",
      "title": {
        "ru": "Автоматизация параметров паттерна",
        "en": "Pattern parameter automation"
      },
      "body": {
        "ru": "<h3>Редактор</h3><p>Automation в Piano Roll открывает кривые доступных параметров. Горизонталь совпадает со временем нот, вертикаль задаёт значение выбранного параметра. Добавляйте и перемещайте точки; подписи и цвет помогают различать кривые.</p><h3>Включение</h3><p>У параметров есть переключение активности. Выключенная кривая остаётся редактируемой, но не должна применяться как активная. Миниатюры и значки в аранжировщике показывают наличие и состояние автоматизации.</p><h3>Повторы</h3><p>Автоматизация принадлежит паттерну и повторяется с его размещениями. Для другого развития в одном повторе создайте отдельный клон. Не путайте MIDI-автоматизацию с настройкой общей громкости или статическими Audio FX проекта.</p>",
        "en": "<h3>Editor</h3><p>Automation in Piano Roll opens curves for available parameters. X follows note time and Y is the selected parameter value. Add and move points; labels and colors distinguish curves.</p><h3>Activation</h3><p>Parameters can be enabled or bypassed. A bypassed curve remains editable but is not applied as active. Arranger badges and thumbnails indicate automation and bypass state.</p><h3>Repeats</h3><p>Automation belongs to the pattern and repeats with its placements. Clone a pattern for a different evolution in one repeat. MIDI automation is distinct from master volume and static project Audio FX settings.</p>"
      },
      "exercise": {
        "ru": "Создайте плавное изменение параметра и сравните включённую и выключенную кривую.",
        "en": "Create a gradual parameter change and compare enabled and bypassed playback."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "soundfont",
      "group": "sound",
      "title": {
        "ru": "SoundFont: банк сайта, копия и связанный файл",
        "en": "SoundFont: site bank, remembered copy and linked file"
      },
      "body": {
        "ru": "<h3>Выбор</h3><p>SoundFont… открывает библиотеку. Load from this site / GitHub Pages загружает комплектный банк и запоминает копию в IndexedDB. Use and remember copy сохраняет копию вашего .sf2/.sf3. Link a file on disk связывает файл, когда браузер поддерживает доступ.</p><h3>Файл и разрешение</h3><p>Связанный файл требует доступного оригинала и разрешения браузера. Download to disk and use сохраняет обычный файл; если связь недоступна, используется отдельная копия в браузере. Forget удаляет запись библиотеки, не оригинал на диске. Программа не сканирует диск в поисках исчезнувшего банка.</p><h3>Перенос</h3><p>Выбранный банк действует для воспроизведения в этом браузере/адресе. Он не встроен в MIDI и .specca. Для одинакового звука на другом компьютере нужен тот же банк, инструменты и эффекты; лицензия банка остаётся за его авторами.</p>",
        "en": "<h3>Choose</h3><p>SoundFont… opens the library. Load from this site / GitHub Pages downloads the bundled bank and remembers an IndexedDB copy. Use and remember copy stores your .sf2/.sf3 copy. Link a file on disk links an original when browser access is supported.</p><h3>File access</h3><p>A linked bank needs its original file and browser permission. Download to disk and use saves a normal file; a browser copy is used when linking is unavailable. Forget removes the library record, not the original. The application does not scan the disk for missing banks.</p><h3>Transfer</h3><p>The selected bank serves playback for this browser/site. It is not embedded in MIDI or .specca. Matching sound elsewhere requires the same bank, instruments and effects. Bank licences remain with their authors.</p>"
      },
      "exercise": {
        "ru": "Сравните запись копии в браузере и запись связанного файла в библиотеке.",
        "en": "Compare a remembered browser copy with a linked-file library entry."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "instruments",
      "group": "sound",
      "title": {
        "ru": "Инструменты, чиптюн и банки",
        "en": "Instruments, chiptune and banks"
      },
      "body": {
        "ru": "<h3>Мелодия и ударные</h3><p>Instrument выбирает тембр текущего канала, а не отдельной нарисованной ноты. Мелодические пресеты и Drum Kit разделены. Подсказки показывают полное имя и идентичность банка; обрезанное название не означает потерю данных.</p><h3>Чиптюн</h3><p>Для чиптюн-каналов используются локально подготовленные формы волн и параметры канала. Такой звук не равен обычному GM-инструменту того же номера. Сохранение .specca сохраняет проектные настройки, а WAV фиксирует слышимый результат.</p><h3>Проверка</h3><p>Меняя банк или инструмент, прослушайте весь диапазон партии: атака, затухание, громкость и доступный регистр отличаются. Одинаковые MIDI-ноты могут потребовать изменения длительности и velocity для другого тембра.</p>",
        "en": "<h3>Melody and drums</h3><p>Instrument chooses the current channel’s sound, not just one drawn note. Melodic presets and Drum Kit selection are separate. Tooltips expose full names and bank identity; ellipsis does not mean lost data.</p><h3>Chiptune</h3><p>Chip channels use locally prepared waveforms and channel settings. This is not equivalent to a GM instrument with the same program number. .specca preserves project settings; WAV captures the audible result.</p><h3>Check</h3><p>After changing bank or instrument, audition the full part range. Attack, decay, level and useful register vary. The same MIDI notes may need duration and velocity adjustments for a new timbre.</p>"
      },
      "exercise": {
        "ru": "Прослушайте одну фразу двумя инструментами и сравните хвосты нот.",
        "en": "Audition one phrase with two instruments and compare note tails."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "mixer",
      "group": "sound",
      "title": {
        "ru": "Микшер: ON/MUTE, Solo, Pan и Master",
        "en": "Mixer: ON/MUTE, Solo, Pan and Master"
      },
      "body": {
        "ru": "<h3>Уровни</h3><p>Зелёный ON означает включённый канал, серый MUTE — отключённый. Vol регулирует уровень канала, Pan — положение в стерео. Общая громкость Master действует на вывод приложения; MIDI velocity относится к отдельным нотам и может менять характер тембра, а не только громкость.</p><h3>Solo</h3><p>Solo выделяет канал для прослушивания. При выключении восстанавливаются предыдущие состояния mute других каналов, а не безусловно включается всё. MIX в Piano Roll учитывает заглушённые каналы.</p><h3>Диагностика</h3><p>Если индикатор движется, но звука нет, проверьте громкость устройства, mute вкладки и выходную аудиосистему. Если молчит только партия, проверьте канал, инструмент, курсор и ноты. Избегайте перегруза суммы множества громких каналов.</p>",
        "en": "<h3>Levels</h3><p>Green ON means enabled; grey MUTE means silent. Vol sets channel level and Pan stereo position. Master controls application output. Per-note velocity may change timbre as well as loudness.</p><h3>Solo</h3><p>Solo isolates a channel. Disabling it restores previous mute states rather than unconditionally enabling every lane. Piano Roll MIX respects channel mute.</p><h3>Diagnosis</h3><p>If the meter moves but nothing is heard, check device volume, tab mute and output device. If only one part is silent, check its channel, instrument, playhead and notes. Avoid overloading the sum of many loud channels.</p>"
      },
      "exercise": {
        "ru": "Заглушите один канал, включите Solo другого и проверьте восстановление mute.",
        "en": "Mute one channel, solo another and check restored mute states afterward."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "fx",
      "group": "sound",
      "title": {
        "ru": "Audio FX: Chorus, Reverb и Delay",
        "en": "Audio FX: Chorus, Reverb and Delay"
      },
      "body": {
        "ru": "<h3>Назначение</h3><p>Audio FX открывает настройки эффектов проекта. Chorus расширяет/модулирует звук, Reverb создаёт пространство, Delay — повторения. Это разные обработки; проверяйте доступные уровни и параметры каждой отдельно.</p><h3>Сравнение</h3><p>Сначала прослушайте сухую партию, затем добавляйте один эффект. Длинный хвост не означает длинную MIDI-ноту. Плотный ревербератор может скрывать атаки, а задержка — создавать впечатление дополнительных нот.</p><h3>Экспорт</h3><p>Итоговый WAV рендерится с выбранными параметрами звука и эффектов средствами программы, без внешнего захвата системного выхода. MIDI передаёт события и доступные сообщения, но не гарантирует точную копию DSP другого синтезатора.</p>",
        "en": "<h3>Purpose</h3><p>Audio FX opens project effect settings. Chorus widens/modulates sound, Reverb supplies space and Delay adds repeats. These are separate processors; review each available level and control independently.</p><h3>Compare</h3><p>Start dry, then add one effect at a time. A long audible tail does not imply a long MIDI note. Heavy reverb can mask attacks and delay can sound like extra notes.</p><h3>Export</h3><p>WAV is rendered internally with chosen sound and effect settings, without external system-output capture. MIDI carries events and supported messages, not a guaranteed replica of another synthesizer’s DSP.</p>"
      },
      "exercise": {
        "ru": "Сравните одну фразу с каждым эффектом отдельно.",
        "en": "Compare one phrase with each effect independently."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "tempo-sr",
      "group": "sound",
      "title": {
        "ru": "BPM, карта темпа и Sample Rate",
        "en": "BPM, tempo map and Sample Rate"
      },
      "body": {
        "ru": "<h3>Темп</h3><p>BPM слева от SR открывает быстрый ввод темпа и ползунок. Project Settings содержит параметры проекта; импортированный MIDI может иметь изменения темпа. Такты/тики — музыкальное время, секунды зависят от темпа и его изменений.</p><h3>Частота аудио</h3><p>SR Auto использует частоту устройства; доступны 44.1, 48 и 96 kHz. Более высокая частота увеличивает нагрузку и не делает ноты музыкально точнее. При недоступной частоте возможен переход к частоте устройства; в диагностике импорта видна фактическая частота.</p><h3>Разные адреса</h3><p>Локаль и GitHub могут помнить разные SR и банки. При сравнении производительности сначала сравните их. Не меняйте темп для устранения аудиотреска: это изменяет музыку, а не производительность устройства.</p>",
        "en": "<h3>Tempo</h3><p>BPM next to SR opens quick numeric tempo and a slider. Project Settings contains project parameters; imported MIDI may include tempo changes. Bars/ticks are musical time; seconds depend on tempo and its changes.</p><h3>Sample rate</h3><p>SR Auto uses the device rate; 44.1, 48 and 96 kHz are available. Higher rates increase load and do not improve musical note accuracy. Unsupported rates may fall back to device rate; import diagnostics show the actual rate.</p><h3>Different origins</h3><p>Local and GitHub copies may remember different SR and banks. Compare these before judging performance. Changing tempo to cure crackle changes the music, not device performance.</p>"
      },
      "exercise": {
        "ru": "Сравните SR в двух копиях приложения и найдите actualSampleRate в Details.",
        "en": "Compare SR in two app copies and find actualSampleRate in Details."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "gen-overview",
      "group": "generate",
      "title": {
        "ru": "Генерация: источники и безопасное применение",
        "en": "Generation sources and safe application"
      },
      "body": {
        "ru": "<h3>Уровни</h3><p>Generate в Piano Roll заполняет текущий паттерн. Меню Generate содержит операции масштаба трека: композиция, вариация, пересочинение и форма. Не путайте применение к одному определению с заменой композиции.</p><h3>Источники</h3><p>Built-in rules строит ноты по правилам. Local phrase generator доступен в мелодическом контексте. Library phrase берёт материал из библиотеки. WAV spectrogram экспериментально извлекает кандидаты из нижнего WAV. Эти алгоритмы локальны и не требуют ключей API.</p><h3>До применения</h3><p>Проверяйте Preview, длину паттерна, текущий инструмент и Existing notes. Replace заменяет ноты, Keep and add добавляет. Cancel закрывает без применения, Undo возвращает предыдущую правку. Предпросмотр не равен сохранённому проекту.</p>",
        "en": "<h3>Scope</h3><p>Generate in Piano Roll fills the current pattern. The Generate menu offers track-level compose, variation, recompose and arrangement form. Applying to one definition differs from replacing a composition.</p><h3>Sources</h3><p>Built-in rules creates notes by rules. Local phrase generator is available in melodic context. Library phrase uses stored material. WAV spectrogram experimentally extracts candidates from the WAV below. Algorithms run locally without API keys.</p><h3>Before applying</h3><p>Check Preview, pattern length, current instrument and Existing notes. Replace replaces notes; Keep and add appends. Cancel closes without applying; Undo restores the preceding edit. A preview is not a saved project.</p>"
      },
      "exercise": {
        "ru": "Откройте Generate, смените источник и закройте Cancel; проверьте неизменность нот.",
        "en": "Change a Generate source, cancel and check notes remain unchanged."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "rules",
      "group": "generate",
      "title": {
        "ru": "Правила, тональность, ритм и секция",
        "en": "Rules, key, rhythm and section"
      },
      "body": {
        "ru": "<h3>Параметры</h3><p>В Built-in rules выберите Key, Scale, Rhythm, Genre и Section для мелодии или Groove и Section для ударных. Тональность ограничивает гармонический материал, ритм влияет на расположение событий, секция — на роль фразы.</p><h3>Предпросмотр</h3><p>Прослушивайте текущим инструментом и в темпе проекта. После генерации ноты можно двигать, менять velocity и длительности вручную. Автоматический результат — заготовка, не гарантия стилистически законченной композиции.</p><h3>FIX</h3><p>FIX в Piano Roll предназначен для коррекции высот вне выбранной гаммы. Это не исправление ритма, звукового банка или распознавания WAV. Перед исправлением определите нужную тональность и сохраните вариант.</p>",
        "en": "<h3>Controls</h3><p>Built-in rules offers Key, Scale, Rhythm, Genre and Section for melody, or Groove and Section for drums. Key constrains harmony, rhythm affects event timing and section shapes a phrase’s role.</p><h3>Preview</h3><p>Listen with the current instrument at project tempo. Generated notes remain manually editable, including pitch, velocity and duration. The result is a starting point, not guaranteed finished composition.</p><h3>FIX</h3><p>Piano Roll FIX corrects pitches outside the chosen scale. It does not repair rhythm, banks or WAV recognition. Establish the intended key and preserve a version before correcting.</p>"
      },
      "exercise": {
        "ru": "Сгенерируйте две секции с одинаковой тональностью и сравните ритм.",
        "en": "Generate two sections in one key and compare their rhythm."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "local-gen",
      "group": "generate",
      "title": {
        "ru": "Локальный генератор: Seed, правила и предпросмотр",
        "en": "Local generator: Seed, rules and preview"
      },
      "body": {
        "ru": "<h3>Работа с результатом</h3><p>Local phrase generator показывает предпросмотр рядом с параметрами. Настраивайте доступные правила мелодии, ритма, регистра и гармонического контекста, затем слушайте результат. Применение должно переносить именно выбранный вариант, а не скрыто генерировать новый.</p><h3>Seed</h3><p>Seed задаёт воспроизводимый вариант при одинаковом входном контексте и параметрах. Можно вводить/вставлять значение вручную. Pin фиксирует seed; история хранит 10 недавних значений. При смене входной мелодии или условий одного seed недостаточно для прежнего результата.</p><h3>Развитие материала</h3><p>Используйте доступные варианты развития мелодии и гармонизации как локальные преобразования. Проверяйте диапазоны партий и пересечения голосов. Сначала сравните на слух, затем Apply; Undo позволяет вернуться к предыдущему состоянию.</p>",
        "en": "<h3>Result workflow</h3><p>Local phrase generator keeps preview beside controls. Adjust available melody, rhythm, register and harmony-context rules, then listen. Applying transfers the selected preview rather than silently generating another candidate.</p><h3>Seed</h3><p>Seed reproduces a variant with the same input context and controls. Type or paste it manually. Pin fixes it; history remembers ten recent values. Changing input melody or conditions can change the result even with the same seed.</p><h3>Development</h3><p>Use available melody-development and harmonization options as local transformations. Check registers and voice crossings. Compare by ear before Apply; Undo returns to the earlier edit.</p>"
      },
      "exercise": {
        "ru": "Закрепите Seed, скопируйте его в блокнот и сравните предпросмотр с применёнными нотами.",
        "en": "Pin a seed, copy it to a text file and compare preview with applied notes."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "library",
      "group": "generate",
      "title": {
        "ru": "Библиотека фраз: импорт, фильтры и применение",
        "en": "Phrase library: import, filters and application"
      },
      "body": {
        "ru": "<h3>Наполнение</h3><p>Generate → Pattern library открывает локальную библиотеку. Добавляйте MIDI, выбирайте коллекцию, роль и фразу; поиск и счётчик помогают ориентироваться. Это библиотека музыкального материала, а не список сохранённых целых проектов.</p><h3>В паттерне</h3><p>В Generate → Library phrase выберите Collection, Role и Phrase. Preview использует текущий инструмент и темп. Короткая фраза повторяется до длины паттерна, длинная обрезается; Original pitches сохраняет высоты, Transpose to selected tonic переносит к выбранной тонике.</p><h3>Ограничения</h3><p>Ритм и velocity исходного материала сохраняются с подгонкой по длине. Цитирование оригинала возможно: импорт не делает чужую мелодию автоматически новой или свободной от прав. Перед применением проверяйте точный предпросмотр.</p>",
        "en": "<h3>Populate</h3><p>Generate → Pattern library opens the local library. Add MIDI, select collection, role and phrase; search and counts help navigation. This is a library of musical material, not whole saved projects.</p><h3>Use in a pattern</h3><p>Generate → Library phrase provides Collection, Role and Phrase. Preview uses the current instrument and tempo. Short phrases repeat to fill the pattern; long phrases are clipped. Original pitches retains pitches; Transpose to selected tonic shifts to the selected key.</p><h3>Limits</h3><p>Source rhythm and velocity survive length fitting. Results may quote the source: import does not automatically make someone else’s melody new or rights-free. Check the exact preview before applying.</p>"
      },
      "exercise": {
        "ru": "Примените одну фразу в коротком и длинном паттерне и сравните повтор/обрезку.",
        "en": "Use one phrase in short and long patterns and compare clipping/repetition."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "track-gen",
      "group": "generate",
      "title": {
        "ru": "Compose, MIDI variation и Recompose",
        "en": "Compose, MIDI variation and Recompose"
      },
      "body": {
        "ru": "<h3>Compose a track</h3><p>Операция создаёт многоканальную композицию по доступным глобальным правилам и структуре. Настройте параметры, инструменты/роли и seed, затем изучите предпросмотр. Это другой масштаб, чем Generate внутри одного Piano Roll.</p><h3>MIDI variation</h3><p>Создаёт вариант исходного MIDI-материала в рамках выбранных настроек. Сохраняйте исходник и сравнивайте ритм, высоты, гармонию и плотность, а не только название пресета.</p><h3>Recompose · keep arrangement</h3><p>Пересочиняет MIDI с сохранением каркаса аранжировки в рамках возможностей режима. До подтверждения проверьте, что именно меняет выбранная операция. При замене изменённого проекта используйте защитный Save/Discard/Cancel; после применения проверяйте начало, переходы и конец.</p>",
        "en": "<h3>Compose a track</h3><p>Creates a multichannel composition using available global rules and structure. Configure controls, instruments/roles and seed, then inspect the preview. This scope differs from one-pattern Piano Roll Generate.</p><h3>MIDI variation</h3><p>Makes a variant of source MIDI under the chosen settings. Keep the original and compare rhythm, pitch, harmony and density rather than preset names alone.</p><h3>Recompose · keep arrangement</h3><p>Rewrites MIDI while retaining the arrangement framework within the mode’s supported behavior. Check what the selected operation changes before confirming. Respect Save/Discard/Cancel protection for modified work, then review the beginning, transitions and ending.</p>"
      },
      "exercise": {
        "ru": "Экспортируйте исходник, затем сравните Variation и Recompose на коротком MIDI.",
        "en": "Export the original, then compare Variation and Recompose on short MIDI."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "spectrum",
      "group": "generate",
      "title": {
        "ru": "WAV → ноты: моно, полифония и фильтры",
        "en": "WAV to notes: mono, polyphony and filters"
      },
      "body": {
        "ru": "<h3>Источник и режим</h3><p>В Generate выберите WAV spectrogram. Источник — WAV-канал непосредственно ниже в пределах открытого паттерна. Mono отслеживает самую яркую высоту, Poly — несколько полос, с ограничением числа голосов на клип. Preview plays candidates текущим инструментом, не исходный WAV.</p><h3>Порог и длительность</h3><p>Порог яркости ниже — больше тихих нот и шума, выше — только яркие полосы. Минимальная длина отбрасывает короткие всплески. Gap склеивает ту же высоту через провал; 0 отключает склейку. Release margin снижает порог продолжения относительно начала и сохраняет тихие хвосты. Диапазон MIDI исключает лишний регистр.</p><h3>Время и частота</h3><p>Hop 20/40/80/160 мс задаёт шаг срезов. FFT 2048/4096/8192 даёт примерно 186/372/743 мс временного размытия: меньший hop его не отменяет. Длинное окно лучше различает низкие высоты, короткое — атаки. До 8192 срезов на клип.</p><h3>Обертоны и пределы</h3><p>Фильтр обертонов 0 выключен; меньшее ненулевое dB сильнее подавляет слабые верхние полосы, но может удалить настоящую октаву/квинту. Реверберация, шум, аккорды и повторные атаки одной высоты требуют ручной правки. Это эвристика, не точная транскрипция произвольного микса; обрезка около 5.5 kHz и усреднение стерео тоже ограничивают анализ.</p>",
        "en": "<h3>Source and mode</h3><p>Choose WAV spectrogram in Generate. The source is the WAV immediately below, within the open pattern. Mono tracks the brightest pitch; Poly tracks several bands with a per-clip voice cap. Candidate preview plays the current instrument, not the original WAV.</p><h3>Threshold and duration</h3><p>Lower brightness threshold admits quiet notes and noise; higher keeps brighter bands. Minimum duration rejects short bursts. Gap bridges drops at the same pitch; zero disables bridging. Release margin lowers the continuation threshold to retain tails. MIDI range excludes unwanted registers.</p><h3>Time and frequency</h3><p>Hop 20/40/80/160 ms sets slice spacing. FFT 2048/4096/8192 produces roughly 186/372/743 ms of time smear; smaller hop does not remove it. Longer windows resolve low pitches better; shorter windows localize attacks. Up to 8192 slices per clip.</p><h3>Harmonics and limits</h3><p>Harmonic filter zero is off; lower nonzero dB suppresses weaker upper bands more strongly but can erase real octave/fifth notes. Reverb, noise, chords and repeated same-pitch attacks need manual correction. This is heuristic, not exact arbitrary-mix transcription; a roughly 5.5 kHz cutoff and stereo averaging also limit analysis.</p>"
      },
      "exercise": {
        "ru": "Сравните Mono/Poly и фильтр 0/12 dB на одном коротком WAV; применяйте только после прослушивания.",
        "en": "Compare Mono/Poly and harmonic filter 0/12 dB on one short WAV; listen before applying."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "wav-export",
      "group": "output",
      "title": {
        "ru": "Экспорт WAV и хвосты эффектов",
        "en": "WAV export and effect tails"
      },
      "body": {
        "ru": "<h3>Готовый звук</h3><p>File → Export WAV открывает параметры рендера. Проверьте диапазон, доступные параметры качества и длину хвоста. Используется выбранный SoundFont и настройки композиции; внешняя запись звука компьютера не требуется.</p><h3>Перед экспортом</h3><p>Проверьте mute/solo, громкости, инструменты, эффекты и наличие WAV-ресурсов. Сначала отрендерите короткий участок, затем весь трек. MIDI и WAV — разные результаты: первый редактируем как события, второй звучит одинаковой записанной волной.</p><h3>Хвост</h3><p>Release инструмента, Reverb и Delay могут звучать после последнего note-off. Слишком короткий конец обрезает хвост. Экспорт не исправляет ошибочные ноты, перегруженную аранжировку или неверный банк.</p>",
        "en": "<h3>Rendered sound</h3><p>File → Export WAV opens render settings. Review range, available quality settings and tail length. Rendering uses the selected SoundFont and composition settings without recording external computer output.</p><h3>Before export</h3><p>Check mute/solo, levels, instruments, effects and WAV resources. Render a short passage first, then the full track. MIDI is editable event data; WAV is a recorded waveform.</p><h3>Tail</h3><p>Instrument release, Reverb and Delay may sound after the last note-off. Ending too early cuts the tail. Rendering does not fix wrong notes, an overloaded arrangement or an incorrect bank.</p>"
      },
      "exercise": {
        "ru": "Экспортируйте фразу с Delay и проверьте конец записи.",
        "en": "Export a phrase with Delay and listen to the recording’s ending."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "player",
      "group": "output",
      "title": {
        "ru": "Player и плейлист MIDI",
        "en": "Player and MIDI playlist"
      },
      "body": {
        "ru": "<h3>Отдельное окно</h3><p>Player → Open Player открывает MIDI-плеер; F5 — назначенное приложением сочетание открытия. Здесь можно слушать файлы плейлиста независимо от нотного редактирования. Для редактируемых каналов используйте File → Import MIDI as channels.</p><h3>Список</h3><p>Save Playlist сохраняет список средствами плеера, Clear Playlist очищает его. Плейлист — не .specca и не резервная копия аранжировки с WAV. Храните исходные MIDI отдельно.</p><h3>Общий звук</h3><p>Плеер использует аудиосистему приложения, выбранный банк и общую громкость. При проблемах проверяйте Enable audio, аудиостатус и SoundFont так же, как в редакторе.</p>",
        "en": "<h3>Separate view</h3><p>Player → Open Player opens the MIDI player; F5 is its application shortcut. Listen to playlist files separately from note editing. Use File → Import MIDI as channels for editable lanes.</p><h3>Playlist</h3><p>Save Playlist saves the player list and Clear Playlist empties it. A playlist is not .specca or an arrangement backup containing WAV. Keep source MIDI files separately.</p><h3>Shared audio</h3><p>Player uses the application audio system, selected bank and master volume. Check Enable audio, audio status and SoundFont as in the editor when troubleshooting.</p>"
      },
      "exercise": {
        "ru": "Откройте MIDI в Player, затем отдельно импортируйте его в редактор и сравните назначение режимов.",
        "en": "Listen in Player, then import the MIDI into the editor and compare the workflows."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "shortcuts",
      "group": "reference",
      "title": {
        "ru": "Мышь, сочетания клавиш и фокус",
        "en": "Mouse, shortcuts and focus"
      },
      "body": {
        "ru": "<h3>Транспорт</h3><p>Space переключает воспроизведение вне полей ввода и диалогов; раскладка клавиатуры не должна менять это действие. В поле ввода пробел остаётся текстом. F5 открывает Player в контексте приложения.</p><h3>Редактирование</h3><p>Ctrl/Cmd+C/X/V — копировать/вырезать/вставить в активном редакторе; поддерживаются соответствующие физические клавиши русской раскладки. Edit содержит те же команды и Undo/Redo. Shift используется для добавочного выделения и рамки; Alt в Piano Roll временно обходит Snap.</p><h3>Контекст</h3><p>ПКМ по ноте/клипу стирает, по пустому месту снимает выделение, по заголовку канала открывает доступные действия; полоса петли имеет собственный контекст. В диалогах Escape обычно закрывает окно без применения, но не прерывает уже заблокированную фазу применения импорта. Всегда проверяйте, где фокус.</p>",
        "en": "<h3>Transport</h3><p>Space toggles playback outside inputs and dialogs regardless of keyboard layout. In a text input it remains text. F5 opens Player in application context.</p><h3>Editing</h3><p>Ctrl/Cmd+C/X/V copies/cuts/pastes in the active editor, with matching physical keys supported in Russian layout. Edit provides these actions and Undo/Redo. Shift supports additive/rectangle selection; Alt temporarily bypasses Piano Roll Snap.</p><h3>Context</h3><p>Right-click a note/clip to erase, empty space to deselect or a channel header for available actions. The loop strip has its own context. Escape generally dismisses dialogs without applying, but cannot interrupt a locked project-apply phase. Check focus before acting.</p>"
      },
      "exercise": {
        "ru": "Проверьте буфер в обоих редакторах и Space с фокусом внутри/вне поля имени.",
        "en": "Try the clipboard in both editors and Space inside/outside a name input."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "settings",
      "group": "reference",
      "title": {
        "ru": "Settings, язык, обучение и справка",
        "en": "Settings, language, learning and help"
      },
      "body": {
        "ru": "<h3>Разделы Settings</h3><p>About показывает сведения о программе. Language выбирает English/Russian; выбор хранится локально. Перевод старых окон ещё не полностью унифицирован, поэтому в справке сохраняются реальные английские названия кнопок.</p><h3>Два руководства</h3><p>Help описывает функции приложения. Learning — отдельный учебник музыкальных основ с главами, упражнениями и ответами. Они используют похожую навигацию, но независимые последнюю страницу, язык и отметки прочитанного.</p><h3>Как читать справку</h3><p>Поиск проверяет заголовки и текст, слева главы сгруппированы по задачам. Справа прокручивается материал; Close закреплён в шапке. Previous/Next листают полный порядок глав, даже при активном фильтре поиска. Отметки прочитанного хранятся только в этом браузере.</p>",
        "en": "<h3>Settings menu</h3><p>About shows application information. Language selects English/Russian and remembers it locally. Legacy dialogs are not fully translated, so this manual retains actual English control names.</p><h3>Two guides</h3><p>Help documents application features. Learning is a separate music-fundamentals textbook with chapters, exercises and answers. They share navigation style but retain independent last page, language and read marks.</p><h3>Using this manual</h3><p>Search matches titles and text; chapters are grouped by task on the left. Content scrolls on the right and Close stays in the header. Previous/Next follows the complete chapter order even with a search filter. Read marks are local to this browser.</p>"
      },
      "exercise": {
        "ru": "Найдите «Seed» поиском, затем откройте Learning и проверьте независимую навигацию.",
        "en": "Search for “Seed”, then open Learning and check its independent navigation."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "troubleshooting",
      "group": "reference",
      "title": {
        "ru": "Диагностика: нет звука, медленно, пропали данные",
        "en": "Troubleshooting: silence, delays and missing data"
      },
      "body": {
        "ru": "<h3>Нет звука</h3><p>Нажмите Enable audio/Retry audio, прочитайте аудиостатус. Проверьте доступность банка, разрешение связанного файла, Master, mute/solo, MIX, позицию и ноты. Если шкала уровня движется, проверьте mute вкладки, громкость системы и устройство вывода.</p><h3>Медленно или рывки</h3><p>Сравните SR и банк, отключите лишнюю нагрузку и проверьте тот же файл. В импорте раскройте Details: долгое чтение, сравнение и отрисовка — разные причины. Быстрый импорт не доказывает отсутствие проблем воспроизведения; отчёт помогает сузить поиск, а не обещает диагноз.</p><h3>Не вижу проекты</h3><p>Проверьте тот же браузер, профиль, адрес и порт. Локаль и GitHub имеют разные хранилища. git pull обновляет код, не переносит проекты браузера. Вернуть переносимый проект можно через Import Project; без резервной копии очищенное хранилище не восстанавливается из репозитория.</p><h3>Обновление</h3><p>Обновляйте текущую рабочую ветку по инструкции README, перезапускайте локальный сервер и проверяйте номер версии в шапке. Перед очисткой данных сайта экспортируйте проекты и нужные материалы.</p>",
        "en": "<h3>Silence</h3><p>Use Enable audio/Retry audio and read audio status. Check bank access, linked-file permission, Master, mute/solo, MIX, position and notes. If the meter moves, check tab mute, system volume and output device.</p><h3>Slow or glitchy</h3><p>Compare SR and bank, reduce unrelated load and retest the same file. Import Details separates reading, comparison and drawing delays. Fast import does not prove glitch-free playback; reports narrow investigation rather than guarantee a diagnosis.</p><h3>Missing projects</h3><p>Check the same browser, profile, address and port. Local and GitHub storage are separate. git pull updates code, not browser projects. Restore portable work with Import Project; cleared browser data cannot be recovered from the repository without a backup.</p><h3>Updates</h3><p>Follow the README for the active working branch, restart the local server and verify the header version. Export projects and required material before clearing site data.</p>"
      },
      "exercise": {
        "ru": "Найдите версию приложения, текущий SR и адрес; сохраните .specca до диагностики.",
        "en": "Locate version, SR and origin; export .specca before troubleshooting."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "local-controls",
      "group": "generate",
      "title": {
        "ru": "Локальный генератор: задачи, алгоритмы и Advanced",
        "en": "Local generator tasks, algorithms and Advanced"
      },
      "body": {
        "ru": "<h3>Task — работа с исходником</h3><p>New phrase создаёт новую фразу. Keep rhythm · vary pitches сохраняет ритм и меняет высоты; Keep pitches · vary rhythm — наоборот. Close variation вносит близкие изменения высот; Answer инвертирует контур; Continue заполняет пустой хвост. Для преобразований нужен подходящий исходный материал в паттерне.</p><h3>Algorithm и гармония</h3><p>Motif / Hook строит мотив, Question / Answer — вопрос/ответ, Random Walk — пошаговое движение, Rhythmic Riff — рифф, Arpeggio — аккордовые высоты, Generative / Free — свободный вариант. Harmony source выбирает внутреннюю гамму либо доступный контекст. Внутренняя гармония I–IV–V–I: один модальный трезвучный аккорд на такт.</p><h3>Advanced settings</h3><p>Lowest/Highest MIDI key задают регистр 0–127. Maximum leap — предел скачка 1–24 полутона (при разрешении выполняется по возможности). Grid — 4/8/16 слотов на такт. Density 1–100% задаёт заполнение слотов; Variation 0–100% — изменения повторного мотива. Gate 10–100% — длительность относительно слота; Swing 0–60% — смещение. Velocity variation 0–30 меняет акценты. Arpeggio order: вверх/вниз, вверх, вниз или случайно; Ending: разрешение в тонику либо открытый конец.</p><h3>Take и воспроизводимость</h3><p>Доступны три Take. Для точного повторения нужны тот же Seed, Take, длина паттерна, исходник и параметры. Pin блокирует только Seed: другие настройки по-прежнему меняют результат. Снимите Pin для ручного ввода или выбора недавнего значения.</p>",
        "en": "<h3>Task and source</h3><p>New phrase creates fresh material. Keep rhythm · vary pitches preserves timing; Keep pitches · vary rhythm preserves pitches. Close variation makes nearby pitch changes; Answer inverts contour; Continue fills an empty tail. Transformations need suitable source material in the pattern.</p><h3>Algorithm and harmony</h3><p>Motif / Hook builds a motif, Question / Answer paired phrases, Random Walk stepwise movement, Rhythmic Riff a riff, Arpeggio chord pitches, and Generative / Free a freer variant. Harmony source chooses internal scale or available context. Internal harmony is I–IV–V–I, one modal triad per bar.</p><h3>Advanced settings</h3><p>Lowest/Highest MIDI key sets register 0–127. Maximum leap is 1–24 semitones, best-effort at resolution. Grid gives 4/8/16 slots per bar. Density 1–100% fills slots; Variation 0–100% changes recurring motifs. Gate 10–100% controls length relative to a slot; Swing 0–60% offsets timing. Velocity variation 0–30 changes accents. Arpeggio order is up/down, up, down or random; Ending resolves to tonic or stays open.</p><h3>Take and reproduction</h3><p>Three Takes are available. Reproduction requires the same Seed, Take, pattern length, input and controls. Pin locks only Seed: other controls still change the result. Unpin to type or select a recent seed.</p>"
      },
      "exercise": {
        "ru": "С одним Seed сравните три Take, затем смените Gate и проверьте длины нот.",
        "en": "Compare three Takes with one seed, then change Gate and inspect note lengths."
      },
      "answer": {
        "ru": "Проверяйте результат сначала в небольшом проекте. Изменения нот и аранжировки можно отменять через Edit → Undo; для надёжной резервной копии используйте Export Project.",
        "en": "Try changes in a small project first. Use Edit → Undo for note and arrangement edits; use Export Project for a portable backup."
      }
    },
    {
      "id": "reconstruction",
      "group": "generate",
      "title": {
        "ru": "Реконструкция партии: WAV + MIDI / Jam PDF",
        "en": "Part reconstruction: WAV + MIDI / Jam PDF"
      },
      "body": {
        "ru": "<h3>Источники</h3><p>Generate → Reconstruct part открывает отдельную локальную мастерскую. Загрузите WAV-стэм и черновой MIDI либо текстовую шестиструнную табулатуру Jam PDF. Нотные PDF и сканы не распознаются. Импорт может заменять или добавлять кандидатов; проект не меняется до Add to project. Можно создать аккордовую гипотезу из строк D C D / Bb Am7 Dsus4; заголовки пропускаются, повторы ×N не разворачиваются.</p><h3>Совмещение</h3><p>Выберите начало участка WAV и длину 1–60 секунд. Положительный MIDI offset задерживает ноты относительно WAV. Для PDF задайте BPM, долей на такт и Capo: ритм приближён по координатам, а длительности не восстановлены по нотному стану. PDF duration предлагает оценку до следующей атаки (максимум две доли, gate 85%) либо прежнюю фиксированную длину. Высоты можно сдвинуть отдельной командой. Таблица редактирует начало/длину в секундах, MIDI key, velocity и принятие каждой ноты.</p><h3>Спектр и прослушивание</h3><p>Analyze строит жёлтый спектр под бирюзовыми нотами в диапазоне 24–108. Переключайте Mid, Left, Right и Side; после смены режима повторите анализ. Listen сравнивает WAV, MIDI или оба источника. MIDI звучит простым синтезом, не SoundFont проекта. Спектр относительный; обертоны не доказывают отдельные ноты.</p><h3>Уточнение и сохранение</h3><p>Refine сдвигает атаки принятых нот участка в пределах ±80 мс по росту энергии. Высоты и длительности не исправляет; проверьте результат и используйте Undo draft при ошибке. Save draft JSON сохраняет все кандидаты и параметры, но не WAV; автоматического сохранения при закрытии нет. Export MIDI выводит только принятые ноты со сдвигом. Add to project добавляет новый редактируемый канал, не меняя темп проекта; Edit → Undo отменяет добавление. WAV в проект добавляйте отдельно. Режим ударных и многодорожечная сессия описаны в следующих главах. Автоматического объединения свидетельств разных источников пока нет.</p>",
        "en": "<h3>Sources</h3><p>Generate → Reconstruct part opens a local workbench. Load a WAV stem and draft MIDI or a Jam text-based six-string tablature PDF. Staff notation PDFs and scans are not recognized. Import may replace or append candidates; the project changes only with Add to project. Chord-only lines such as D C D or Bb Am7 Dsus4 can build a chord hypothesis; headings are skipped and ×N repeats are not expanded.</p><h3>Alignment</h3><p>Select WAV start and a 1–60 second section. Positive MIDI offset delays notes against WAV. For PDF choose BPM, beats per bar and Capo: rhythm is estimated from coordinates, not read from staff notation, and durations are approximate. PDF duration uses the next onset (at most two beats, 85% gate) or the legacy fixed estimate. Apply pitch shifts separately. The table edits seconds, duration, MIDI key, velocity and acceptance.</p><h3>Spectrum and audition</h3><p>Analyze draws a yellow spectrum behind mint notes for pitches 24–108. Switch Mid, Left, Right or Side and analyze again. Listen compares WAV, MIDI or both. MIDI uses a reference synth rather than the project SoundFont. Spectrum intensity is relative and harmonics do not prove additional notes.</p><h3>Refinement and output</h3><p>Refine adjusts accepted attacks within ±80 ms using energy rises in the chosen section. It does not correct pitch or duration; review and use Undo draft. Save draft JSON keeps all candidates and settings but not WAV; closing does not autosave. Export MIDI outputs accepted notes with offset. Add to project creates an editable channel without changing project tempo; Edit → Undo reverses insertion. Import reference WAV separately into the project. Drum analysis and multi-reference sessions are covered in the next chapters. Automatic evidence fusion is not implemented.</p>"
      },
      "exercise": {
        "ru": "Загрузите короткий стэм и MIDI, совместите их по времени, сравните звук и отмените пробное Refine.",
        "en": "Load a short stem and MIDI, align them, compare audio and undo a trial Refine."
      },
      "answer": {
        "ru": "Начните с одного узнаваемого фрагмента. Сохраните черновик до закрытия и сравнивайте с оригиналом.",
        "en": "Start with a recognizable short passage. Save the draft before closing and compare against the source."
      }
    },
    {
      "id": "reconstruction-session",
      "group": "generate",
      "title": {
        "ru": "Сессия реконструкции: стэмы и кандидаты",
        "en": "Reconstruction sessions: stems and candidates"
      },
      "body": {
        "ru": "<h3>Несколько источников</h3><p>В Reconstruct part можно выбрать несколько WAV: до 12 источников и 300 MB декодированного аудио в сессии, каждый WAV до 100 MB/30 минут. Analysis reference выбирает стэм для спектра, Refine и детектора ударных. Role отмечает original, bass, melody, vocal, drums или other, но не включает автоматическое распознавание. WAV offset двигает только этот источник; положительное значение задерживает его относительно общего времени.</p><h3>Совместный звук</h3><p>У каждого источника есть уровень, Mute, Solo и стереопредставление. Первый новый WAV включён, последующие добавляются заглушёнными, чтобы не удвоить звук случайно. При Solo слышны только незаглушённые solo-источники; отсутствующий solo-файл нужно перепривязать или снять Solo. Общий Preview volume регулирует окно, а не Master проекта. MIDI offset двигает все кандидаты, но не WAV.</p><h3>Оценка и ручное решение</h3><p>Analyze, затем Assess pitches оценивает мелодические кандидаты в выбранном участке. Зелёный — заметная энергия нужной высоты, золотой — неоднозначность/возможный обертон, красный — слабая энергия, голубой — ещё не оценено, серый — отклонено. Это относительная эвристика, не вероятность правильности. В таблице указан WAV и причина. ✓ Manual — ваша независимая отметка проверки. Фильтры показывают группы, Reject weak отклоняет слабые, кроме вручную подтверждённых; Confirm filtered отмечает принятые в текущем фильтре.</p><h3>Происхождение и сохранение</h3><p>PDF-кандидаты хранят файл, страницу, строку, такт, струну и лад; время по-прежнему приблизительное. Session JSON v2 хранит кандидатов, роли, ссылки, уровни, сдвиги и настройки, но не аудио. После загрузки выберите WAV с теми же именем/размером для перепривязки; это не проверка содержимого по хешу. Оценки спектра сбрасываются до повторного анализа. Старые JSON v1 поддерживаются. Remove source удаляет только ссылку; Clear session после подтверждения очищает кандидатов, источники, настройки и историю, не трогая файлы на диске и основной проект.</p><h3>Если WAV не загрузился</h3><p>Под полем WAV есть копируемая диагностика: имя файла, размер, длительность, частота и расход декодированной памяти. Лимиты файла 100 MiB, длительности 30 минут и памяти сессии 300 MiB — разные ограничения. Чтение идёт с частотой файла в пределах 8–96 kHz, независимо от устройства вывода. Повторная загрузка того же имени/размера заменяет ссылку. Пока выбранный WAV отсутствует, Analyze недоступен: сначала добейтесь статуса LOADED, затем выберите участок и запускайте анализ. Если файл отклонён, предыдущие источники сохраняются; причину можно скопировать кнопкой Copy WAV details.</p><h3>Слои гипотез (v1.56)</h3><p>Импорт с Append создаёт отдельный слой MIDI/PDF/ударов. View управляет изображением и таблицей, Listen — MIDI-прослушиванием, MIDI Output — итогом. Они независимы. Compare показывает совпадения и конфликты видимых принятых событий в пределах ±60 мс; разные высоты могут быть аккордом. Вывод и прослушивание объединяют одинаковые высоты разных слоёв с близкими началами, предпочитая ручное подтверждение. Pin result копирует итог в подтверждённую основу, выключая исходные слои из звука/вывода, но не удаляя их. Undo возвращает правку. Remove layer удаляет слой после подтверждения. JSON v3 хранит слои/переключатели, старые сессии поддерживаются. Все MIDI-слои пока используют общий offset. Извлечение новых мелодических кандидатов из WAV пока делается отдельно в Piano Roll; автоматической коррекции конфликтов нет.</p>",
        "en": "<h3>Multiple sources</h3><p>Reconstruct part accepts up to twelve WAV references and 300 MB of decoded audio per session, with a 100 MB/30 minute limit per file. Analysis reference selects the source for spectrum, Refine and drum detection. Role labels original, bass, melody, vocal, drums or other; it does not automatically recognize instruments. Positive WAV offset delays that reference on the common timeline.</p><h3>Mix audition</h3><p>Each reference has level, Mute, Solo and stereo mode. The first new WAV starts audible and subsequent sources start muted to avoid accidental doubling. Solo auditions only unmuted solo references; relink a missing solo file or disable its Solo. Preview volume controls this workbench, not project Master. MIDI offset shifts all candidates rather than the WAV sources.</p><h3>Evidence and decisions</h3><p>Analyze followed by Assess pitches evaluates melodic candidates in the section. Green means noticeable pitch energy, gold ambiguity or a possible harmonic, red weak energy, blue unassessed and grey rejected. This is a relative heuristic, not a correctness probability. The table names the WAV and reason. Manual confirmation is independent. Filters expose groups; Reject weak excludes manually confirmed notes, while Confirm filtered marks accepted notes in the current filter.</p><h3>Provenance and persistence</h3><p>PDF candidates retain file, page, row, bar, string and fret; timing remains approximate. Session JSON v2 stores candidates, roles, reference metadata, levels, offsets and settings, not audio. Reload matching name/size WAV files to relink; this is not content-hash verification. Scores are cleared until reassessment. Old v1 drafts remain supported. Remove source unlinks only; confirmed Clear session resets candidates, references, settings and history without changing disk files or the main project.</p><h3>If WAV loading fails</h3><p>The copyable WAV diagnostic shows file name, size, duration, sample rate and decoded memory. The 100 MiB file, 30 minute duration and 300 MiB session-memory limits are different constraints. Decoding uses the file rate within 8–96 kHz, independent of output device rate. Reloading the same name/size replaces the reference. Analyze stays unavailable while the selected WAV is missing: reach LOADED first, choose a section, then analyze. Rejected files do not remove previous sources. Use Copy WAV details to report the exact failure.</p><h3>Hypothesis layers (v1.56)</h3><p>Append imports create separate MIDI/PDF/drum layers. View controls display and table; Listen controls MIDI audition; MIDI Output controls the result. Compare reports visible accepted matches/conflicts within ±60 ms; different pitches may form a legitimate chord. Audition/output suppress same-pitch cross-layer events with nearby attacks, preferring manual confirmation. Pin result copies assembled output into a confirmed base, disables source-layer audition/output and retains source hypotheses. Undo reverses edits. Remove layer requires confirmation. Session JSON v3 retains layers and flags, supporting older drafts. All MIDI layers still share one offset. New melodic extraction from WAV remains in Piano Roll; conflicts are not corrected automatically.</p>"
      },
      "exercise": {
        "ru": "Загрузите два стэма, настройте роли и Solo, сохраните сессию и перепривяжите WAV после повторного открытия.",
        "en": "Load two stems, set roles and Solo, save the session and relink WAV after reopening."
      },
      "answer": {
        "ru": "Сохраните сессию до эксперимента. Оценки алгоритма не заменяют прослушивание, а MIDI не содержит исходные WAV.",
        "en": "Save the session before experimenting. Algorithmic evidence does not replace listening; MIDI does not contain the reference WAV files."
      }
    },
    {
      "id": "reconstruction-drums",
      "group": "generate",
      "title": {
        "ru": "Ударный стэм: атаки и назначения MIDI",
        "en": "Drum stems: attacks and MIDI assignments"
      },
      "body": {
        "ru": "<h3>Поиск ритмических точек</h3><p>Выберите загруженный ударный WAV в Analysis reference, задайте участок 1–60 секунд, раскройте Drum attacks и нажмите Detect attacks. Детектор работает локально в Worker: измеряет рост RMS с шагом около 5 мс в низкой (до ~180 Hz), средней и высокой (выше ~1800 Hz) областях. Порог меньше — больше событий; слишком низкий порог подхватывает шум и хвосты. Слабые утечки между полосами подавляются эвристически, сильные одновременные события сохраняются.</p><h3>Назначения</h3><p>По умолчанию Low → Kick 36, Mid → Snare 38, High → Closed hat 42. До поиска можно выбрать другие базовые GM-удары; Remap detected bands переносит уже найденные события по выбранным назначениям. Это предложения по полосам, не доказанное распознавание бочки/малого/хэта. Один реальный удар может дать несколько кандидатов; тихий удар может быть пропущен. Удаляйте лишнее флагом принятия.</p><h3>Правка и звук</h3><p>Фильтр Drum events показывает удары; в строке можно выбрать инструмент, номер MIDI, время, длительность, velocity и ручное подтверждение. Для одиночной проверки сократите участок. Встроенное прослушивание использует разные синтетические импульсы/шум для базовых семейств, не реальные сэмплы текущего Drum Kit. Подбор по спектральной палитре образцов SoundFont пока отсутствует. Сравнивайте ритм и грубый характер, а тембры доводите в основном редакторе.</p><h3>Совместная реконструкция</h3><p>Candidate import → Append сохраняет мелодические кандидаты и добавляет найденные удары; Replace заменяет весь черновик с Undo. Экспорт и Add to project разделяют мелодию и ударные на разные MIDI-каналы; ударные получают drum-канал. Pitch shift не меняет номера ударов. Основной Drum sequencer и выбор настоящего Drum Kit доступны после добавления в проект. Сохранение сессии сохраняет назначения полос и ручные правки; исходные WAV остаются отдельными.</p>",
        "en": "<h3>Rhythmic events</h3><p>Select a loaded drum WAV as Analysis reference, choose a 1–60 second section, expand Drum attacks and run Detect attacks. A local Worker measures RMS rises on roughly 5 ms steps in low (below about 180 Hz), mid and high (above about 1800 Hz) bands. Lower threshold finds more events but may capture noise and tails. Weak cross-band leakage is heuristically suppressed while strong simultaneous events are retained.</p><h3>Assignments</h3><p>Defaults are Low → Kick 36, Mid → Snare 38 and High → Closed hat 42. Choose other basic GM hits before detection or use Remap detected bands afterward. These are band proposals, not proven kick/snare/hat recognition. One real hit may produce several candidates and quiet hits may be missed. Reject extras using acceptance checkboxes.</p><h3>Edit and listen</h3><p>Drum events filter shows hits with editable instrument, MIDI number, time, duration, velocity and manual confirmation. Shorten the section to isolate a hit. Preview uses synthetic impulses/noise for basic families, not actual samples from the current Drum Kit. SoundFont sample-spectrum matching is not implemented. Compare rhythm and rough character, then finish timbres in the main editor.</p><h3>Combined reconstruction</h3><p>Candidate import → Append keeps melody candidates and adds detected drums; Replace replaces the draft with Undo. Export and Add to project split melody and drums onto separate MIDI channels, retaining drum identity. Pitch shift does not change drum numbers. The main Drum sequencer and actual Drum Kit selection become available after insertion. Sessions retain band assignments and manual edits; source WAV remains separate.</p>"
      },
      "exercise": {
        "ru": "На коротком стэме найдите атаки, замените High с closed hat на open hat, сравните и экспортируйте drum MIDI.",
        "en": "Detect a short drum passage, remap High from closed to open hat, compare and export drum MIDI."
      },
      "answer": {
        "ru": "Сохраните сессию до эксперимента. Оценки алгоритма не заменяют прослушивание, а MIDI не содержит исходные WAV.",
        "en": "Save the session before experimenting. Algorithmic evidence does not replace listening; MIDI does not contain the reference WAV files."
      }
    },
    {
      "id": "spectrum-variants",
      "group": "generate",
      "title": {
        "ru": "WAV → ноты: варианты A/B и закреплённая основа",
        "en": "WAV to notes: A/B variants and a pinned base"
      },
      "body": {
        "ru": "<h3>Не потерять удачную попытку</h3><p>В Piano Roll → Generate → WAV spectrogram появилась панель Variants. Save current сохраняет все параметры поиска и точные ноты текущего результата в браузере. Доступны 8 именованных вариантов; перед каждым Preview текущего результата автоматически запоминаются до 6 последних различающихся попыток. Последние корректные настройки восстанавливаются после перезагрузки. Это хранилище текущего адреса браузера, не часть .specca. При ошибке квоты показано предупреждение: Export JSON нужен как отдельная резервная копия.</p><h3>A/B</h3><p>Обычная кнопка Preview играет текущий A. Выберите вариант B и нажмите B saved: играют его сохранённые ноты текущим инструментом, с сохранёнными BPM/разрешением. Настройки и текущие ноты от прослушивания B не меняются. Restore settings возвращает параметры и заново анализирует текущий WAV. Use exact notes берёт сами сохранённые события: длина и MIDI-разрешение паттерна должны совпадать; другой WAV/участок требует подтверждения. Generate применяет именно выбранные события. Правка параметров возвращает обычный поиск.</p><h3>Основа и дополнения</h3><p>Pin base закрепляет весь текущий результат в этом окне. Меняйте параметры, чтобы искать дополнительные ноты: основа остаётся неизменной. Совпадающие по высоте и перекрывающиеся по времени события пропускаются как альтернативы; это не доказательство ошибки. Остальные дополнения можно включать галочками, по 50 на странице. Мятные ноты — основа, фиолетовые — дополнения. Base + additions временно включает/выключает сборку, Clear base возвращает текущий поиск. Generate применяет итог. Для исправления самой основы используйте Piano Roll либо снимите закрепление.</p><h3>Границы сохранения</h3><p>Основа и галочки дополнений живут только в открытом окне. Сохраните итог как вариант до закрытия: сохраняются объединённые точные ноты, не структура слоёв. Export JSON выгружает именованные варианты, недавние попытки и последние настройки; текущий результат добавляется в недавние, если он отличается. Import JSON заменяет архив после подтверждения, но не паттерн. WAV и инструмент в архив не вложены. Максимум 10000 нот на вариант, 60000 в архиве; ограничения памяти/квоты показываются явно. Выбор Keep and add при применении может добавить основу повторно к уже существующим нотам: для замены текущего паттерна используйте Replace.</p>",
        "en": "<h3>Keep a good attempt</h3><p>Piano Roll → Generate → WAV spectrogram now includes Variants. Save current retains all extraction controls and exact result notes in browser storage. Keep up to eight named variants; current Preview automatically remembers up to six distinct recent attempts. Last valid settings survive reload. This storage belongs to the browser/site, not the .specca project. Quota failures are reported; Export JSON provides a separate backup.</p><h3>A/B comparison</h3><p>Normal Preview plays current A. Select B and use B saved to play exact stored notes with the current instrument and stored BPM/resolution. Listening to B does not change controls or current notes. Restore settings recomputes against the current WAV. Use exact notes selects stored events: pattern length and MIDI resolution must match; a different source/position requires confirmation. Generate applies those exact events. Editing controls resumes ordinary extraction.</p><h3>Base and additions</h3><p>Pin base freezes the entire current result in this dialog. Adjust extraction controls to seek additions while retaining base notes unchanged. Same-pitch events overlapping the base are skipped as alternatives, not proven errors. Other additions have individual acceptance checkboxes, fifty per page. Mint is base and violet additions. Base + additions toggles assembly; Clear base returns to the current search. Generate applies the assembled result. Edit the base in Piano Roll or unpin it to correct it.</p><h3>Persistence boundaries</h3><p>Base and addition checkboxes exist only in the open dialog. Save the assembled result as a variant before closing: exact combined notes are retained, not layer structure. Export JSON contains named variants, recent attempts and last settings, adding the current distinct result to recents. Import replaces the archive after confirmation, not the pattern. Audio and instruments are not embedded. Limits are 10000 notes per variant and 60000 per archive; storage failures are explicit. Keep and add can duplicate base notes already in the pattern; choose Replace to replace the current pattern.</p>"
      },
      "exercise": {
        "ru": "Сохраните узнаваемый вариант, закрепите основу, измените порог и отключите одно дополнение. Сравните A/B и экспортируйте JSON.",
        "en": "Save a recognizable variant, pin its base, change the threshold and reject an addition. Compare A/B and export JSON."
      },
      "answer": {
        "ru": "Прослушивание сохранённого B не заменяет текущий A. Для точного возврата нужны Use exact notes; для повторного анализа — Restore settings.",
        "en": "Saved B audition does not replace current A. Use exact notes restores events; Restore settings reruns extraction."
      }
    }
  ]
};
