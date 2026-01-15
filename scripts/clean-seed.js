const fs = require('fs');
const content = fs.readFileSync('prisma/seed.ts', 'utf8');

// Extract unique technologies
const techs = [];
const seen = new Set();
const lines = content.split('\n');
let inArray = false;
let currentCategory = '';

for (const line of lines) {
  if (line.includes('const technologies = [')) {
    inArray = true;
    continue;
  }
  if (inArray && line.trim() === ']') break;
  
  if (line.includes('// Software')) currentCategory = 'Software';
  if (line.includes('// Data')) currentCategory = 'Data';
  if (line.includes('// Security')) currentCategory = 'Security';
  if (line.includes('// Ops')) currentCategory = 'Ops';
  
  if (inArray && line.includes('name:')) {
    const nameMatch = line.match(/name:\s*['"]([^'"]+)['"]/);
    const catMatch = line.match(/TechnologyCategory\.(\w+)/);
    if (nameMatch && !seen.has(nameMatch[1])) {
      seen.add(nameMatch[1]);
      const category = catMatch ? catMatch[1] : currentCategory;
      techs.push({ name: nameMatch[1], category });
    }
  }
}

// Group by category
const byCategory = { Software: [], Data: [], Security: [], Ops: [] };
techs.forEach(t => {
  if (byCategory[t.category]) {
    byCategory[t.category].push(t);
  }
});

// Generate clean seed file
let output = `import { PrismaClient, TechnologyCategory } from "@prisma/client"

const prisma = new PrismaClient()

const technologies = [
`;

['Software', 'Data', 'Security', 'Ops'].forEach(cat => {
  output += `  // ${cat}\n`;
  byCategory[cat].forEach(t => {
    output += `  { name: "${t.name}", category: TechnologyCategory.${cat} },\n`;
  });
  output += '\n';
});

output += `]

async function main() {
  console.log("Seeding technologies...")

  for (const tech of technologies) {
    await prisma.technology.upsert({
      where: { name: tech.name },
      update: {},
      create: {
        name: tech.name,
        category: tech.category,
      },
    })
  }

  console.log(\`Seeded \${technologies.length} technologies\`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
`;

fs.writeFileSync('prisma/seed.ts', output);
console.log(`Clean seed file generated with ${techs.length} unique technologies`);
console.log('By category:');
Object.entries(byCategory).forEach(([cat, items]) => {
  console.log(`  ${cat}: ${items.length}`);
});
