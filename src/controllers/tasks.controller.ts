import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { CreateTaskDto } from '../dtos/create-task.dto';

@Controller('tasks')
export class TasksController {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTaskDto: CreateTaskDto): Promise<Task> {
    const task = this.taskRepository.create(createTaskDto);
    return await this.taskRepository.save(task);
  }

  @Get()
  async findAll(): Promise<Task[]> {
    return await this.taskRepository.find({
      relations: ['project', 'plans'],
      order: { createdAt: 'DESC' },
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['project', 'plans', 'plans.phases', 'plans.phases.fileInstructions'],
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Sort phases by order
    if (task.plans) {
      task.plans.forEach((plan) => {
        if (plan.phases) {
          plan.phases.sort((a, b) => a.order - b.order);
        }
      });
    }

    return task;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.taskRepository.delete(id);
  }
}
