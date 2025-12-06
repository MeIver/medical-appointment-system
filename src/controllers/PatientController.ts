import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService';
import { NotificationService } from '../services/NotificationService';

export class PatientController {
    private appointmentService: AppointmentService; // 控制器依赖服务
    private notificationService: NotificationService;
    
    constructor() {
        this.appointmentService = new AppointmentService();
        this.notificationService = new NotificationService();
    }
    
    async registerPatient(req: Request, res: Response) {
        const { name, email, phone, dateOfBirth, medicalHistory } = req.body;
        
        // 验证逻辑（与AppointmentController中类似）
        if (!name || name.trim().length === 0) {
            return res.status(400).json({ error: '姓名不能为空' });
        }
        
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: '邮箱格式无效' });
        }
        
        if (!phone || !/^1\d{10}$/.test(phone)) {
            return res.status(400).json({ error: '手机号格式错误' });
        }
        
        // 更多验证逻辑...
        
        // 业务逻辑
        const patient = {
            id: Math.floor(Math.random() * 1000),
            name,
            email,
            phone,
            dateOfBirth,
            medicalHistory
        };
        
        // 发送欢迎邮件（与AppointmentController中通知逻辑重复）
        await this.notificationService.sendWelcomeEmail(email, name);
        
        return res.status(201).json(patient);
    }
    
    // 重复的方法（与AppointmentController中相同）
    validateInsuranceInfo(insuranceInfo: any): boolean {
        if (!insuranceInfo.policyNumber || !insuranceInfo.provider) {
            return false;
        }
        
        if (insuranceInfo.policyNumber.length < 5 || insuranceInfo.policyNumber.length > 20) {
            return false;
        }
        
        if (!['AIA', 'Prudential', 'AXA', 'Ping An'].includes(insuranceInfo.provider)) {
            return false;
        }
        
        return true;
    }
    
    async getPatientAppointments(req: Request, res: Response) {
        const patientId = parseInt(req.params.id);
        
        // 需要AppointmentService来获取预约
        const appointments = await this.appointmentService.getAppointmentsByPatientId(patientId);
        
        return res.json(appointments);
    }
}