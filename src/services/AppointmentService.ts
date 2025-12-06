import { NotificationService } from './NotificationService';

// 上帝类 - 承担过多职责
export class AppointmentService {
    private appointments: any[] = [];
    private doctorsSchedule: Map<number, Set<string>> = new Map();
    private notificationService: NotificationService;
    
    constructor() {
        this.notificationService = new NotificationService();
    }
    
    // 预约管理职责
    async createAppointment(data: any): Promise<any> {
        const appointment = {
            id: this.appointments.length + 1,
            ...data,
            status: 'scheduled',
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        this.appointments.push(appointment);
        
        // 更新医生日程
        this.updateDoctorSchedule(data.doctorId, data.appointmentDate);
        
        return appointment;
    }
    
    async cancelAppointment(appointmentId: number): Promise<boolean> {
        const appointment = this.appointments.find(a => a.id === appointmentId);
        if (!appointment) return false;
        
        appointment.status = 'cancelled';
        appointment.updatedAt = new Date();
        
        // 释放医生时间
        this.releaseDoctorTime(appointment.doctorId, appointment.appointmentDate);
        
        // 发送取消通知
        await this.notificationService.sendAppointmentCancellation(
            appointment.patientId,
            appointmentId
        );
        
        return true;
    }
    
    // 医生管理职责（应该拆分）
    async checkDoctorAvailability(doctorId: number, date: Date): Promise<boolean> {
        const dateKey = date.toISOString().split('T')[0];
        const schedule = this.doctorsSchedule.get(doctorId);
        
        if (!schedule) return true;
        
        return !schedule.has(dateKey);
    }
    
    updateDoctorSchedule(doctorId: number, date: Date): void {
        const dateKey = date.toISOString().split('T')[0];
        
        if (!this.doctorsSchedule.has(doctorId)) {
            this.doctorsSchedule.set(doctorId, new Set());
        }
        
        this.doctorsSchedule.get(doctorId)!.add(dateKey);
    }
    
    releaseDoctorTime(doctorId: number, date: Date): void {
        const dateKey = date.toISOString().split('T')[0];
        const schedule = this.doctorsSchedule.get(doctorId);
        
        if (schedule) {
            schedule.delete(dateKey);
        }
    }
    
    // 患者管理职责（应该拆分）
    async checkPatientPendingAppointments(patientId: number): Promise<boolean> {
        return this.appointments.some(a => 
            a.patientId === patientId && 
            a.status === 'scheduled' &&
            new Date(a.appointmentDate) > new Date()
        );
    }
    
    async getAppointmentsByPatientId(patientId: number): Promise<any[]> {
        return this.appointments.filter(a => a.patientId === patientId);
    }
    
    // 统计分析职责（应该拆分）
    async updateAppointmentStats(doctorId: number, date: Date): Promise<void> {
        // 更新统计信息
        console.log(`更新医生 ${doctorId} 的预约统计`);
    }
    
    getAppointmentStats(): any {
        const scheduled = this.appointments.filter(a => a.status === 'scheduled').length;
        const cancelled = this.appointments.filter(a => a.status === 'cancelled').length;
        const completed = this.appointments.filter(a => a.status === 'completed').length;
        
        return {
            total: this.appointments.length,
            scheduled,
            cancelled,
            completed
        };
    }
    
    // 报告生成职责（应该拆分）
    generateAppointmentReport(startDate: Date, endDate: Date): any {
        const filteredAppointments = this.appointments.filter(a => 
            a.appointmentDate >= startDate && a.appointmentDate <= endDate
        );
        
        return {
            period: `${startDate.toDateString()} - ${endDate.toDateString()}`,
            totalAppointments: filteredAppointments.length,
            appointmentsByStatus: this.groupByStatus(filteredAppointments),
            appointmentsByDoctor: this.groupByDoctor(filteredAppointments)
        };
    }
    
    // 工具方法
    private groupByStatus(appointments: any[]): Record<string, number> {
        const result: Record<string, number> = {};
        appointments.forEach(a => {
            result[a.status] = (result[a.status] || 0) + 1;
        });
        return result;
    }
    
    private groupByDoctor(appointments: any[]): Record<number, number> {
        const result: Record<number, number> = {};
        appointments.forEach(a => {
            result[a.doctorId] = (result[a.doctorId] || 0) + 1;
        });
        return result;
    }
    
    // 数据验证职责（应该在控制器或专门的验证服务中）
    validateAppointmentData(data: any): string[] {
        const errors: string[] = [];
        
        if (!data.patientId) errors.push('患者ID不能为空');
        if (!data.doctorId) errors.push('医生ID不能为空');
        if (!data.appointmentDate) errors.push('预约时间不能为空');
        if (!data.symptoms) errors.push('症状描述不能为空');
        
        return errors;
    }
}