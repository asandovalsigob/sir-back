const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
let schema = fs.readFileSync(schemaPath, 'utf8');

console.log('🔄 Iniciando conversión de IDs ULID a numéricos...\n');

// Contador de conversiones
let conversions = {
  primaryKeys: 0,
  foreignKeys: 0,
  models: 0
};

// 1. Convertir Primary Keys: String @id @default(dbgenerated("generate_ulid()")) @db.VarChar(26) -> Int @id @default(autoincrement())
const primaryKeyPattern = /(\w+)\s+String\s+@id\s+@default\(dbgenerated\("generate_ulid\(\)"\)\)(\s+@map\("[^"]+"\))?\s+@db\.VarChar\(26\)/g;

schema = schema.replace(primaryKeyPattern, (match, fieldName, mapAttr) => {
  conversions.primaryKeys++;
  const mapPart = mapAttr || '';
  return `${fieldName}       Int      @id @default(autoincrement())${mapPart}`;
});

// 2. Convertir Foreign Keys: String @db.VarChar(26) -> Int
// IMPORTANTE: Solo campos que NO sean @id (ya procesados)
const foreignKeyPattern = /^(\s+\w*[Ii]d\w*)(\s+)String(\??)(\s+)(@map\("[^"]+"\))?(\s+)@db\.VarChar\(26\)/gm;

schema = schema.replace(foreignKeyPattern, (match, fieldName, space1, optional, space2, mapAttr, space3) => {
  conversions.foreignKeys++;
  const mapPart = mapAttr ? `${mapAttr}` : '';
  return `${fieldName}${space1}Int${optional}${space2}${mapPart}`.trim() + '\n';
});

// 3. Identificar modelos procesados (contar @@map)
const modelMatches = schema.match(/@@map\("[^"]+"\)/g);
conversions.models = modelMatches ? modelMatches.length : 0;

// Guardar el schema actualizado
fs.writeFileSync(schemaPath, schema);

console.log('✅ Conversión completada!\n');
console.log('📊 Estadísticas:');
console.log(`   - Primary Keys convertidos: ${conversions.primaryKeys}`);
console.log(`   - Foreign Keys convertidos: ${conversions.foreignKeys}`);
console.log(`   - Modelos procesados: ${conversions.models}`);
console.log('\n🎯 Próximo paso: Resetear migraciones y crear nueva migración base con IDs numéricos');
console.log('   Ejecutar: npx prisma migrate reset --force\n');
