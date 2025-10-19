import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../entities/task.entity';
import { Plan } from '../entities/plan.entity';
import { Phase } from '../entities/phase.entity';
import { FileInstruction, FileAction } from '../entities/file-instruction.entity';

interface PlanningResult {
  plan: Plan;
  phases: Phase[];
}

@Injectable()
export class PlanningService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(Plan)
    private planRepository: Repository<Plan>,
    @InjectRepository(Phase)
    private phaseRepository: Repository<Phase>,
    @InjectRepository(FileInstruction)
    private fileInstructionRepository: Repository<FileInstruction>,
  ) {}

  /**
   * Generate a structured plan from developer intent
   * This simulates the AI planning layer that Traycer provides
   */
  async generatePlan(taskId: string): Promise<PlanningResult> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: ['project'],
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Update task status
    task.status = TaskStatus.PLANNING;
    await this.taskRepository.save(task);

    // Simulate AI-powered planning
    // In a real implementation, this would call an LLM API (OpenAI, Anthropic, etc.)
    const planningResult = await this.simulateAIPlanning(task.intent);

    // Create the plan
    const plan = this.planRepository.create({
      taskId: task.id,
      summary: planningResult.summary,
      metadata: {
        generatedAt: new Date().toISOString(),
        intent: task.intent,
      },
    });

    await this.planRepository.save(plan);

    // Create phases with file instructions
    const phases: Phase[] = [];

    for (let i = 0; i < planningResult.phases.length; i++) {
      const phaseData = planningResult.phases[i];

      const phase = this.phaseRepository.create({
        planId: plan.id,
        name: phaseData.name,
        description: phaseData.description,
        order: i + 1,
      });

      await this.phaseRepository.save(phase);

      // Create file instructions for this phase
      for (const fileInstr of phaseData.fileInstructions) {
        const instruction = this.fileInstructionRepository.create({
          phaseId: phase.id,
          filePath: fileInstr.filePath,
          action: fileInstr.action,
          instruction: fileInstr.instruction,
          details: fileInstr.details,
        });

        await this.fileInstructionRepository.save(instruction);
      }

      phases.push(phase);
    }

    // Update task status
    task.status = TaskStatus.PLANNED;
    await this.taskRepository.save(task);

    return { plan, phases };
  }

  /**
   * Simulate AI planning based on intent
   * In a real implementation, this would use an LLM to analyze the codebase
   * and generate a structured plan
   */
  private async simulateAIPlanning(intent: string): Promise<{
    summary: string;
    phases: Array<{
      name: string;
      description: string;
      fileInstructions: Array<{
        filePath: string;
        action: FileAction;
        instruction: string;
        details: any;
      }>;
    }>;
  }> {
    // This is a simplified simulation
    // Real implementation would:
    // 1. Analyze the codebase structure
    // 2. Understand dependencies
    // 3. Break down the intent into phases
    // 4. Generate file-by-file instructions

    const intentLower = intent.toLowerCase();

    // Example: Handle "add authentication" intent
    if (intentLower.includes('authentication') || intentLower.includes('auth')) {
      return {
        summary:
          'Implement authentication system with user registration, login, and JWT tokens',
        phases: [
          {
            name: 'Phase 1: Setup Authentication Infrastructure',
            description:
              'Create user entity, authentication module, and JWT configuration',
            fileInstructions: [
              {
                filePath: 'src/entities/user.entity.ts',
                action: FileAction.CREATE,
                instruction:
                  'Create User entity with id, email, password (hashed), username, and timestamps',
                details: {
                  classes: ['User'],
                  variables: ['id', 'email', 'password', 'username', 'createdAt'],
                  dependencies: ['typeorm', 'bcrypt'],
                  reasoning:
                    'User entity is the foundation for authentication system',
                },
              },
              {
                filePath: 'src/modules/auth/auth.module.ts',
                action: FileAction.CREATE,
                instruction:
                  'Create AuthModule with JwtModule configuration and AuthService/AuthController',
                details: {
                  classes: ['AuthModule'],
                  dependencies: ['@nestjs/jwt', '@nestjs/passport'],
                  reasoning: 'Centralize all authentication logic in a dedicated module',
                },
              },
            ],
          },
          {
            name: 'Phase 2: Implement Authentication Logic',
            description: 'Create services for registration, login, and token validation',
            fileInstructions: [
              {
                filePath: 'src/modules/auth/auth.service.ts',
                action: FileAction.CREATE,
                instruction:
                  'Implement AuthService with register(), login(), validateUser(), and generateToken() methods',
                details: {
                  classes: ['AuthService'],
                  functions: ['register', 'login', 'validateUser', 'generateToken'],
                  dependencies: ['bcrypt', '@nestjs/jwt', 'typeorm'],
                  reasoning:
                    'Service layer handles business logic for authentication',
                },
              },
              {
                filePath: 'src/modules/auth/strategies/jwt.strategy.ts',
                action: FileAction.CREATE,
                instruction:
                  'Create JWT strategy for passport to validate tokens on protected routes',
                details: {
                  classes: ['JwtStrategy'],
                  functions: ['validate'],
                  dependencies: ['passport-jwt', '@nestjs/passport'],
                  reasoning: 'JWT strategy enables token-based authentication',
                },
              },
            ],
          },
          {
            name: 'Phase 3: Create API Endpoints',
            description: 'Expose authentication endpoints for client applications',
            fileInstructions: [
              {
                filePath: 'src/modules/auth/auth.controller.ts',
                action: FileAction.CREATE,
                instruction:
                  'Create AuthController with POST /auth/register and POST /auth/login endpoints',
                details: {
                  classes: ['AuthController'],
                  functions: ['register', 'login'],
                  dependencies: ['class-validator', 'class-transformer'],
                  reasoning: 'Controller exposes authentication API to clients',
                },
              },
              {
                filePath: 'src/app.module.ts',
                action: FileAction.MODIFY,
                instruction: 'Import and register AuthModule in AppModule',
                details: {
                  reasoning: 'Register authentication module in main application module',
                },
              },
            ],
          },
        ],
      };
    }

    // Default generic plan
    return {
      summary: `Implement feature: ${intent}`,
      phases: [
        {
          name: 'Phase 1: Analysis and Setup',
          description: 'Analyze requirements and set up necessary infrastructure',
          fileInstructions: [
            {
              filePath: 'src/feature/feature.module.ts',
              action: FileAction.CREATE,
              instruction: 'Create new feature module',
              details: {
                reasoning: 'Set up module structure for the new feature',
              },
            },
          ],
        },
        {
          name: 'Phase 2: Implementation',
          description: 'Implement core functionality',
          fileInstructions: [
            {
              filePath: 'src/feature/feature.service.ts',
              action: FileAction.CREATE,
              instruction: 'Implement service with business logic',
              details: {
                reasoning: 'Core business logic for the feature',
              },
            },
            {
              filePath: 'src/feature/feature.controller.ts',
              action: FileAction.CREATE,
              instruction: 'Create API endpoints',
              details: {
                reasoning: 'Expose feature functionality via REST API',
              },
            },
          ],
        },
      ],
    };
  }

  /**
   * Get plan details with all phases and file instructions
   */
  async getPlanDetails(planId: string): Promise<Plan> {
    const plan = await this.planRepository.findOne({
      where: { id: planId },
      relations: ['task', 'phases', 'phases.fileInstructions'],
    });

    if (!plan) {
      throw new Error('Plan not found');
    }

    // Sort phases by order
    plan.phases.sort((a, b) => a.order - b.order);

    return plan;
  }

  /**
   * Export plan as markdown for handoff to coding agents
   */
  async exportPlanAsMarkdown(planId: string): Promise<string> {
    const plan = await this.getPlanDetails(planId);

    let markdown = `# Implementation Plan\n\n`;
    markdown += `**Task**: ${plan.task.title}\n\n`;
    markdown += `**Summary**: ${plan.summary}\n\n`;
    markdown += `---\n\n`;

    for (const phase of plan.phases) {
      markdown += `## ${phase.name}\n\n`;
      markdown += `${phase.description}\n\n`;

      for (const fileInstr of phase.fileInstructions) {
        markdown += `### File: \`${fileInstr.filePath}\`\n\n`;
        markdown += `**Action**: ${fileInstr.action.toUpperCase()}\n\n`;
        markdown += `**Instructions**:\n${fileInstr.instruction}\n\n`;

        if (fileInstr.details) {
          markdown += `**Details**:\n`;
          if (fileInstr.details.classes) {
            markdown += `- Classes: ${fileInstr.details.classes.join(', ')}\n`;
          }
          if (fileInstr.details.functions) {
            markdown += `- Functions: ${fileInstr.details.functions.join(', ')}\n`;
          }
          if (fileInstr.details.variables) {
            markdown += `- Variables: ${fileInstr.details.variables.join(', ')}\n`;
          }
          if (fileInstr.details.dependencies) {
            markdown += `- Dependencies: ${fileInstr.details.dependencies.join(', ')}\n`;
          }
          if (fileInstr.details.reasoning) {
            markdown += `- Reasoning: ${fileInstr.details.reasoning}\n`;
          }
          markdown += `\n`;
        }
      }

      markdown += `---\n\n`;
    }

    return markdown;
  }
}
