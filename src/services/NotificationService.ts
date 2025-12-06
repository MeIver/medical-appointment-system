// 注意：这里可能存在循环依赖
import { AppointmentService } from './AppointmentService';

export class NotificationService {
    private appointmentService: AppointmentService | null = null; // 潜在的循环依赖
    
    // 设置依赖（可能导致循环）
    setAppointmentService(service: AppointmentService): void {
        this.appointmentService = service;
    }
    
    async sendAppointmentConfirmation(patientId: number, appointmentId: number, date: Date): Promise<boolean> {
        // 模拟发送预约确认通知
        console.log(`发送预约确认通知给患者 ${patientId}, 预约ID: ${appointmentId}, 时间: ${date.toLocaleString()}`);
        
        // 如果需要，可以调用AppointmentService获取更多信息
        if (this.appointmentService) {
            // 获取预约详情
            // const appointment = await this.appointmentService.getAppointmentDetails(appointmentId);
        }
        
        return Math.random() > 0.1; // 90%成功率
    }
    
    async sendAppointmentCancellation(patientId: number, appointmentId: number): Promise<boolean> {
        console.log(`发送预约取消通知给患者 ${patientId}, 预约ID: ${appointmentId}`);
        return true;
    }
    
    async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
        console.log(`发送欢迎邮件给 ${name} <${email}>`);
        return true;
    }
    
    async sendReminder(appointmentId: number): Promise<boolean> {
        console.log(`发送预约提醒，预约ID: ${appointmentId}`);
        return true;
    }
    
    // 与AppointmentService中类似的验证逻辑
    validateEmail(email: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    
    // 与控制器中类似的验证逻辑
    validatePhone(phone: string): boolean {
        return /^1\d{10}$/.test(phone);
    }
}