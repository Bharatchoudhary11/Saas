import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { Employee } from './employee.entity';
import { Department } from './department.entity';
import { HrReportsRepository } from './hr-reports.repository';
import { LeaveRequest } from './leave-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Employee, Department, LeaveRequest])],
  controllers: [EmployeesController],
  providers: [EmployeesService, HrReportsRepository],
  exports: [EmployeesService, HrReportsRepository],
})
export class EmployeesModule {}
