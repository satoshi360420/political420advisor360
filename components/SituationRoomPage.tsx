import React, { useState, useEffect } from 'react';
import type { SavedReport, IntelligenceBriefing, ProcurementAnalysisReport } from '../types';
import { initialReports } from '../seededReports';
import AlertCard from './AlertCard';
import MemoModal from './MemoModal';
import LoadingSpinner from './icons/LoadingSpinner';
import { downloadTextFile } from '../utils/exportUtils';
import { fetchNewAgendas } from '../services/parliamentService';

interface SituationRoomPageProps {
    savedReports: SavedReport[];
    onViewReport: (reportId: string) => void;
    onGenerateFromAlert: (topic: string, type: 'briefing' | 'procurement', data?: IntelligenceBriefing | ProcurementAnalysisReport) => void;
    isGenerating: boolean;
}

const SituationRoomPage: React.FC<SituationRoomPageProps> = ({ savedReports, onViewReport, onGenerateFromAlert, isGenerating }) => {
    const [memoModalOpen, setMemoModalOpen] = useState(false);
    const [agendaState, setAgendaState] = useState<{status: 'idle' | 'loading' | 'success' | 'error', data: any[]}>({status: 'idle', data: []});

    useEffect(() => {
        const checkAgendas = async () => {
            const lastCheck = localStorage.getItem('lastAgendaCheck');
            const oneWeek = 7 * 24 * 60 * 60 * 1000;
            if (!lastCheck || (new Date().getTime() - new Date(lastCheck).getTime() > oneWeek)) {
                setAgendaState({ status: 'loading', data: [] });
                try {
                    const newAgendas = await fetchNewAgendas();
                    setAgendaState({ status: 'success', data: newAgendas });
                    localStorage.setItem('lastAgendaCheck', new Date().toISOString());
                } catch (e) {
                    setAgendaState({ status: 'error', data: [] });
                }
            }
        };
        checkAgendas();
    }, []);

    const mouReport = initialReports.find(r => r.id === 'thai-cambodia-border-conflict-20240522-expanded')?.result.data as IntelligenceBriefing | undefined;
    const procurementReportData = initialReports.find(r => r.id === 'bma-procurement-report-20240515')?.result.data as ProcurementAnalysisReport | undefined;
    const railReportData = initialReports.find(r => r.id === 'rail-transport-act-briefing-20240510')?.result.data as IntelligenceBriefing | undefined;
    
    const contingencyPlanContent = `
สำหรับเผยแพร่ทันที
แถลงการณ์จากพรรคประชาชน
เรื่อง: การปกป้องอธิปไตยและการยึดมั่นในสันติภาพตามแนวชายแดนไทย-กัมพูชา

กรุงเทพมหานคร – ในช่วงเช้าของวันนี้ กองกำลังป้องกันตนเองของไทยได้ปฏิบัติการตอบโต้ตามความจำเป็นและสมส่วน ต่อการยั่วยุอย่างต่อเนื่องและการละเมิดอธิปไตยของไทยอย่างร้ายแรงบริเวณชายแดนจังหวัดศรีสะเกษ การกระทำนี้มิใช่การประกาศสงคราม แต่เป็นการบังคับใช้เส้นแดงที่เราได้สื่อสารอย่างชัดเจนมาโดยตลอด เพื่อปกป้องชีวิตของทหารและพลเรือนไทยจากการวางทุ่นระเบิดและการรุกล้ำดินแดน

การตัดสินใจปฏิบัติการในวันนี้เกิดขึ้นหลังจากความพยายามทางการทูตอย่างถึงที่สุดได้ถูกเพิกเฉย และฝ่ายกัมพูชาได้แสดงให้เห็นอย่างต่อเนื่องถึงการขาดความจริงใจในการแก้ไขปัญหาตามกรอบของกฎหมายระหว่างประเทศ

พรรคประชาชนขอยืนยันอย่างหนักแน่นต่อประชาคมโลกว่า:
1. การปฏิบัติการของเรามีขอบเขตจำกัดอย่างเคร่งครัด โดยมุ่งเป้าไปที่หน่วยทหารที่รับผิดชอบต่อการยั่วยุโดยตรงเท่านั้น และได้สิ้นสุดลงแล้ว
2. เราไม่มีความประสงค์ที่จะยึดครองดินแดนหรือขยายความขัดแย้ง เรายังคงยึดมั่นในหลักการแก้ไขข้อพิพาทโดยสันติวิธีตามกฎบัตรสหประชาชาติและกฎบัตรอาเซียน
3. จุดยืนของไทยยังคงไม่เปลี่ยนแปลง: เราพร้อมที่จะกลับสู่โต๊ะเจรจาทันทีที่ฝ่ายกัมพูชาแสดงเจตจำนงที่แท้จริงในการเคารพอธิปไตยซึ่งกันและกัน และปฏิบัติตามหลักกฎหมายระหว่างประเทศ รวมถึงหลักสันปันน้ำที่ระบุไว้ในสนธิสัญญาสยาม-ฝรั่งเศส

ขอเรียกร้องให้รัฐบาลกัมพูชา ยุติการใช้ประเด็นชายแดนเป็นเครื่องมือทางการเมืองภายใน และหันมาร่วมมือกับไทยเพื่อสร้างเสถียภาพและความเจริญรุ่งเรืองที่ยั่งยืนให้แก่ประชาชนของทั้งสองประเทศ

เราขอให้คำมั่นต่อประชาชนชาวไทยว่า เราจะปกป้องอธิปไตยของชาติอย่างเต็มความสามารถ และจะดำเนินการทุกวิถีทางเพื่อรักษาไว้ซึ่งสันติภาพและเสถียภาพของภูมิภาค
`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">ห้องสถานการณ์ (Situation Room)</h1>
        <p className="text-gray-400 mt-1">ภาพรวมข่าวกรองล่าสุดและการแจ้งเตือนเชิงรุกจากระบบ AI</p>
      </div>
      
      {/* Dynamic Agenda Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-orange-400 border-b-2 border-orange-400/30 pb-2">วาระใหม่ที่ตรวจพบ</h2>
        {agendaState.status === 'loading' && <div className="flex items-center gap-3 text-gray-400"><LoadingSpinner /> กำลังตรวจสอบวาระจากรัฐสภา...</div>}
        {agendaState.status === 'success' && agendaState.data.length === 0 && <div className="p-4 bg-zinc-800/70 rounded-lg text-gray-400">ยังไม่มีวาระใหม่จากรัฐสภาในสัปดาห์นี้ ทุกอย่างเป็นปัจจุบัน</div>}
        {agendaState.status === 'success' && agendaState.data.length > 0 && agendaState.data.map((agenda, i) => (
             <AlertCard 
                key={i}
                theme="success"
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                title={agenda.title}
                description={agenda.description}
                buttonText="สร้างบทสรุป"
                onClick={() => onGenerateFromAlert(agenda.title, 'briefing')}
                isLoading={isGenerating}
            />
        ))}
      </div>
      
       {/* Latest Alerts Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-orange-400 border-b-2 border-orange-400/30 pb-2">การแจ้งเตือนล่าสุด</h2>
        <AlertCard 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>}
            title="พบข้อมูลการจัดซื้อที่น่าสงสัย"
            description="AI ตรวจพบความเป็นไปได้ของการจัดซื้อเครื่องปรับอากาศและรถกระบะในราคาที่สูงกว่าตลาดในเอกสารงบประมาณล่าสุด"
            buttonText="วิเคราะห์ทันที"
            onClick={() => onGenerateFromAlert('วิเคราะห์งบประมาณจัดซื้อจัดจ้างกรุงเทพมหานคร', 'procurement', procurementReportData)}
            isLoading={isGenerating}
        />
        <AlertCard 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="ร่างกฎหมายใหม่ถูกเสนอ"
            description="ตรวจพบการเสนอร่าง 'ร่างพระราชบัญญัติการขนส่งทางราง พ.ศ. ....' ฉบับใหม่ในระบบของรัฐสภา ต้องการสร้างบทสรุปข่าวกรองหรือไม่?"
            buttonText="สร้างบทสรุป"
            onClick={() => onGenerateFromAlert("ร่างพระราชบัญญัติการขนส่งทางราง พ.ศ. ....", 'briefing', railReportData)}
            isLoading={isGenerating}
        />
      </div>

       {/* Upcoming Agenda Section */}
       <div className="space-y-4">
            <h2 className="text-xl font-semibold text-orange-400 border-b-2 border-orange-400/30 pb-2">ระเบียบวาระที่กำลังจะมาถึง</h2>
            <p className="text-sm text-gray-400">เลือกหัวข้อเพื่อดูบทสรุปข่าวกรองที่สร้างไว้ล่วงหน้า</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedReports.filter(r => r.result.type === 'briefing' || r.result.type === 'comprehensive').slice(0, 3).map(report => {
                    let title = report.originalPrompt;
                    let description = '...';

                    if (report.result.type === 'comprehensive' && 'title' in report.result.data) {
                        title = report.result.data.title;
                        description = `${report.result.data.executiveSummary.substring(0, 100)}...`;
                    } else if (report.result.type === 'briefing' && 'topic' in report.result.data) {
                        title = report.result.data.topic;
                        description = `${report.result.data.executiveSummary.substring(0, 100)}...`;
                    }
                    
                    return (
                        <div key={report.id} className="bg-zinc-800/70 p-4 rounded-lg border-l-4 border-orange-500/50 flex flex-col justify-between">
                           <div>
                                <h4 className="font-bold text-white mb-2">{title}</h4>
                                <p className="text-xs text-gray-400">{description}</p>
                           </div>
                            <button onClick={() => onViewReport(report.id)} className="mt-4 w-full text-sm bg-zinc-700 hover:bg-zinc-600 text-white font-semibold py-2 rounded-lg transition-colors">ดูบทสรุป</button>
                        </div>
                    );
                })}
            </div>
       </div>

      {/* MOU 43/44 Dossier */}
      {mouReport && (
        <div className="bg-[#2a2f34] p-4 sm:p-6 rounded-xl shadow-2xl border-t-4 border-red-500">
          <h2 className="text-2xl font-bold text-white">แฟ้มข้อมูล: MOU 43 และ 44</h2>
          <p className="text-gray-400 mb-6">เข้าถึงแผนฉุกเฉินและกรณีศึกษาเปรียบเทียบสำหรับหัวข้อนี้</p>
          <button onClick={() => onViewReport('thai-cambodia-border-conflict-20240522-expanded')} className="mb-6 w-full md:w-auto text-sm bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors">ดูบทสรุปเต็ม</button>
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 p-4 bg-black/20 rounded-lg">
                <h3 className="font-semibold text-orange-300 mb-2">บริบททางประวัติศาสตร์ (Historical Context)</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{mouReport.historicalContext}</p>
                 <button onClick={() => downloadTextFile('Historical_Context_Summary.txt', mouReport.historicalContext || '')} className="mt-4 text-xs bg-gray-600 hover:bg-gray-500 text-white font-semibold py-1.5 px-3 rounded-lg transition-colors">ดาวน์โหลดสรุป</button>
            </div>
            <div className="lg:col-span-3 p-4 bg-black/20 rounded-lg">
                <h3 className="font-semibold text-orange-300 mb-2">การวางแผนฉุกเฉิน: การตอบโต้การยั่วยุ</h3>
                <p className="text-sm text-gray-300 mb-3">ร่างแถลงการณ์นี้จัดทำขึ้นเพื่อชี้แจงเหตุผลในการป้องกันตนเองต่อประชาคมโลกทันทีหลังจากการดำเนินการตอบโต้ที่จำเป็น</p>
                <button onClick={() => setMemoModalOpen(true)} className="text-sm bg-yellow-600 hover:bg-yellow-500 text-white font-semibold py-2 px-4 rounded-lg transition-colors">ดูร่างแถลงการณ์ชี้แจง</button>
            </div>
             <div className="lg:col-span-5 p-4 bg-black/20 rounded-lg">
                <h3 className="font-semibold text-orange-300 mb-4">กรณีศึกษาเปรียบเทียบและบทเรียนเชิงกลยุทธ์</h3>
                 <div className="space-y-4">
                    {mouReport.comparativeAnalysis.map((study, index) => (
                        <div key={index} className="text-sm">
                            <h4 className="font-bold text-white">{study.country}</h4>
                            <p className="text-gray-400 mt-1">{study.summary}</p>
                            <p className="text-orange-200/80 mt-2 text-xs italic"><strong className="not-italic">บทเรียน:</strong> {study.policyName}</p>
                        </div>
                    ))}
                 </div>
            </div>
          </div>
        </div>
      )}

      <MemoModal show={memoModalOpen} onClose={() => setMemoModalOpen(false)} title="ร่างแถลงการณ์ฉุกเฉิน (สำหรับการพิจารณาภายใน)">
        {contingencyPlanContent}
      </MemoModal>
    </div>
  );
};

export default SituationRoomPage;