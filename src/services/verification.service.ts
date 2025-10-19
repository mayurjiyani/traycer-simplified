import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from '../entities/plan.entity';
import { Phase } from '../entities/phase.entity';
import { FileInstruction, FileAction } from '../entities/file-instruction.entity';

interface VerificationResult {
  isValid: boolean;
  score: number;
  gaps: string[];
  warnings: string[];
  recommendations: string[];
  summary: string;
}

interface CodeChange {
  filePath: string;
  action: 'create' | 'modify' | 'delete';
  content?: string;
  description?: string;
}

@Injectable()
export class VerificationService {
  constructor(
    @InjectRepository(Plan)
    private planRepository: Repository<Plan>,
    @InjectRepository(Phase)
    private phaseRepository: Repository<Phase>,
    @InjectRepository(FileInstruction)
    private fileInstructionRepository: Repository<FileInstruction>,
  ) {}

  /**
   * Verify generated code changes against the plan
   * This simulates Traycer's verification layer
   */
  async verifyAgainstPlan(
    planId: string,
    codeChanges: CodeChange[],
  ): Promise<VerificationResult> {
    const plan = await this.planRepository.findOne({
      where: { id: planId },
      relations: ['phases', 'phases.fileInstructions'],
    });

    if (!plan) {
      throw new Error('Plan not found');
    }

    // Sort phases by order
    plan.phases.sort((a, b) => a.order - b.order);

    // Collect all expected file modifications from the plan
    const expectedFiles = new Map<string, FileInstruction[]>();

    for (const phase of plan.phases) {
      for (const fileInstr of phase.fileInstructions) {
        if (!expectedFiles.has(fileInstr.filePath)) {
          expectedFiles.set(fileInstr.filePath, []);
        }
        expectedFiles.get(fileInstr.filePath)!.push(fileInstr);
      }
    }

    // Perform verification
    const gaps: string[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let matchedFiles = 0;

    // Check if all expected files are present in code changes
    for (const [filePath, instructions] of expectedFiles.entries()) {
      const codeChange = codeChanges.find((c) => c.filePath === filePath);

      if (!codeChange) {
        gaps.push(
          `Missing file: ${filePath} - Expected action: ${instructions[0].action}`,
        );
      } else {
        matchedFiles++;

        // Verify action matches
        const expectedActions = instructions.map((i) => i.action);
        if (!expectedActions.includes(codeChange.action as FileAction)) {
          warnings.push(
            `File ${filePath}: Expected action ${expectedActions.join(' or ')}, but got ${codeChange.action}`,
          );
        }

        // Check if content exists for create/modify actions
        if (
          (codeChange.action === 'create' || codeChange.action === 'modify') &&
          !codeChange.content
        ) {
          warnings.push(`File ${filePath}: No content provided for ${codeChange.action} action`);
        }

        // Verify against instructions
        const verificationResults = this.verifyFileContent(
          filePath,
          codeChange.content || '',
          instructions,
        );

        gaps.push(...verificationResults.gaps);
        warnings.push(...verificationResults.warnings);
        recommendations.push(...verificationResults.recommendations);
      }
    }

    // Check for unexpected files (not in plan)
    for (const codeChange of codeChanges) {
      if (!expectedFiles.has(codeChange.filePath)) {
        warnings.push(
          `Unexpected file modification: ${codeChange.filePath} - Not mentioned in the plan`,
        );
      }
    }

    // Calculate verification score
    const totalExpectedFiles = expectedFiles.size;
    const coverageScore = totalExpectedFiles > 0 ? matchedFiles / totalExpectedFiles : 0;
    const penaltyScore = (gaps.length * 0.2 + warnings.length * 0.1) / Math.max(totalExpectedFiles, 1);
    const score = Math.max(0, Math.min(100, (coverageScore - penaltyScore) * 100));

    const isValid = score >= 70 && gaps.length === 0;

    // Generate summary
    let summary = `Verification ${isValid ? 'PASSED' : 'FAILED'} with score ${score.toFixed(1)}%. `;
    summary += `Matched ${matchedFiles}/${totalExpectedFiles} expected files. `;
    summary += `Found ${gaps.length} gaps and ${warnings.length} warnings.`;

    return {
      isValid,
      score: Math.round(score * 10) / 10,
      gaps,
      warnings,
      recommendations,
      summary,
    };
  }

  /**
   * Verify file content against instructions
   */
  private verifyFileContent(
    filePath: string,
    content: string,
    instructions: FileInstruction[],
  ): {
    gaps: string[];
    warnings: string[];
    recommendations: string[];
  } {
    const gaps: string[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];

    for (const instruction of instructions) {
      if (!instruction.details) {
        continue;
      }

      // Check for required classes
      if (instruction.details.classes) {
        for (const className of instruction.details.classes) {
          const classRegex = new RegExp(`class\\s+${className}\\b`);
          if (!classRegex.test(content)) {
            gaps.push(`${filePath}: Missing class '${className}' as specified in plan`);
          }
        }
      }

      // Check for required functions
      if (instruction.details.functions) {
        for (const functionName of instruction.details.functions) {
          const functionRegex = new RegExp(`(function\\s+${functionName}\\b|${functionName}\\s*[=:])`);
          if (!functionRegex.test(content)) {
            gaps.push(`${filePath}: Missing function '${functionName}' as specified in plan`);
          }
        }
      }

      // Check for required variables
      if (instruction.details.variables) {
        for (const variableName of instruction.details.variables) {
          const variableRegex = new RegExp(`\\b${variableName}\\b`);
          if (!variableRegex.test(content)) {
            warnings.push(
              `${filePath}: Missing or renamed variable '${variableName}' mentioned in plan`,
            );
          }
        }
      }

      // Check for required dependencies
      if (instruction.details.dependencies) {
        for (const dependency of instruction.details.dependencies) {
          const importRegex = new RegExp(`from\\s+['"]${dependency}['"]|require\\(['"]${dependency}['"]\\)`);
          if (!importRegex.test(content)) {
            recommendations.push(
              `${filePath}: Consider importing dependency '${dependency}' as suggested in plan`,
            );
          }
        }
      }
    }

    return { gaps, warnings, recommendations };
  }

  /**
   * Generate a verification report in markdown format
   */
  async generateVerificationReport(
    planId: string,
    verificationResult: VerificationResult,
  ): Promise<string> {
    let report = `# Verification Report\n\n`;
    report += `**Status**: ${verificationResult.isValid ? '✅ PASSED' : '❌ FAILED'}\n\n`;
    report += `**Score**: ${verificationResult.score}%\n\n`;
    report += `**Summary**: ${verificationResult.summary}\n\n`;
    report += `---\n\n`;

    if (verificationResult.gaps.length > 0) {
      report += `## Gaps (Critical)\n\n`;
      report += `These are critical issues that must be addressed:\n\n`;
      for (const gap of verificationResult.gaps) {
        report += `- ❌ ${gap}\n`;
      }
      report += `\n`;
    }

    if (verificationResult.warnings.length > 0) {
      report += `## Warnings\n\n`;
      report += `These issues should be reviewed:\n\n`;
      for (const warning of verificationResult.warnings) {
        report += `- ⚠️ ${warning}\n`;
      }
      report += `\n`;
    }

    if (verificationResult.recommendations.length > 0) {
      report += `## Recommendations\n\n`;
      report += `Consider these suggestions:\n\n`;
      for (const recommendation of verificationResult.recommendations) {
        report += `- 💡 ${recommendation}\n`;
      }
      report += `\n`;
    }

    if (
      verificationResult.gaps.length === 0 &&
      verificationResult.warnings.length === 0 &&
      verificationResult.recommendations.length === 0
    ) {
      report += `## ✅ All checks passed!\n\n`;
      report += `The generated code matches the plan perfectly.\n`;
    }

    return report;
  }
}
