// Labels of the document content editor, merged into the cognitiveResource namespace.
export const documentEditorLabels = {
  en: {
    documentEditor: {
      intro: "The file lives in your organization's storage. Here you only see and replace this file.",
      fileSection: 'File',
      aiSection: 'What the AI will see',
      driveName: 'Drive',
      unnamedFile: 'Unnamed file',
      legacyUrl:
        "This document points to an external address. Attach it from Drive so it is kept in your organization's storage.",
      aiNone:
        "There is no file yet. Once you attach one, the AI will receive its reference: name, type, size and location in the organization's storage.",
      aiReference:
        "A reference to the file: its name, type, size and location in the organization's storage, always the published version. The AI does not receive the content itself: to read it, the file is downloaded or its text is extracted first.",
    },
  },
  es: {
    documentEditor: {
      intro: 'El archivo vive en el almacenamiento de tu organización. Aquí solo ves y reemplazas este archivo.',
      fileSection: 'Archivo',
      aiSection: 'Qué verá la IA',
      driveName: 'Drive',
      unnamedFile: 'Archivo sin nombre',
      legacyUrl:
        'Este documento apunta a una dirección externa. Adjúntalo desde Drive para que quede en el almacenamiento de tu organización.',
      aiNone:
        'Aún no hay archivo. Cuando adjuntes uno, la IA recibirá su referencia: nombre, tipo, tamaño y ubicación en el almacenamiento de la organización.',
      aiReference:
        'Una referencia al archivo: su nombre, tipo, tamaño y ubicación en el almacenamiento de la organización, siempre la versión publicada. La IA no recibe el contenido en sí: para leerlo, primero se descarga el archivo o se extrae su texto.',
    },
  },
  zh: {
    documentEditor: {
      intro: '文件保存在你所在组织的存储中。此处只能查看和替换该文件。',
      fileSection: '文件',
      aiSection: 'AI 将看到的内容',
      driveName: '云盘',
      unnamedFile: '未命名文件',
      legacyUrl: '该文档指向外部地址。请从云盘附加，以便保存在组织的存储中。',
      aiNone: '尚无文件。附加文件后，AI 将收到其引用：名称、类型、大小以及在组织存储中的位置。',
      aiReference:
        '文件的引用：名称、类型、大小以及在组织存储中的位置，始终指向已发布的版本。AI 不会直接收到文件内容：如需读取，需先下载文件或提取其文本。',
    },
  },
};
