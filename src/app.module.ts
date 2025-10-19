import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Project } from './entities/project.entity';
import { Task } from './entities/task.entity';
import { Plan } from './entities/plan.entity';
import { Phase } from './entities/phase.entity';
import { FileInstruction } from './entities/file-instruction.entity';
import { ProjectsController } from './controllers/projects.controller';
import { TasksController } from './controllers/tasks.controller';
import { PlanningController } from './controllers/planning.controller';
import { PlanningService } from './services/planning.service';
import { VerificationService } from './services/verification.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 3306),
        username: configService.get('DB_USERNAME', 'root'),
        password: configService.get('DB_PASSWORD', 'root'),
        database: configService.get('DB_DATABASE', 'traycer_simplified'),
        entities: [Project, Task, Plan, Phase, FileInstruction],
        synchronize: true, // Set to false in production
        logging: false,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([Project, Task, Plan, Phase, FileInstruction]),
  ],
  controllers: [
    AppController,
    ProjectsController,
    TasksController,
    PlanningController,
  ],
  providers: [AppService, PlanningService, VerificationService],
})
export class AppModule {}
