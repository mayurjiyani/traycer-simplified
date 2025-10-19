# Traycer Simplified - Planning Layer for Coding Agents

A simplified implementation of Traycer AI's core concept: **a planning layer that sits on top of coding agents** to enable spec-driven development.

## What is Traycer?

Traycer acts as a planning layer that separates **intent → specification → execution → verification** workflow:

1. **Intent → Spec**: Developers describe what they want to build, and Traycer breaks it down into structured, file-scoped plans
2. **Execute Anywhere**: Export the plan and hand it off to any coding agent (Cursor, Claude Code, Windsurf, etc.)
3. **Verify & Iterate**: Verify generated code against the plan, identify gaps, and iterate

This simplified version captures the core planning and verification concepts that make Traycer unique.

## Key Features

### 1. Intelligent Planning Service

- Converts high-level developer intent into structured, phased implementation plans
- Breaks down complex tasks into manageable phases
- Generates file-by-file instructions with specific actions (create, modify, delete)
- Includes detailed implementation hints (classes, functions, variables, dependencies)

### 2. File-Scoped Instructions

- Each phase contains specific file instructions
- Instructions include reasoning and context
- Captures low-level details about classes, variables, and call hierarchies

### 3. Plan Export

- Export plans as Markdown for handoff to coding agents
- Structured format that any AI coding assistant can understand
- Clear separation between phases and file modifications

### 4. Verification Layer

- Verify generated code against the original plan
- Detects gaps, warnings, and provides recommendations
- Generates detailed verification reports
- Calculates compliance scores

### 5. Web Interface

- Clean, intuitive UI for the entire workflow
- Create projects and define development tasks
- Generate plans from natural language intent
- Verify code changes against plans

## Architecture

### Tech Stack

- **Backend**: NestJS (TypeScript)
- **Database**: TypeORM + MySQL
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Validation**: class-validator, class-transformer

### Database Schema

```
Project (1) ---> (*) Task (1) ---> (*) Plan (1) ---> (*) Phase (1) ---> (*) FileInstruction
```

**Entities:**

- `Project`: Represents a codebase or repository
- `Task`: A specific development task with intent and status
- `Plan`: Generated implementation plan for a task
- `Phase`: Logical phase in the implementation (e.g., "Setup Infrastructure", "Implement Core Logic")
- `FileInstruction`: Specific instructions for a file (create, modify, delete)

### API Endpoints

#### Projects

- `POST /projects` - Create a new project
- `GET /projects` - List all projects
- `GET /projects/:id` - Get project details
- `DELETE /projects/:id` - Delete a project

#### Tasks

- `POST /tasks` - Create a new task
- `GET /tasks` - List all tasks
- `GET /tasks/:id` - Get task details with plans
- `DELETE /tasks/:id` - Delete a task

#### Planning

- `POST /planning/tasks/:taskId/generate` - Generate a plan from task intent
- `GET /planning/plans/:planId` - Get plan details with all phases
- `GET /planning/plans/:planId/export` - Export plan as Markdown
- `POST /planning/plans/:planId/verify` - Verify code changes against plan

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MySQL database server
- npm or yarn

### Installation

1. **Navigate to the project directory:**

```bash
cd traycer-simplified
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure database:**

Edit `.env` file with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=traycer_simplified
```

4. **Create the database:**

```sql
CREATE DATABASE traycer_simplified;
```

The tables will be created automatically using TypeORM's `synchronize: true` option.

5. **Start the application:**

```bash
npm run start:dev
```

6. **Access the application:**

- Web Interface: http://localhost:3000/index.html

## Usage Guide

### 1. Create a Project

Navigate to the web interface and create a new project:

```json
{
  "name": "E-commerce Platform",
  "description": "Building a modern e-commerce platform",
  "repositoryPath": "/path/to/repo"
}
```

### 2. Define a Task with Intent

Create a task describing what you want to build:

```json
{
  "title": "Add user authentication",
  "intent": "I want to add user authentication with email/password login, JWT tokens for session management, and protected routes. Users should be able to register, login, and logout.",
  "projectId": "uuid-of-project"
}
```

### 3. Generate a Plan

The planning service will analyze your intent and generate a structured plan:

**Example Output:**

```
Phase 1: Setup Authentication Infrastructure
  - Create user entity with email, password, timestamps
  - Set up JWT module and authentication module

Phase 2: Implement Authentication Logic
  - Create AuthService with register(), login(), validateUser()
  - Implement JWT strategy for token validation

Phase 3: Create API Endpoints
  - Create AuthController with /auth/register and /auth/login endpoints
  - Update AppModule to register authentication
```

Each phase contains file-by-file instructions with:

- File path
- Action (create, modify, delete)
- Detailed instructions
- Classes, functions, variables to implement
- Required dependencies

### 4. Export the Plan

Export the plan as Markdown and hand it off to your coding agent:

```markdown
# Implementation Plan

**Task**: Add user authentication

**Summary**: Implement authentication system with user registration, login, and JWT tokens

---

## Phase 1: Setup Authentication Infrastructure

### File: `src/entities/user.entity.ts`

**Action**: CREATE

**Instructions**:
Create User entity with id, email, password (hashed), username, and timestamps

**Details**:

- Classes: User
- Variables: id, email, password, username, createdAt
- Dependencies: typeorm, bcrypt
- Reasoning: User entity is the foundation for authentication system
```

### 5. Implement with Your Preferred Agent

Use the exported plan with:

- Cursor
- Claude Code
- GitHub Copilot
- Windsurf
- Any AI coding assistant

### 6. Verify Against Plan

After implementation, verify your code changes:

```json
{
  "codeChanges": [
    {
      "filePath": "src/entities/user.entity.ts",
      "action": "create",
      "content": "... your generated code ...",
      "description": "Created User entity"
    },
    {
      "filePath": "src/modules/auth/auth.service.ts",
      "action": "create",
      "content": "... your generated code ...",
      "description": "Implemented authentication service"
    }
  ]
}
```

**Verification Report:**

```
Verification PASSED with score 95.0%
Matched 8/8 expected files
Found 0 gaps and 1 warning

⚠️ Warnings:
- src/auth/auth.service.ts: Missing or renamed variable 'refreshToken' mentioned in plan

💡 Recommendations:
- Consider importing dependency 'bcrypt' as suggested in plan
```

## How It Works

### Planning Service

The `PlanningService` simulates an AI planning layer:

```typescript
async generatePlan(taskId: string): Promise<PlanningResult>
```

In this simplified version, it uses pattern matching on the intent to generate plans. In a production version, this would:

- Integrate with LLM APIs (OpenAI GPT-4, Anthropic Claude)
- Analyze the actual codebase structure
- Use RAG (Retrieval-Augmented Generation) for context
- Apply learned patterns from similar tasks

### Verification Service

The `VerificationService` validates code against plans:

```typescript
async verifyAgainstPlan(planId: string, codeChanges: CodeChange[]): Promise<VerificationResult>
```

It checks:

- **File Coverage**: Are all expected files present?
- **Action Matching**: Do actions match (create vs. modify)?
- **Content Analysis**: Are required classes, functions, variables present?
- **Dependency Validation**: Are suggested dependencies imported?

Generates:

- **Gaps**: Critical missing implementations
- **Warnings**: Potential issues
- **Recommendations**: Suggested improvements
- **Compliance Score**: Overall match percentage

## Example: Adding Authentication

Let's walk through a complete example:

### Step 1: Create Task

```bash
POST /tasks
{
  "title": "Add authentication system",
  "intent": "Add user authentication with email/password, JWT tokens, and protected routes",
  "projectId": "project-uuid"
}
```

### Step 2: Generate Plan

```bash
POST /planning/tasks/{taskId}/generate
```

Returns a structured plan with 3 phases and 6 file instructions.

### Step 3: Export & Implement

```bash
GET /planning/plans/{planId}/export
```

Hand off the Markdown plan to Cursor/Claude Code for implementation.

### Step 4: Verify Implementation

```bash
POST /planning/plans/{planId}/verify
{
  "codeChanges": [
    { "filePath": "src/entities/user.entity.ts", "action": "create", ... },
    { "filePath": "src/modules/auth/auth.module.ts", "action": "create", ... },
    { "filePath": "src/modules/auth/auth.service.ts", "action": "create", ... }
  ]
}
```

Receives verification report with score and detailed feedback.

## Extending This Implementation

To build a production-ready version, consider:

### 1. Real AI Integration

```typescript
async simulateAIPlanning(intent: string) {
  // Replace with:
  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      { role: "system", content: "You are a senior software architect..." },
      { role: "user", content: intent }
    ]
  });
  return parseStructuredPlan(response);
}
```

### 2. Codebase Analysis

- Integrate with AST parsers (babel, typescript compiler API)
- Build dependency graphs
- Analyze existing patterns and conventions

### 3. Enhanced Verification

- Use LLMs to analyze semantic correctness
- Add test coverage verification
- Check for regression risks

### 4. Version Control Integration

- Git integration for tracking changes
- Diff analysis between plan and implementation
- Branch management

### 5. Multi-Agent Orchestration

- Support multiple coding agents in parallel
- Aggregate results from different agents
- Compare implementations

## Design Decisions

### Why Separate Planning from Execution?

**Planning** requires:

- Understanding the full context
- Breaking down complex requirements
- Considering dependencies and architecture

**Execution** requires:

- Writing specific code
- Following patterns
- Implementing details

Separating these concerns allows:

- Better planning without premature implementation
- Flexibility to use different agents for execution
- Verification against the original plan

### Why File-Scoped Instructions?

File-scoped instructions provide:

- Clear boundaries for each change
- Easier to parallelize implementation
- Simpler verification (file by file)
- Better for version control (per-file commits)

### Why Phase-Based Planning?

Phases allow:

- Logical grouping of related changes
- Sequential implementation order
- Easier progress tracking
- Better risk management (implement high-risk phases first)

## Performance Considerations

### Database

- Uses TypeORM for efficient queries
- Indexes on foreign keys for fast joins
- Eager loading for related entities

### API

- RESTful design for simplicity
- CORS enabled for frontend communication
- Validation at request level

### Scalability

For production:

- Add Redis for caching plans
- Implement queue system for plan generation
- Use background workers for verification
- Add rate limiting for API endpoints

## Testing

To run tests:

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Contributing

This is a simplified demonstration project. To extend it:

1. Fork the repository
2. Add real AI integration (OpenAI, Anthropic)
3. Implement codebase analysis
4. Add more sophisticated verification
5. Build CLI tools
6. Create IDE extensions

## License

MIT License - This is a demonstration project for educational purposes.

## Acknowledgments

This project demonstrates the core concepts of [Traycer AI](https://traycer.ai), a production planning layer for coding agents. This simplified version captures the essential workflow: Intent → Plan → Execute → Verify.

---

## Quick Start Commands

```bash
# Install dependencies
npm install

# Setup database (create database first)
# Edit .env with your MySQL credentials

# Start development server
npm run start:dev

# Build for production
npm run build

# Run production
npm run start:prod
```

**Built with TypeScript, NestJS, and a deep understanding of spec-driven development.**
