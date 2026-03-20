const fs = require('fs');
const path = require('path');

/**
 * Convierte camelCase a snake_case
 */
function toSnakeCase(str) {
  return str
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/^_/, ''); // Elimina guión bajo inicial si existe
}

/**
 * Procesa el schema.prisma y agrega @map() y @@map()
 */
function convertSchemaToSnakeCase() {
  const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
  let content = fs.readFileSync(schemaPath, 'utf8');
  
  // Patrón para encontrar modelos
  const modelRegex = /^model\s+(\w+)\s*\{/gm;
  const models = [];
  
  let match;
  while ((match = modelRegex.exec(content)) !== null) {
    models.push({
      name: match[1],
      index: match.index,
      fullMatch: match[0]
    });
  }
  
  console.log(`Encontrados ${models.length} modelos`);
  
  // Procesar de atrás hacia adelante para no afectar los índices
  for (let i = models.length - 1; i >= 0; i--) {
    const model = models[i];
    const modelName = model.name;
    const snakeCaseModelName = toSnakeCase(modelName);
    
    // Encontrar el bloque completo del modelo
    const startIndex = model.index;
    let endIndex = content.indexOf('\n}', startIndex);
    
    if (endIndex === -1) continue;
    
    endIndex += 2; // Incluir \n}
    
    const modelBlock = content.substring(startIndex, endIndex);
    let newModelBlock = modelBlock;
    
    // 1. Agregar @@map() al final del modelo si no existe
    if (!modelBlock.includes('@@map(')) {
      // Buscar el último @@schema
      const schemaMatch = modelBlock.match(/@@schema\("([^"]+)"\)/);
      if (schemaMatch) {
        // Insertar @@map antes de @@schema
        newModelBlock = newModelBlock.replace(
          /(\s+)(@@schema\("[^"]+"\))/,
          `\n\n  @@map("${snakeCaseModelName}")$1$2`
        );
      } else {
        // Insertar antes del cierre }
        newModelBlock = newModelBlock.replace(
          /(\n})$/,
          `\n\n  @@map("${snakeCaseModelName}")$1`
        );
      }
    }
    
    // 2. Procesar campos - agregar @map() a cada campo
    const fieldRegex = /^  (\w+)\s+/gm;
    let fieldMatch;
    const fields = [];
    
    while ((fieldMatch = fieldRegex.exec(modelBlock)) !== null) {
      const fieldName = fieldMatch[1];
      // Ignorar si es parte de @@unique, @@index, @@map, @@schema, @@id
      if (fieldName.startsWith('@@') || fieldName.startsWith('@')) continue;
      fields.push(fieldName);
    }
    
    // Agregar @map() a cada campo si no lo tiene
    for (const fieldName of fields) {
      const snakeCaseFieldName = toSnakeCase(fieldName);
      
      // Solo agregar si el nombre cambia (no es ya snake_case)
      if (fieldName !== snakeCaseFieldName) {
        // Buscar la línea del campo - puede ocupar múltiples líneas
        const fieldLineRegex = new RegExp(
          `^  ${fieldName}\\s+(.+?)$`,
          'gm'
        );
        
        newModelBlock = newModelBlock.replace(
          fieldLineRegex,
          (match) => {
            // Si ya tiene @map, no agregarlo de nuevo
            if (match.includes('@map(')) {
              return match;
            }
            // Agregar @map al final de la línea (antes del salto de línea)
            return match.trimEnd() + ` @map("${snakeCaseFieldName}")`;
          }
        );
      }
    }
    
    // Reemplazar el bloque del modelo en el contenido
    content = content.substring(0, startIndex) + newModelBlock + content.substring(endIndex);
  }
  
  // Guardar el archivo modificado
  const backupPath = schemaPath + '.backup';
  fs.writeFileSync(backupPath, fs.readFileSync(schemaPath, 'utf8'));
  console.log(`✅ Backup creado en: ${backupPath}`);
  
  fs.writeFileSync(schemaPath, content, 'utf8');
  console.log(`✅ Schema actualizado con snake_case`);
  console.log(`📝 Se procesaron ${models.length} modelos`);
}

// Ejecutar
try {
  convertSchemaToSnakeCase();
  console.log('\n✨ Conversión completada exitosamente');
} catch (error) {
  console.error('❌ Error durante la conversión:', error);
  process.exit(1);
}
