
import React from 'react';
import type { SubstratePlan } from '../../types';
import Section from '../Section';

const IdBadge: React.FC<{ id: string }> = ({ id }) => (
  <span className="inline-block bg-gray-600 text-gray-200 text-xs font-mono px-2 py-1 rounded-md mr-2 align-middle">{id}</span>
);

const PlanDisplay: React.FC<{ report: SubstratePlan }> = ({ report }) => {
  return (
    <div className="space-y-6 mt-8">
      <Section title="ขอบเขตและพันธกิจ">
        <div>
          <h4 className="font-bold text-gray-100">ขอบเขต</h4>
          <p className="mt-1 text-base leading-relaxed">{report.scope}</p>
        </div>
        <div className="mt-4">
          <h4 className="font-bold text-gray-100">พันธกิจ</h4>
          <p className="mt-1 text-base leading-relaxed">{report.mission}</p>
        </div>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="ความท้าทาย">
            <div className="space-y-4">
            {report.challenges.map(challenge => (
                <div key={challenge.id} className="p-3 bg-zinc-800 rounded-lg">
                <h4 className="font-semibold text-white flex items-center"><IdBadge id={challenge.id} /> {challenge.title}</h4>
                <p className="mt-2 text-sm text-gray-400">{challenge.description}</p>
                </div>
            ))}
            </div>
        </Section>
        <Section title="เป้าหมาย">
            <div className="space-y-4">
            {report.goals.map(goal => (
                <div key={goal.id} className="p-3 bg-zinc-800 rounded-lg">
                <p className="font-semibold text-white flex items-center"><IdBadge id={goal.id} /> {goal.description}</p>
                <p className="text-xs text-gray-400 mt-2">เกี่ยวข้องกับความท้าทาย: {goal.relatesToChallengeIds.join(', ')}</p>
                </div>
            ))}
            </div>
        </Section>
      </div>

      <Section title="กลยุทธ์">
        <div className="space-y-4">
          {report.strategies.map(strategy => (
            <div key={strategy.id} className="p-4 bg-zinc-800 rounded-lg">
              <h4 className="font-semibold text-white flex items-center"><IdBadge id={strategy.id} /> {strategy.title}</h4>
              <p className="mt-2 text-sm text-gray-300">{strategy.description}</p>
              <p className="text-xs text-gray-400 mt-2">ตอบสนองต่อความท้าทาย: {strategy.addressesChallengeIds.join(', ')}</p>
            </div>
          ))}
        </div>
      </Section>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="ความเชื่อหลัก">
            <div className="space-y-4">
            {report.beliefs.map(belief => (
                <div key={belief.id} className="p-3 bg-zinc-800 rounded-lg">
                <p className="font-semibold text-white flex items-center"><IdBadge id={belief.id} /> {belief.description}</p>
                </div>
            ))}
            </div>
        </Section>

        <Section title="โลกในอุดมคติที่วาดไว้">
            <ul className="space-y-2 pl-4 list-disc list-outside marker:text-[#F58220]">
            {report.idealWorld.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
        </Section>
      </div>
    </div>
  );
};

export default PlanDisplay;