import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Video from './models/Video.js';
import Note from './models/Note.js';
import WatchHistory from './models/WatchHistory.js';
import Quiz from './models/Quiz.js';
import QuizResult from './models/QuizResult.js';

dotenv.config();

const sampleVideos = [
  {
    title: 'Modern Full-Stack Architecture: React, Node.js & RESTful APIs',
    description: 'An in-depth university lecture covering modern web engineering patterns. Explore single-page client architecture, RESTful API design, state synchronization, token authentication with JWT, and MongoDB schema design.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    duration: 596,
    durationFormatted: '09:56',
    category: 'Web Development',
    level: 'Intermediate',
    tags: ['React', 'Node.js', 'REST API', 'JavaScript', 'FullStack'],
    instructor: {
      name: 'Dr. Sarah Mitchell',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
      title: 'Associate Professor of Web Technologies'
    },
    views: 1420,
    likes: 312,
    isFeatured: true
  },
  {
    title: 'Data Structures & Algorithmic Complexity: Graphs and Shortest Paths',
    description: 'Master advanced graph theory concepts including adjacency lists, Breadth-First Search (BFS), Depth-First Search (DFS), and Dijkstra’s algorithm with real-world asymptotic time complexity analysis.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516116211227-bbc0429f4b7a?auto=format&fit=crop&w=800&q=80',
    duration: 653,
    durationFormatted: '10:53',
    category: 'Computer Science',
    level: 'Advanced',
    tags: ['Algorithms', 'Data Structures', 'Graphs', 'Dijkstra', 'Complexity'],
    instructor: {
      name: 'Prof. Alan Vance',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      title: 'Chair of Theoretical Computer Science'
    },
    views: 980,
    likes: 215,
    isFeatured: true
  },
  {
    title: 'Foundations of Artificial Intelligence & Neural Networks',
    description: 'Explore machine learning paradigms from supervised and unsupervised learning to multi-layer perceptrons, backpropagation gradients, loss optimization, and deep learning representations.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    duration: 15,
    durationFormatted: '00:15',
    category: 'Data Science & AI',
    level: 'Beginner',
    tags: ['Artificial Intelligence', 'Neural Networks', 'Machine Learning', 'Python'],
    instructor: {
      name: 'Dr. Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80',
      title: 'Principal AI Researcher & Faculty'
    },
    views: 2310,
    likes: 540,
    isFeatured: true
  },
  {
    title: 'Cloud Native Microservices, Docker Containers & Kubernetes',
    description: 'Learn how modern enterprise applications scale. Covers containerization with Dockerfiles, orchestration with Kubernetes pods and services, API gateways, and distributed resilience patterns.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
    duration: 15,
    durationFormatted: '00:15',
    category: 'Cloud Computing',
    level: 'Intermediate',
    tags: ['Docker', 'Kubernetes', 'Cloud', 'DevOps', 'Microservices'],
    instructor: {
      name: 'Marcus Brody',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      title: 'Lead Cloud Infrastructure Architect'
    },
    views: 870,
    likes: 180,
    isFeatured: false
  },
  {
    title: 'Cybersecurity Fundamentals: Web App Vulnerabilities & OWASP Top 10',
    description: 'A comprehensive security workshop analyzing SQL Injection, Cross-Site Scripting (XSS), CSRF, authentication bypasses, and secure coding guidelines to defend modern web applications.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    duration: 60,
    durationFormatted: '01:00',
    category: 'Cybersecurity',
    level: 'Intermediate',
    tags: ['Security', 'OWASP', 'Penetration Testing', 'Defensive Coding'],
    instructor: {
      name: 'David Sterling, CISSP',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
      title: 'Information Security Specialist'
    },
    views: 1150,
    likes: 290,
    isFeatured: false
  },
  {
    title: 'Modern UI/UX Design Systems: Figma to Production Components',
    description: 'Bridge the gap between design and engineering. Understand typographic scales, color tokens, responsive layout grids, component states, and accessibility standards (WCAG 2.1).',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80',
    duration: 15,
    durationFormatted: '00:15',
    category: 'UI/UX Design',
    level: 'Beginner',
    tags: ['UI/UX', 'Figma', 'Design Systems', 'CSS', 'Tailwind'],
    instructor: {
      name: 'Chloe Lin',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      title: 'Head of Product Design'
    },
    views: 1670,
    likes: 420,
    isFeatured: false
  },
  {
    title: 'Cross-Platform Mobile App Engineering with React Native & Expo',
    description: 'Develop performant iOS and Android apps from a unified codebase. Discover native components, navigation stacks, asynchronous storage, push notifications, and device sensors.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    duration: 47,
    durationFormatted: '00:47',
    category: 'Mobile Development',
    level: 'Intermediate',
    tags: ['React Native', 'Mobile', 'iOS', 'Android', 'JavaScript'],
    instructor: {
      name: 'Ryan Chen',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
      title: 'Senior Mobile Engineer'
    },
    views: 740,
    likes: 165,
    isFeatured: false
  },
  {
    title: 'Software Engineering Best Practices: CI/CD, Git & Clean Code',
    description: 'Essential professional practices for every computer science graduate. Learn automated testing pipelines, GitHub Actions, semantic commit conventions, refactoring, and code review standards.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    duration: 734,
    durationFormatted: '12:14',
    category: 'Software Engineering',
    level: 'Beginner',
    tags: ['Git', 'CI/CD', 'Clean Code', 'Testing', 'DevOps'],
    instructor: {
      name: 'Dr. Sarah Mitchell',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
      title: 'Associate Professor of Web Technologies'
    },
    views: 1890,
    likes: 478,
    isFeatured: true
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartstream';
    console.log(`Connecting to MongoDB at: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding.');

    // Clear existing collections
    await User.deleteMany({});
    await Video.deleteMany({});
    await Note.deleteMany({});
    await WatchHistory.deleteMany({});
    await Quiz.deleteMany({});
    await QuizResult.deleteMany({});

    console.log('Cleaned existing collections.');

    // 1. Create demo users
    const studentUser = await User.create({
      name: 'Ayesha Bibi',
      email: 'student@smartstream.edu',
      password: 'password123',
      role: 'student',
      university: 'Nova University',
      department: 'Computer Science & Software Engineering',
      semester: '6th Semester',
      bio: 'Honors student focusing on Full-Stack Systems, Distributed Cloud, and Interactive Web Applications.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
      learningGoals: ['Full-Stack Web Development', 'Data Structures & Algorithms', 'AI & Machine Learning']
    });

    const instructorUser = await User.create({
      name: 'Dr. Sarah Mitchell',
      email: 'instructor@smartstream.edu',
      password: 'password123',
      role: 'instructor',
      university: 'Nova University',
      department: 'Computer Science Department',
      semester: 'Faculty Member',
      bio: 'Associate Professor passionate about modern web technologies, full-stack frameworks, and distributed web systems.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      learningGoals: ['Advanced Microservices', 'Next-Gen Web Standards']
    });

    console.log(`Created demo student (${studentUser.email}) and instructor (${instructorUser.email}).`);

    // 2. Insert sample videos
    const videosToInsert = sampleVideos.map((v) => ({
      ...v,
      uploadedBy: instructorUser._id
    }));
    const createdVideos = await Video.insertMany(videosToInsert);
    console.log(`Inserted ${createdVideos.length} educational videos.`);

    const webDevVideo = createdVideos[0];
    const csVideo = createdVideos[1];
    const aiVideo = createdVideos[2];

    // 3. Create Sample Timestamp Notes for the student
    await Note.create([
      {
        user: studentUser._id,
        video: webDevVideo._id,
        timestamp: 15,
        timestampFormatted: '00:15',
        title: 'Core Concept: Client vs Server Rendering',
        content: 'Single page client handles the view state in the browser DOM, while Node.js Express acts as an asynchronous REST endpoint providing JSON data.',
        tags: ['Architecture', 'SPA'],
        isPinned: true
      },
      {
        user: studentUser._id,
        video: webDevVideo._id,
        timestamp: 45,
        timestampFormatted: '00:45',
        title: 'JWT Authentication Flow',
        content: 'Client stores bearer token received from POST /api/auth/login and attaches it in the Authorization header for every protected request.',
        tags: ['Security', 'JWT'],
        isPinned: false
      },
      {
        user: studentUser._id,
        video: csVideo._id,
        timestamp: 25,
        timestampFormatted: '00:25',
        title: 'Graph Representation: Adjacency List',
        content: 'Adjacency list uses O(V + E) space complexity, significantly more memory-efficient than adjacency matrix for sparse graphs.',
        tags: ['Complexity', 'Graphs'],
        isPinned: true
      }
    ]);
    console.log('Created sample smart timestamp notes.');

    // 4. Create Watch History / Learning Progress
    await WatchHistory.create([
      {
        user: studentUser._id,
        video: webDevVideo._id,
        lastPosition: 120,
        lastPositionFormatted: '02:00',
        duration: webDevVideo.duration,
        watchPercentage: 35,
        isCompleted: false,
        lastWatchedAt: new Date(Date.now() - 3600000)
      },
      {
        user: studentUser._id,
        video: csVideo._id,
        lastPosition: 600,
        lastPositionFormatted: '10:00',
        duration: csVideo.duration,
        watchPercentage: 92,
        isCompleted: true,
        completedAt: new Date(Date.now() - 86400000),
        lastWatchedAt: new Date(Date.now() - 86400000)
      },
      {
        user: studentUser._id,
        video: aiVideo._id,
        lastPosition: 14,
        lastPositionFormatted: '00:14',
        duration: aiVideo.duration,
        watchPercentage: 95,
        isCompleted: true,
        completedAt: new Date(Date.now() - 172800000),
        lastWatchedAt: new Date(Date.now() - 172800000)
      }
    ]);
    console.log('Created sample watch history and progress records.');

    // 5. Create Interactive Quizzes
    const quizzes = [
      {
        video: webDevVideo._id,
        title: 'Full-Stack Architecture Mastery Quiz',
        description: 'Test your understanding of modern client-server communication, JWT stateless auth, and REST conventions.',
        passingScore: 70,
        questions: [
          {
            questionText: 'Which HTTP method should be used according to REST conventions when updating an existing resource partially?',
            options: ['GET', 'POST', 'PATCH', 'DELETE'],
            correctOptionIndex: 2,
            explanation: 'PATCH is the standard HTTP method used for applying partial modifications to a resource, whereas PUT typically replaces the entire resource.'
          },
          {
            questionText: 'Where is a JWT Bearer token conventionally transmitted in HTTP requests for protected routes?',
            options: ['Query parameter `?token=`', '`Authorization: Bearer <token>` header', 'HTTP Request Body', 'URL Hash Fragment'],
            correctOptionIndex: 1,
            explanation: 'The standard and most secure convention is the `Authorization` header with the `Bearer ` scheme prefix.'
          },
          {
            questionText: 'What is the primary architectural purpose of using Mongoose in a Node.js MongoDB application?',
            options: ['It compiles JavaScript to C++', 'It provides schema-based modeling, validation, and middleware for MongoDB', 'It replaces the browser DOM', 'It serves static assets'],
            correctOptionIndex: 1,
            explanation: 'Mongoose provides an elegant Object Data Modeling (ODM) layer featuring schema validation, type casting, query building, and business logic hooks.'
          },
          {
            questionText: 'Why is client-side state synchronization with a backend REST API important in React applications?',
            options: ['To ensure the UI accurately reflects backend database updates without unnecessary full-page refreshes', 'To make CSS render faster', 'To disable browser cookies', 'To reduce image resolution'],
            correctOptionIndex: 0,
            explanation: 'State synchronization ensures the user interface reactively updates based on server responses without interrupting the single-page application lifecycle.'
          }
        ]
      },
      {
        video: csVideo._id,
        title: 'Graph Theory & Algorithmic Complexity Quiz',
        description: 'Verify your knowledge of graph data representations, traversal algorithms, and asymptotic complexity.',
        passingScore: 75,
        questions: [
          {
            questionText: 'What is the worst-case space complexity of storing a graph with V vertices and E edges using an Adjacency Matrix?',
            options: ['O(V + E)', 'O(V^2)', 'O(E log V)', 'O(1)'],
            correctOptionIndex: 1,
            explanation: 'An adjacency matrix is a 2D array of size V × V, thus consuming O(V^2) space regardless of the number of edges.'
          },
          {
            questionText: 'Which data structure is primarily utilized to implement Breadth-First Search (BFS)?',
            options: ['Stack (LIFO)', 'Queue (FIFO)', 'Binary Search Tree', 'Hash Map'],
            correctOptionIndex: 1,
            explanation: 'BFS explores neighbor vertices level by level, requiring a First-In-First-Out (FIFO) Queue.'
          },
          {
            questionText: 'Dijkstra’s algorithm finds the shortest path in a weighted graph under which condition?',
            options: ['All edge weights must be non-negative', 'The graph must have cycles', 'The graph must be bipartite', 'Edge weights must be negative numbers'],
            correctOptionIndex: 0,
            explanation: 'Standard Dijkstra’s algorithm assumes non-negative edge weights because negative edges can cause greedy assumptions to fail.'
          }
        ]
      },
      {
        video: aiVideo._id,
        title: 'Neural Networks & Deep Learning Essentials',
        description: 'Check your grasp of activation functions, gradient descent, and training pipelines.',
        passingScore: 70,
        questions: [
          {
            questionText: 'What algorithm is fundamentally used to compute gradients of the loss function with respect to weights in a neural network?',
            options: ['Breadth-First Search', 'Backpropagation', 'Merge Sort', 'K-Means Clustering'],
            correctOptionIndex: 1,
            explanation: 'Backpropagation uses the calculus chain rule to efficiently calculate partial derivatives of the loss with respect to all layer weights.'
          },
          {
            questionText: 'Why are non-linear activation functions (like ReLU) necessary in multi-layer neural networks?',
            options: ['Without non-linearity, any number of hidden layers collapses into a single linear transformation', 'To increase memory usage', 'To invert the dataset', 'To convert float numbers to integers'],
            correctOptionIndex: 0,
            explanation: 'Linear combinations of linear layers are mathematically equivalent to a single linear layer; non-linear activations enable networks to approximate complex non-linear functions.'
          }
        ]
      }
    ];

    const createdQuizzes = await Quiz.insertMany(quizzes);
    console.log(`Inserted ${createdQuizzes.length} interactive quizzes.`);

    // 6. Create sample QuizResult for the student
    await QuizResult.create({
      user: studentUser._id,
      quiz: createdQuizzes[0]._id,
      video: webDevVideo._id,
      score: 100,
      totalQuestions: 4,
      correctAnswers: 4,
      userAnswers: [
        { questionIndex: 0, selectedOption: 2, isCorrect: true },
        { questionIndex: 1, selectedOption: 1, isCorrect: true },
        { questionIndex: 2, selectedOption: 1, isCorrect: true },
        { questionIndex: 3, selectedOption: 0, isCorrect: true }
      ],
      passed: true,
      attemptedAt: new Date(Date.now() - 3600000)
    });
    console.log('Created sample quiz result for student.');

    console.log('\n=========================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=========================================');
    console.log('Demo Credentials:');
    console.log('  Student:    student@smartstream.edu / password123');
    console.log('  Instructor: instructor@smartstream.edu / password123');
    console.log('=========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
