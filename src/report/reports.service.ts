import { Injectable, NotFoundException } from '@nestjs/common';
import { Report } from './report.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateReportDto } from './dto/create-report.dto';
import { User } from 'src/users/user.entity';
import { GetEstimateDto } from './dto/get-estimate.dto';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}

  createEstimate({ make, model, lng, lat, year, mileage }: GetEstimateDto) {
    return this.repo
      .createQueryBuilder()
      .select('AVG(price)', 'price') // เลือกค่าเฉลี่ยของราคา
      .where('make = :make', { make }) // เฉพาะยี่ห้อที่ตรงกัน
      .andWhere('model = :model', { model }) // รุ่นที่ตรงกัน
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng }) // ใกล้เคียงตำแหน่ง longitude ±5
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat }) // ใกล้เคียงตำแหน่ง latitude ±5
      .andWhere('year - :year BETWEEN -3 AND 3', { year }) // ปีผลิต ±3 ปี
      .andWhere('approved IS TRUE') // เฉพาะรายการที่ได้รับการอนุมัติ
      .orderBy('ABS(mileage - :mileage)', 'DESC') // จัดเรียงโดยระยะทางที่ใกล้เคียงที่สุด
      .setParameters({ mileage }) // ตั้งค่าตัวแปรระยะทาง
      .limit(3) // จำกัดแค่ 3 รายการที่ใกล้ที่สุด
      .getRawOne(); // คืนค่าเป็น raw object (ไม่ใช่ entity)
  }

  create(reportDto: CreateReportDto, user: User) {
    const report = this.repo.create(reportDto);
    report.user = user;
    return this.repo.save(report);
  }

  async changeApproval(id: string, approved: boolean) {
    const report = await this.repo.findOne({ where: { id: parseInt(id) } });
    if (!report) {
      throw new NotFoundException('report not found');
    }
    report.approved = approved;
    return this.repo.save(report);
  }
}
