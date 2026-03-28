import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { LeaveRequest } from './leave-request.entity';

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

  @Column({ length: 120, nullable: true })
  jobTitle?: string | null;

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
