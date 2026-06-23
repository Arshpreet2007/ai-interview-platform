import {
  IsString,
  IsNotEmpty,
  IsIn,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateSessionDto {
  @IsString()
  @IsNotEmpty()
  @IsIn([
    'React',
    'Node.js',
    'Databases',
    'System Design',
    'HR',
    'JavaScript',
    'TypeScript',
    'Python',
    'DevOps',
    'frontend',
    'HTML/CSS',
    'Java',
    'Go',
    'Rust',
    'C++',
    'C#',
    'Docker',
    'Kubernetes',
    'AWS',
    'Machine Learning',
    'Data Structures',
    'Algorithms',
    'Networking',
    'Security',
    'Testing',
    'Git',
    'Agile',
    'REST APIs',
    'GraphQL',
    'Microservices',
    'Design Patterns',
    'OOP',
    'Functional Programming',
    'Operating Systems',
    'Computer Networks',
    'DBMS',
    'Data Science',
    'Blockchain',
    'NLP',
    'Computer Vision',
    'Software Engineering',
    'Problem Solving',
    'Critical Thinking',
    'Communication',
    'Leadership',
    'Teamwork',
    'Time Management',
    'Project Management',
    'Angular',
    'Vue',
    'MongoDB',
    'PostgreSQL',
    'Redis',
    'Django',
    'Flask',
    'Spring Boot',
    'Ruby',
    'PHP',
    'Swift',
    'Kotlin',
    'Mobile Development',
    'Frontend',
    'Backend',
    'Full Stack',
    'Web Development',
    'Behavioral',
  ])
  category: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['easy', 'medium', 'hard'])
  difficulty: string;

  @IsBoolean()
  @IsOptional()
  useResume?: boolean;
}