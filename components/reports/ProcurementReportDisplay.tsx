import React from 'react';
import type { ProcurementAnalysisReport, ProcurementFindingItem } from '../../types';
import Section from '../Section';

const FindingCard: React.FC<{ item: ProcurementFindingItem }> = ({ item }) => (
    <div className="bg-zinc-800 rounded-lg p-4 border border-zinc-700">
        <div className="flex justify-between items-start mb-3">
            <h3 className="text-xl font-bold text-white">
                <span className="text-sm font-normal text-gray-400">Rank #{item.priorityRank}</span><br />
                {item.itemCategory}
            </h3>
            <div className="text-right flex-shrink-0 ml-4">
                <p className="text-2xl font-bold text-red-400">{typeof item.avgPercentOverFMV === 'number' ? `${item.avgPercentOverFMV.toFixed(1)}%` : item.avgPercentOverFMV}</p>
                <p className="text-xs text-gray-400">Over Fair Market Value</p>
            </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
            <div className="bg-zinc-900 p-2 rounded">
                <p className="text-xs text-gray-400">BMA Highest Price</p>
                <p className="font-semibold text-gray-200">{typeof item.highestBMAUnitPriceFound === 'number' ? item.highestBMAUnitPriceFound.toLocaleString() : item.highestBMAUnitPriceFound} ฿</p>
            </div>
             <div className="bg-zinc-900 p-2 rounded">
                <p className="text-xs text-gray-400">Fair Market Value</p>
                <p className="font-semibold text-gray-200">{item.fmvBenchmarkPerUnit.toLocaleString()} ฿</p>
            </div>
            <div className="bg-zinc-900 p-2 rounded">
                <p className="text-xs text-gray-400">Sampled Units</p>
                <p className="font-semibold text-gray-200">{item.totalUnitsSampled}</p>
            </div>
             <div className="bg-red-900/40 p-2 rounded">
                <p className="text-xs text-red-300">Total Overpayment</p>
                <p className="font-semibold text-red-200">{item.totalSampleOverpayment.toLocaleString()} ฿</p>
            </div>
        </div>
        
        <blockquote className="border-l-4 border-orange-500 pl-4 py-2 my-4 bg-orange-900/20 rounded-r-md">
            <p className="text-orange-200 italic">{item.killerQuestion}</p>
        </blockquote>

        <div className="text-xs text-gray-400 space-y-1">
            <p><span className="font-semibold text-gray-300">Districts Involved:</span> {item.keyDistrictsInvolved.join(', ')}</p>
            <p><span className="font-semibold text-gray-300">Notes:</span> {item.notesFromBudgetDoc}</p>
            <p><span className="font-semibold text-gray-300">Source:</span> <a href={item.marketReferenceSource} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:underline">{item.marketReferenceSource}</a></p>
        </div>
    </div>
);


const ProcurementReportDisplay: React.FC<{ report: ProcurementAnalysisReport }> = ({ report }) => {
    return (
        <div className="mt-4 space-y-6">
            <div className="bg-[#2a2f34] rounded-xl shadow-lg p-6 sm:p-8">
                <h3 className="text-xl font-bold text-[#F58220] mb-4">{report.executiveSummary.title}</h3>
                <p className="text-sm text-gray-400 mb-2">วันที่: {new Date(report.reportDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })} | สำหรับ: {report.preparedFor}</p>

                <p className="text-base leading-relaxed text-gray-300 whitespace-pre-wrap">{report.executiveSummary.overallFinding}</p>
                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="bg-zinc-800 p-3 rounded-lg">
                        <p className="text-2xl font-bold text-orange-400">{report.executiveSummary.quantifiedWasteExample.match(/[\d,]+/)?.[0] || '-'}</p>
                        <p className="text-xs text-gray-400 mt-1">ตรวจพบการสิ้นเปลือง</p>
                    </div>
                    <div className="bg-zinc-800 p-3 rounded-lg">
                        <p className="text-2xl font-bold text-orange-400">{report.executiveSummary.systemicIssueRate.match(/[\d,]+/)?.[0] || '-'}%</p>
                        <p className="text-xs text-gray-400 mt-1">โครงการที่จ่ายเกินราคา</p>
                    </div>
                    <div className="bg-zinc-800 p-3 rounded-lg">
                        <p className="text-2xl font-bold text-green-400">หลายสิบล้าน</p>
                        <p className="text-xs text-gray-400 mt-1">ประหยัดได้ต่อปี</p>
                    </div>
                </div>
            </div>

            <Section title={report.findingsComparisonTable.title}>
                <div className="space-y-4">
                    {report.findingsComparisonTable.items.map(item => (
                        <FindingCard key={item.priorityRank} item={item} />
                    ))}
                </div>
            </Section>
            
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Section title={report.methodology.title}>
                    <ul className="list-decimal list-outside pl-5 space-y-2 text-sm">
                        {report.methodology.steps.map((step, i) => <li key={i}>{step}</li>)}
                    </ul>
                </Section>
                 <Section title={report.callToAction.title}>
                     <h4 className="font-bold text-gray-200 mb-2">ข้อเรียกร้องหลัก:</h4>
                    <ul className="list-disc list-outside pl-5 space-y-2 text-sm">
                        {report.callToAction.keyDemands.map((demand, i) => <li key={i}>{demand}</li>)}
                    </ul>
                    <div className="mt-4 p-3 bg-green-900/40 rounded-lg text-center">
                        <p className="text-sm text-green-300">เป้าหมายของเรา</p>
                        <p className="font-bold text-white">{report.callToAction.ourGoal}</p>
                    </div>
                </Section>
            </div>

            <Section title={report.appendixMarketReferences.title}>
                <ul className="space-y-2">
                    {report.appendixMarketReferences.references.map((ref, i) => (
                        <li key={i} className="text-sm">
                            <strong className="text-gray-200">{ref.item}:</strong>
                            <div className="pl-4">
                                {ref.urls.map((url, u_i) => (
                                    <a key={u_i} href={url} target="_blank" rel="noopener noreferrer" className="block text-orange-400 hover:underline truncate">{url}</a>
                                ))}
                            </div>
                        </li>
                    ))}
                </ul>
            </Section>

            <div className="text-xs text-gray-500 p-4 bg-[#2a2f34] rounded-xl">
                <p><strong>Disclaimer:</strong> {report.disclaimer}</p>
            </div>
        </div>
    );
};

export default ProcurementReportDisplay;