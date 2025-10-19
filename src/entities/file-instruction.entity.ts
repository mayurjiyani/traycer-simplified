import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Phase } from './phase.entity';

export enum FileAction {
  CREATE = 'create',
  MODIFY = 'modify',
  DELETE = 'delete',
}

@Entity('file_instructions')
export class FileInstruction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500 })
  filePath: string;

  @Column({
    type: 'enum',
    enum: FileAction,
    default: FileAction.MODIFY,
  })
  action: FileAction;

  @Column({ type: 'text' })
  instruction: string;

  @Column({ type: 'json', nullable: true })
  details: {
    classes?: string[];
    functions?: string[];
    variables?: string[];
    dependencies?: string[];
    reasoning?: string;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Phase, (phase) => phase.fileInstructions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'phaseId' })
  phase: Phase;

  @Column({ type: 'varchar', length: 36 })
  phaseId: string;
}
