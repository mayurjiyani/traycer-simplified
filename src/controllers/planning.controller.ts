import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PlanningService } from '../services/planning.service';
import { VerificationService } from '../services/verification.service';
import { VerifyCodeDto } from '../dtos/verify-code.dto';

@Controller('planning')
export class PlanningController {
  constructor(
    private readonly planningService: PlanningService,
    private readonly verificationService: VerificationService,
  ) {}

  @Post('tasks/:taskId/generate')
  @HttpCode(HttpStatus.CREATED)
  async generatePlan(@Param('taskId') taskId: string) {
    const result = await this.planningService.generatePlan(taskId);
    return {
      message: 'Plan generated successfully',
      planId: result.plan.id,
      phasesCount: result.phases.length,
    };
  }

  @Get('plans/:planId')
  async getPlanDetails(@Param('planId') planId: string) {
    return await this.planningService.getPlanDetails(planId);
  }

  @Get('plans/:planId/export')
  async exportPlan(@Param('planId') planId: string) {
    const markdown = await this.planningService.exportPlanAsMarkdown(planId);
    return {
      format: 'markdown',
      content: markdown,
    };
  }

  @Post('plans/:planId/verify')
  @HttpCode(HttpStatus.OK)
  async verifyCode(
    @Param('planId') planId: string,
    @Body() verifyCodeDto: VerifyCodeDto,
  ) {
    const verificationResult = await this.verificationService.verifyAgainstPlan(
      planId,
      verifyCodeDto.codeChanges,
    );

    const report = await this.verificationService.generateVerificationReport(
      planId,
      verificationResult,
    );

    return {
      ...verificationResult,
      report,
    };
  }
}
