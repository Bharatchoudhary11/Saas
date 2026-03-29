import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { LeaveRequest } from './leave-request.entity';
import { Department } from './department.entity';

@Entity({ name: 'employees' })
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 80 })
  firstName!: string;

  @Column({ length: 80 })
  lastName!: string;

  @Column({ length: 120, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  jobTitle?: string | null;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  salary!: number;

  @ManyToOne(() => Department, (department) => department.employees, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'department_id' })
  department?: Department | null;

  @OneToMany(() => LeaveRequest, (leaveRequest) => leaveRequest.employee, {
    cascade: ['insert', 'update', 'remove'],
    eager: false,
  })
  leaveRequests!: LeaveRequest[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
