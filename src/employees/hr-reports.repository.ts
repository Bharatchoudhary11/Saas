import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LeaveStatus } from './leave-request.entity';

@Injectable()
export class HrReportsRepository {
  constructor(private readonly dataSource: DataSource) {}

  async getDepartmentEmployeeCounts(): Promise<any[]> {
    return this.dataSource
      .createQueryBuilder()
      .select('d.name', 'department_name')
      .addSelect('COALESCE(COUNT(e.id), 0)', 'active_count')
      .from('departments', 'd')
      .leftJoin(
        'employees',
        'e',
        'e.department_id = d.id AND e."isActive" = :isActive',
        { isActive: true },
      )
      .groupBy('d.id')
      .addGroupBy('d.name')
      .orderBy('d.name', 'ASC')
      .getRawMany();
  }

  async getEmployeesOnLeave(startDate: Date, endDate: Date): Promise<any[]> {
    return this.dataSource
      .createQueryBuilder()
      .select('e.id', 'employee_id')
      .addSelect('e."firstName"', 'first_name')
      .addSelect('e."lastName"', 'last_name')
      .addSelect('lr."leaveType"', 'leave_type')
      .addSelect('lr."startDate"', 'start_date')
      .addSelect('lr."endDate"', 'end_date')
      .from('employees', 'e')
      .innerJoin(
        'leave_requests',
        'lr',
        'lr.employee_id = e.id AND lr."status" = :status AND lr."startDate" <= :endDate AND lr."endDate" >= :startDate',
        {
          status: LeaveStatus.PENDING,
          startDate,
          endDate,
        },
      )
      .orderBy('lr."startDate"', 'ASC')
      .addOrderBy('e."lastName"', 'ASC')
      .getRawMany();
  }

  async getTopEarnersByDepartment(): Promise<any[]> {
    const sql = `
      SELECT
        d.name AS dept,
        ranked."firstName" || ' ' || ranked."lastName" AS name,
        ranked.salary,
        ranked.rank
      FROM (
        SELECT
          e.*,
          ROW_NUMBER() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC NULLS LAST) AS rank
        FROM employees e
        WHERE e.department_id IS NOT NULL
      ) AS ranked
      INNER JOIN departments d ON d.id = ranked.department_id
      WHERE ranked.rank <= 3
      ORDER BY d.name, ranked.rank;
    `;

    return this.dataSource.query(sql);
  }
}
