// Labels shared by every content editor: the visual/code switch, drag and drop, the outline and embedded apps.
export const contentShellLabels = {
  en: {
    contentShell: {
      modeLabel: 'Editing mode',
      visual: 'Visual',
      code: 'Code',
      codeHint: 'Advanced: edit the content as JSON. Changes apply as soon as the JSON is valid for this type.',
      invalidJson: 'The JSON is not valid at line {line}, column {column}.',
      invalidJsonGeneric: 'The JSON is not valid.',
      invalidShape: 'This JSON does not fit a {type} resource.',
      validJson: 'Valid JSON for this type.',
      customStructureTitle: 'This content keeps a structure of its own',
      customStructureBody:
        'Workflows read its keys ({keys}) as they are, so it is edited in the Code view to keep that structure intact.',
    },
    sortable: {
      grip: 'Drag to reorder',
      instructions:
        'To reorder, press Space or Enter to pick it up, use the arrow keys to move it and Space to drop it. Escape cancels.',
      pickedUp: 'Picked up {item} at position {position}.',
      movedTo: '{item} is now at position {position}.',
      droppedAt: '{item} dropped at position {position}.',
      cancelled: 'Reordering cancelled. {item} is back in its place.',
    },
    outline: {
      goTo: 'Go to {item}',
    },
    appSurface: {
      unavailable: 'This view opens the {app} app, which is not available here. Use the Code view to edit the content.',
    },
  },
  es: {
    contentShell: {
      modeLabel: 'Modo de edición',
      visual: 'Visual',
      code: 'Código',
      codeHint: 'Avanzado: edita el contenido como JSON. Los cambios se aplican apenas el JSON es válido para este tipo.',
      invalidJson: 'El JSON no es válido en la línea {line}, columna {column}.',
      invalidJsonGeneric: 'El JSON no es válido.',
      invalidShape: 'Este JSON no corresponde a un recurso de tipo {type}.',
      validJson: 'JSON válido para este tipo.',
      customStructureTitle: 'Este contenido tiene una estructura propia',
      customStructureBody:
        'Los workflows leen sus claves ({keys}) tal como están, por eso se edita en la vista de Código para conservar esa estructura.',
    },
    sortable: {
      grip: 'Arrastra para reordenar',
      instructions:
        'Para reordenar, pulsa Espacio o Enter para tomarlo, muévelo con las flechas y suéltalo con Espacio. Escape cancela.',
      pickedUp: 'Tomaste {item} en la posición {position}.',
      movedTo: '{item} quedó en la posición {position}.',
      droppedAt: 'Soltaste {item} en la posición {position}.',
      cancelled: 'Reordenamiento cancelado. {item} volvió a su lugar.',
    },
    outline: {
      goTo: 'Ir a {item}',
    },
    appSurface: {
      unavailable: 'Esta vista abre la app {app}, que no está disponible aquí. Usa la vista de Código para editar el contenido.',
    },
  },
  zh: {
    contentShell: {
      modeLabel: '编辑模式',
      visual: '可视化',
      code: '代码',
      codeHint: '高级：以 JSON 编辑内容。JSON 对该类型有效后即刻生效。',
      invalidJson: 'JSON 在第 {line} 行第 {column} 列无效。',
      invalidJsonGeneric: 'JSON 无效。',
      invalidShape: '该 JSON 不符合 {type} 类型资源的结构。',
      validJson: '该类型的 JSON 有效。',
      customStructureTitle: '此内容使用自有结构',
      customStructureBody: '工作流会直接读取其中的键（{keys}），因此请在代码视图中编辑，以保持结构不变。',
    },
    sortable: {
      grip: '拖动以重新排序',
      instructions: '重新排序：按空格键或回车键拿起，用方向键移动，再按空格键放下。按 Esc 取消。',
      pickedUp: '已拿起 {item}，位于第 {position} 位。',
      movedTo: '{item} 现在位于第 {position} 位。',
      droppedAt: '已将 {item} 放在第 {position} 位。',
      cancelled: '已取消排序。{item} 已回到原位。',
    },
    outline: {
      goTo: '前往 {item}',
    },
    appSurface: {
      unavailable: '此视图需要打开 {app} 应用，但此处不可用。请使用代码视图编辑内容。',
    },
  },
};
