import { Request, Response } from 'express';
import { AppointmentService } from '../services/AppointmentService';
import { NotificationService } from '../services/NotificationService';

export class AppointmentController {
    private appointmentService: AppointmentService;
    private notificationService: NotificationService;
    
    constructor() {
        this.appointmentService = new AppointmentService();
        this.notificationService = new NotificationService();
    }
    
    // 超长方法 - 处理预约创建的所有逻辑
    async createAppointment(req: Request, res: Response) {
        try {
            const { patientId, doctorId, appointmentDate, symptoms, insuranceInfo, emergencyContact } = req.body;
            
            // 1. 验证输入（冗长的验证逻辑）
            if (!patientId || typeof patientId !== 'number') {
                return res.status(400).json({ error: '患者ID无效' });
            }
            
            if (!doctorId || typeof doctorId !== 'number') {
                return res.status(400).json({ error: '医生ID无效' });
            }
            
            if (!appointmentDate) {
                return res.status(400).json({ error: '预约时间不能为空' });
            }
            
            const appointmentDateObj = new Date(appointmentDate);
            if (isNaN(appointmentDateObj.getTime())) {
                return res.status(400).json({ error: '预约时间格式无效' });
            }
            
            if (appointmentDateObj < new Date()) {
                return res.status(400).json({ error: '预约时间不能早于当前时间' });
            }
            
            if (!symptoms || symptoms.trim().length === 0) {
                return res.status(400).json({ error: '症状描述不能为空' });
            }
            
            if (symptoms.length > 500) {
                return res.status(400).json({ error: '症状描述不能超过500字' });
            }
            
            // 2. 验证业务规则
            const isWeekend = appointmentDateObj.getDay() === 0 || appointmentDateObj.getDay() === 6;
            if (isWeekend) {
                return res.status(400).json({ error: '周末不提供预约服务' });
            }
            
            const hour = appointmentDateObj.getHours();
            if (hour < 9 || hour > 17) {
                return res.status(400).json({ error: '预约时间必须在工作日9:00-17:00之间' });
            }
            
            // 3. 检查医生可用性（与PatientController中类似逻辑）
            const isDoctorAvailable = await this.appointmentService.checkDoctorAvailability(doctorId, appointmentDateObj);
            if (!isDoctorAvailable) {
                return res.status(409).json({ error: '医生在该时间不可用' });
            }
            
            // 4. 检查患者是否有未完成的预约
            const hasPendingAppointments = await this.appointmentService.checkPatientPendingAppointments(patientId);
            if (hasPendingAppointments) {
                return res.status(409).json({ error: '患者有待处理的预约，请先处理' });
            }
            
            // 5. 验证保险信息
            if (insuranceInfo) {
                const isValidInsurance = this.validateInsuranceInfo(insuranceInfo);
                if (!isValidInsurance) {
                    return res.status(400).json({ error: '保险信息无效' });
                }
            }
            
            // 6. 验证紧急联系人
            if (emergencyContact) {
                if (!emergencyContact.name || !emergencyContact.phone) {
                    return res.status(400).json({ error: '紧急联系人信息不完整' });
                }
                
                if (!/^1\d{10}$/.test(emergencyContact.phone)) {
                    return res.status(400).json({ error: '紧急联系人电话格式错误' });
                }
            }
            
            // 7. 创建预约
            const appointment = await this.appointmentService.createAppointment({
                patientId,
                doctorId,
                appointmentDate: appointmentDateObj,
                symptoms,
                insuranceInfo,
                emergencyContact
            });
            
            // 8. 发送通知（与PatientController中重复的逻辑）
            await this.notificationService.sendAppointmentConfirmation(
                patientId,
                appointment.id,
                appointmentDateObj
            );
            
            // 9. 更新统计数据
            await this.appointmentService.updateAppointmentStats(doctorId, appointmentDateObj);
            
            // 10. 记录日志
            console.log(`预约创建成功: ID=${appointment.id}, 患者=${patientId}, 医生=${doctorId}`);
            
            return res.status(201).json({
                success: true,
                appointmentId: appointment.id,
                message: '预约创建成功'
            });
            
        } catch (error: any) {
            console.error('创建预约失败:', error);
            
            // 错误处理逻辑（与PatientController中重复）
            if (error.message.includes('数据库连接失败')) {
                return res.status(503).json({ error: '服务暂时不可用，请稍后重试' });
            } else if (error.message.includes('唯一性约束')) {
                return res.status(409).json({ error: '预约时间冲突' });
            } else {
                return res.status(500).json({ error: '服务器内部错误' });
            }
        }
    }
    
    // 重复的方法（与PatientController中相同）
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
    
    async cancelAppointment(req: Request, res: Response) {
        // 取消预约的逻辑
        const { appointmentId, reason } = req.body;
        
        // 与createAppointment中相似的验证逻辑
        if (!appointmentId) {
            return res.status(400).json({ error: '预约ID不能为空' });
        }
        
        // 更多业务逻辑...
        return res.json({ success: true });
    }
}