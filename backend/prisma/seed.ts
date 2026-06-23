import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'React', icon: 'Atom', order: 1 },
  { name: 'Node.js', icon: 'Server', order: 2 },
  { name: 'Databases', icon: 'Database', order: 3 },
  { name: 'System Design', icon: 'Network', order: 4 },
  { name: 'HR', icon: 'Users', order: 5 },
  { name: 'JavaScript', icon: 'FileCode2', order: 6 },
  { name: 'TypeScript', icon: 'FileType2', order: 7 },
  { name: 'Python', icon: 'CircuitBoard', order: 8 },
  { name: 'DevOps', icon: 'Infinity', order: 9 },
  { name: 'Java', icon: 'Coffee', order: 10 },
  { name: 'Go', icon: 'FileCode', order: 11 },
  { name: 'Rust', icon: 'FileCode', order: 12 },
  { name: 'C++', icon: 'FileCode', order: 13 },
  { name: 'C#', icon: 'FileCode', order: 14 },
  { name: 'Docker', icon: 'Container', order: 15 },
  { name: 'Kubernetes', icon: 'Container', order: 16 },
  { name: 'AWS', icon: 'Cloud', order: 17 },
  { name: 'Machine Learning', icon: 'Brain', order: 18 },
  { name: 'Data Structures', icon: 'Layers', order: 19 },
  { name: 'Algorithms', icon: 'GitFork', order: 20 },
  { name: 'Networking', icon: 'Network', order: 21 },
  { name: 'Security', icon: 'Shield', order: 22 },
  { name: 'Testing', icon: 'TestTube', order: 23 },
  { name: 'Git', icon: 'GitBranch', order: 24 },
  { name: 'Agile', icon: 'Kanban', order: 25 },
  { name: 'REST APIs', icon: 'Api', order: 26 },
  { name: 'GraphQL', icon: 'GitGraph', order: 27 },
  { name: 'Microservices', icon: 'Boxes', order: 28 },
  { name: 'Design Patterns', icon: 'Puzzle', order: 29 },
  { name: 'OOP', icon: 'Boxes', order: 30 },
  { name: 'Functional Programming', icon: 'FunctionSquare', order: 31 },
  { name: 'Operating Systems', icon: 'Monitor', order: 32 },
  { name: 'Computer Networks', icon: 'Network', order: 33 },
  { name: 'DBMS', icon: 'Database', order: 34 },
  { name: 'Data Science', icon: 'BarChart3', order: 35 },
  { name: 'Blockchain', icon: 'Link', order: 36 },
  { name: 'NLP', icon: 'MessageSquare', order: 37 },
  { name: 'Computer Vision', icon: 'Eye', order: 38 },
  { name: 'Software Engineering', icon: 'Code2', order: 39 },
  { name: 'Problem Solving', icon: 'Lightbulb', order: 40 },
  { name: 'Critical Thinking', icon: 'BrainCircuit', order: 41 },
  { name: 'Communication', icon: 'MessageCircle', order: 42 },
  { name: 'Leadership', icon: 'Crown', order: 43 },
  { name: 'Teamwork', icon: 'Users', order: 44 },
  { name: 'Time Management', icon: 'Clock', order: 45 },
  { name: 'Project Management', icon: 'Kanban', order: 46 },
  { name: 'Angular', icon: 'Angular', order: 47 },
  { name: 'Vue', icon: 'Vue', order: 48 },
  { name: 'MongoDB', icon: 'Database', order: 49 },
  { name: 'PostgreSQL', icon: 'Database', order: 50 },
  { name: 'Redis', icon: 'Database', order: 51 },
  { name: 'Django', icon: 'Leaf', order: 52 },
  { name: 'Flask', icon: 'Leaf', order: 53 },
  { name: 'Spring Boot', icon: 'Leaf', order: 54 },
  { name: 'Ruby', icon: 'Gem', order: 55 },
  { name: 'PHP', icon: 'FileCode', order: 56 },
  { name: 'Swift', icon: 'FileCode', order: 57 },
  { name: 'Kotlin', icon: 'FileCode', order: 58 },
  { name: 'Mobile Development', icon: 'Smartphone', order: 59 },
  { name: 'Frontend', icon: 'Palette', order: 60 },
  { name: 'Backend', icon: 'Server', order: 61 },
  { name: 'Full Stack', icon: 'Globe', order: 62 },
  { name: 'Web Development', icon: 'Globe', order: 63 },
  { name: 'HTML/CSS', icon: 'FileCode', order: 64 },
  { name: 'Behavioral', icon: 'Users', order: 65 },
];

async function main() {
  const adminEmail = 'admin@interviewai.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const hash = await bcrypt.hash('admin123', 12);
    await prisma.user.create({
      data: {
        name: 'Admin',
        email: adminEmail,
        password: hash,
        role: 'admin',
      },
    });
    console.log('✅ Admin user created: admin@interviewai.com / admin123');
  } else {
    console.log('ℹ️  Admin user already exists');
  }

  // Seed default categories
  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findUnique({
      where: { name: cat.name },
    });
    if (!existing) {
      await prisma.category.create({ data: cat });
      console.log(`✅ Category created: ${cat.name}`);
    } else {
      console.log(`ℹ️  Category already exists: ${cat.name}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
