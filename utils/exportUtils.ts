import type { AnalysisResult, IntelligenceBriefing, InDepthClauseAnalysis, AntiMonopolyAnalysis, EnhancedStakeholder, PolicyCredibilityScore, InternalStrategy, PolicyIntelligenceBrief, SubstratePlan, CyberIntelligenceDossier, AgentReport } from '../types';

const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const downloadTextFile = (filename: string, content: string) => {
    downloadFile(filename, content, 'text/plain;charset=utf-8');
};

export const generateMarkdownForInDepthClauseAnalysis = (analysis: InDepthClauseAnalysis): string => {
    let md = `# เจาะลึกรายมาตรา: ช่องโหว่และความเสี่ยง\n\n`;
    md += `> ${analysis.introduction}\n\n`;
    analysis.sections.forEach(section => {
        md += `## ${section.sectionTitle}\n\n`;
        md += `**การวิเคราะห์ปัญหา:**\n${section.problemAnalysis}\n\n`;
        if (section.clauseBreakdown && section.clauseBreakdown.length > 0) {
            md += `**การแจกแจงรายมาตรา:**\n`;
            section.clauseBreakdown.forEach(clause => {
                md += `*   \`${clause.identifier}\`: ${clause.analysis}\n`;
            });
            md += `\n`;
        }
        if (section.impactAnalysis) {
            md += `**ผลกระทบที่อาจเกิดขึ้น:**\n${section.impactAnalysis}\n\n`;
        }
        md += `---\n\n`;
    });
    return md;
};


export const generateMarkdownForAntiMonopolyAnalysis = (analysis: AntiMonopolyAnalysis): string => {
    let md = `# การวิเคราะห์การต่อต้านการผูกขาดและการทุจริต\n\n`;
    md += `## รายงานเปิดโปง (Shame Report)\n`;
    analysis.shameReport.forEach(item => md += `*   *${item}*\n`);
    md += `\n`;

    md += `## ความล่าช้าของกฎระเบียบ vs. ความสูญเสียทางเศรษฐกิจ\n`;
    analysis.regulatoryDelayAnalysis.forEach(item => {
        md += `*   **กลยุทธ์:** ${item.tactic} (${item.duration})\n`;
        md += `    *   **ความสูญเสียทางเศรษฐกิจ:** ${item.economicLoss}\n`;
    });
    md += `\n`;

    md += `## อุปสรรคในการเข้าสู่ตลาดที่ระบุได้\n`;
    analysis.barriersToEntry.forEach(item => {
        md += `*   **มาตรา \`${item.clause}\`:** ${item.analysis}\n`;
    });
    md += `\n`;

    md += `## กลยุทธ์การแสวงหาผลประโยชน์ที่เป็นไปได้\n`;
    analysis.exploitationTactics.forEach(item => md += `*   ${item}\n`);
    md += `\n`;

    md += `## ผลประโยชน์ทับซ้อน\n`;
    analysis.conflictsOfInterest.forEach(item => {
        md += `*   **บุคคล:** ${item.person} (${item.role})\n`;
        md += `    *   **ผู้รับผลประโยชน์:** ${item.beneficiaryCompany} (ความสัมพันธ์: ${item.relationshipToBeneficiary})\n`;
        md += `    *   **การวิเคราะห์:** ${item.analysisOfConflict}\n`;
    });
    md += `\n`;

    md += `## ผู้ได้รับผลกระทบจากนโยบาย\n`;
    analysis.victimsOfPolicy.forEach(item => md += `*   ${item}\n`);
    md += `\n`;

    return md;
};

export const generateMarkdownForStakeholders = (stakeholders: EnhancedStakeholder[]): string => {
    let md = `# แฟ้มข้อมูลผู้มีส่วนได้ส่วนเสีย\n\n`;
    stakeholders.forEach(s => {
        md += `## ${s.name} (${s.category})\n\n`;
        md += `*   **จุดยืน:** ${s.stance}\n`;
        md += `*   **ระดับอิทธิพล:** ${s.influenceLevel}\n\n`;
        md += `**บทสรุป:** ${s.summary}\n\n`;
        if (s.politicalConnections && s.politicalConnections.length > 0) {
            md += `**ความเชื่อมโยงทางการเมือง:**\n`;
            s.politicalConnections.forEach(pc => {
                md += `*   **${pc.person}:** ${pc.connection} (แหล่งข้อมูล: ${pc.source})\n`;
            });
            md += `\n`;
        }
        if (s.financials) {
            md += `**ข้อมูลทางการเงิน (จำลอง):**\n`;
            if (s.financials.redFlags.length > 0) {
                md += `*   **สัญญาณอันตราย:**\n`;
                s.financials.redFlags.forEach(flag => md += `    *   ${flag}\n`);
            }
            md += `*   **ผลประกอบการ:**\n`;
            s.financials.performance.forEach(p => {
                md += `    *   **${p.year}:** รายได้: ${p.revenue} | กำไรสุทธิ: ${p.netProfit}\n`;
            });
            md += `\n`;
        }
        md += `---\n\n`;
    });
    return md;
};

export const generateMarkdownForCredibilityScore = (score: PolicyCredibilityScore): string => {
    let md = `# คะแนนความน่าเชื่อถือนโยบาย\n\n`;
    md += `## คะแนนโดยรวม: ${score.overallScore}/100\n\n`;
    md += `### คะแนนองค์ประกอบ\n`;
    score.components.forEach(c => {
        md += `*   **${c.name}:** ${c.score}/100\n`;
        md += `    *   *เหตุผล:* ${c.rationale}\n`;
    });
    return md;
};

export const generateMarkdownForInternalStrategy = (strategy: InternalStrategy): string => {
    let md = `# สรุปกลยุทธ์การสื่อสาร\n\n`;

    md += `## มุมมองการเล่าเรื่องเชิงกลยุทธ์\n`;
    strategy.strategicNarrativeAngles.forEach(angle => {
        md += `*   **มุมมอง:** ${angle.angle}\n`;
        md += `    *   *เหตุผล:* ${angle.rationale}\n`;
    });
    md += `\n`;

    md += `## ประเด็นพูดคุยตามกลุ่มเป้าหมาย\n`;
    strategy.talkingPoints.forEach(tp => {
        md += `### สำหรับ: ${tp.audience}\n`;
        tp.points.forEach(p => {
            md += `*   **ประเด็น:** ${p.point}\n`;
            md += `    *   *เหตุผล:* ${p.rationale}\n`;
        });
        md += `\n`;
    });

    md += `## การเตรียมประเด็นโต้แย้ง\n`;
    strategy.rebuttals.forEach(r => {
        md += `*   **ถ้าเขาพูดว่า:** "${r.opposingArgument}"\n`;
        md += `*   **เราจะตอบว่า:** "${r.suggestedRebuttal}"\n\n`;
    });

    return md;
};


const generateMarkdownForBriefing = (report: IntelligenceBriefing): string => {
    let md = `# บทสรุปข่าวกรอง: ${report.topic}\n\n`;
    md += `## บทสรุปสำหรับผู้บริหาร\n${report.executiveSummary}\n\n`;
    md += `---\n\n`;
    
    md += `## คะแนนความน่าเชื่อถือนโยบาย\n`;
    md += `**คะแนนโดยรวม: ${report.policyCredibilityScore.overallScore}/100**\n\n`;
    report.policyCredibilityScore.components.forEach(c => {
         md += `*   **${c.name}:** ${c.score}/100 - *${c.rationale}*\n`;
    });
    md += `\n---\n\n`;

    md += `## กลยุทธ์ภายในและการสื่อสาร\n`;
    md += `### มุมมองการเล่าเรื่องเชิงกลยุทธ์\n`;
    report.internalStrategy.strategicNarrativeAngles.forEach(angle => md += `* **${angle.angle}:** ${angle.rationale}\n`);
    md += `\n`;

    md += `### ประเด็นพูดคุย\n`;
    report.internalStrategy.talkingPoints.forEach(tp => {
        md += `**สำหรับ ${tp.audience}:**\n`;
        tp.points.forEach(p => md += `* ${p.point}\n`);
    });
    md += `\n`;
    
    md += `### การโต้แย้ง\n`;
    report.internalStrategy.rebuttals.forEach(r => md += `* **ฝ่ายตรงข้าม:** "${r.opposingArgument}"\n  **คำตอบ:** "${r.suggestedRebuttal}"\n`);
    md += `\n---\n\n`;

    md += `## การวิเคราะห์ผู้มีส่วนได้ส่วนเสีย\n`;
    report.stakeholders.forEach(s => {
        md += `* **${s.name}** (${s.category}) - จุดยืน: ${s.stance}, อิทธิพล: ${s.influenceLevel}\n`;
    });
    md += `\n---\n\n`;
    
    md += `## ภูมิทัศน์การถกเถียงสาธารณะ: ${report.publicDebateLandscape.hashtag}\n`;
    const debate = report.publicDebateLandscape;
    md += `*   **ความรู้สึก:** สนับสนุน ${debate.proPercent}%, คัดค้าน ${debate.antiPercent}%, เป็นกลาง ${debate.neutralPercent}%\n`;
    md += `*   **ข้อกังวลที่พบบ่อย:** ${debate.mostCitedConcerns.join(', ')}\n`;
    md += `\n---\n\n`;
    
    md += `## การวิเคราะห์เรื่องเล่าจากสื่อ\n`;
    if (report.mediaNarrativeAnalysis && report.mediaNarrativeAnalysis.length > 0) {
        report.mediaNarrativeAnalysis.forEach(item => {
            md += `*   **${item.outlet} (${item.stance}):** ${item.narrativeFrame}\n`;
            md += `    > "${item.keyQuote}"\n\n`;
        });
    } else {
        md += `ไม่มีการวิเคราะห์สื่อ\n`;
    }
    md += `\n---\n\n`;

    md += `## เส้นเวลาทางนิติบัญญัติ\n`;
    if (report.legislativeTimeline && report.legislativeTimeline.length > 0) {
        report.legislativeTimeline.forEach(item => {
            md += `*   **${item.date}:** ${item.event}\n`;
            md += `    *   *ความสำคัญ:* ${item.significance}\n\n`;
        });
    } else {
        md += `ไม่มีข้อมูลเส้นเวลาทางนิติบัญญัติ\n`;
    }
    md += `\n---\n\n`;

    md += `## การวิเคราะห์รายมาตราเชิงลึก\n${generateMarkdownForInDepthClauseAnalysis(report.inDepthClauseAnalysis)}\n`;
    md += `\n---\n\n`;
    
    md += `## การวิเคราะห์การต่อต้านการผูกขาด\n${generateMarkdownForAntiMonopolyAnalysis(report.antiMonopolyAnalysis)}\n`;
    md += `\n---\n\n`;
    
    md += `## แหล่งข้อมูล\n`;
    if (report.sources && report.sources.length > 0) {
        report.sources.forEach(s => md += `* [${s.title || 'แหล่งข้อมูลไม่มีชื่อ'}](${s.uri})\n`);
    } else {
        md += `ไม่มีการอ้างอิงแหล่งข้อมูล\n`;
    }

    return md;
};

const generateMarkdownForComprehensive = (brief: PolicyIntelligenceBrief): string => {
    let md = `# บทสรุปข่าวกรองนโยบาย: ${brief.title}\n\n`;
    md += `## บทสรุปสำหรับผู้บริหาร\n${brief.executiveSummary}\n\n`;
    md += `---\n\n`;

    md += `## การวิเคราะห์ข้อโต้แย้ง\n`;
    md += `### ข้อโต้แย้งฝ่ายสนับสนุน\n`;
    brief.argumentAnalysis.pro.forEach(arg => {
        md += `* **${arg.title}** (กรอบ: ${arg.frame})\n`;
    });
    md += `\n### ข้อโต้แย้งฝ่ายคัดค้าน\n`;
    brief.argumentAnalysis.con.forEach(arg => {
        md += `* **${arg.title}** (กรอบ: ${arg.frame})\n`;
    });
    md += `\n---\n\n`;

    md += `## ข้อเสนอแนะ\n`;
    brief.recommendations.forEach(rec => md += `* ${rec}\n`);
    md += `\n---\n\n`;

    md += `## แหล่งข้อมูล\n`;
    const allSources = [...(brief.sources || []), ...(brief.legislativeResearch?.sources || [])];
    if (allSources.length > 0) {
        const uniqueSources = Array.from(new Map(allSources.map(s => [s.uri, s])).values());
        uniqueSources.forEach(s => md += `* [${s.title || 'แหล่งข้อมูลไม่มีชื่อ'}](${s.uri})\n`);
    } else {
         md += 'ไม่มีการอ้างอิงแหล่งข้อมูล\n';
    }

    return md;
}

const generateMarkdownForDossier = (dossier: CyberIntelligenceDossier): string => {
    let md = `# แฟ้มข้อมูลข่าวกรองไซเบอร์: ${dossier.personOfInterest}\n\n`;
    md += `## บทสรุปสำหรับผู้บริหาร\n${dossier.executiveSummary}\n\n`;
    md += `---\n\n`;

    md += `## ข้อมูลชีวประวัติ\n`;
    md += `* **ชื่อเต็ม:** ${dossier.biographicalProfile.fullName}\n`;
    if (dossier.biographicalProfile.aliases?.length > 0) {
        md += `* **ชื่ออื่น:** ${dossier.biographicalProfile.aliases.join(', ')}\n`;
    }
    if (dossier.biographicalProfile.dateOfBirth) {
        md += `* **วันเกิด:** ${dossier.biographicalProfile.dateOfBirth}\n`;
    }
     if (dossier.biographicalProfile.nationality) {
        md += `* **สัญชาติ:** ${dossier.biographicalProfile.nationality}\n`;
    }
    md += `\n**บทสรุป:**\n${dossier.biographicalProfile.summary}\n\n`;
    md += `**ภูมิหลัง:**\n${dossier.biographicalProfile.background}\n\n`;
    if (dossier.biographicalProfile.knownAssociates?.length > 0) {
        md += `**บุคคลใกล้ชิด:** ${dossier.biographicalProfile.knownAssociates.join(', ')}\n\n`;
    }
    md += `---\n\n`;
    
    md += `## โปรไฟล์สาธารณะ\n`;
    if (dossier.publicProfile.socialMediaLinks?.length > 0) {
        md += `### ลิงก์โซเชียลมีเดีย\n`;
        dossier.publicProfile.socialMediaLinks.forEach(link => {
            md += `* **${link.platform}:** [${link.url}](${link.url})\n`;
        });
        md += `\n`;
    }
    if (dossier.publicProfile.publicStatementsOrQuotes?.length > 0) {
        md += `### แถลงการณ์หรือคำพูดสาธารณะ\n`;
        dossier.publicProfile.publicStatementsOrQuotes.forEach(quote => {
            md += `> ${quote}\n`;
        });
        md += `\n`;
    }
    if (dossier.publicProfile.publicActivities?.length > 0) {
        md += `### กิจกรรมสาธารณะ\n`;
        dossier.publicProfile.publicActivities.forEach(activity => {
            md += `* ${activity}\n`;
        });
        md += `\n`;
    }
    md += `---\n\n`;

    md += `## การประเมินความเสี่ยง\n`;
    md += `* **ระดับโดยรวม:** ${dossier.riskAssessment.overallRiskLevel}\n`;
    md += `* **บทสรุป:** ${dossier.riskAssessment.riskSummary}\n\n`;
    md += `### ความเสี่ยงเฉพาะด้าน\n`;
    dossier.riskAssessment.specificRisks.forEach(risk => {
        md += `* **${risk.riskType} (ช่องทาง: ${risk.riskVector})**\n`;
        md += `  * **คำอธิบาย:** ${risk.description}\n`;
        md += `  * **ความเป็นไปได้:** ${risk.likelihood}, **ผลกระทบ:** ${risk.impact}\n`;
        if (risk.mitigation) {
            md += `  * **การบรรเทา:** ${risk.mitigation}\n`;
        }
        md += `\n`;
    });
    md += `---\n\n`;

    md += `## แผนผังเครือข่าย\n`;
    md += `${dossier.networkMap.summary}\n\n`;
    dossier.networkMap.nodes.forEach(node => {
        md += `* **${node.id} (${node.type})**\n`;
        md += `  * **ความเชื่อมโยง:** ${node.connection}\n`;
        md += `  * **ระดับความสัมพันธ์:** ${node.strength}\n`;
        md += `  * **แหล่งข้อมูล:** ${node.source}\n\n`;
    });
    md += `---\n\n`;

    md += `## แหล่งข้อมูล\n`;
    if (dossier.sources && dossier.sources.length > 0) {
        dossier.sources.forEach(s => md += `* [${s.title || 'แหล่งข้อมูลไม่มีชื่อ'}](${s.uri})\n`);
    } else {
        md += 'ไม่มีการอ้างอิงแหล่งข้อมูล\n';
    }
    
    return md;
};


const generateMarkdownForPlan = (plan: SubstratePlan): string => {
    let md = `# การวิเคราะห์ด้วย Substrate Framework: ${plan.scope}\n\n`;
    md += `## พันธกิจ\n${plan.mission}\n\n---\n\n`;

    md += `## ความท้าทาย\n`;
    plan.challenges.forEach(c => {
        md += `### ${c.title} (\`${c.id}\`)\n`;
        md += `${c.description}\n\n`;
    });
    md += `---\n\n`;
    
    md += `## เป้าหมาย\n`;
    plan.goals.forEach(g => {
        md += `* (\`${g.id}\`) ${g.description}\n`;
        md += `  * *เกี่ยวข้องกับ: ${g.relatesToChallengeIds.join(', ')}*\n`;
    });
    md += `\n---\n\n`;

    md += `## กลยุทธ์\n`;
    plan.strategies.forEach(s => {
        md += `### ${s.title} (\`${s.id}\`)\n`;
        md += `${s.description}\n`;
        md += `*ตอบสนองต่อ: ${s.addressesChallengeIds.join(', ')}*\n\n`;
    });
    md += `---\n\n`;

    md += `## ความเชื่อหลัก\n`;
    plan.beliefs.forEach(b => {
        md += `* (\`${b.id}\`) ${b.description}\n`;
    });
    md += `\n---\n\n`;

    md += `## โลกในอุดมคติ\n`;
    plan.idealWorld.forEach(item => {
        md += `* ${item}\n`;
    });
    md += `\n`;

    return md;
}

const generateMarkdownForAgentReport = (report: AgentReport): string => {
    let md = `# รายงานการสืบค้นเชิงลึกจาก Agent\n\n`;
    md += `${report.report}\n\n`;
    md += `---\n\n`;
    md += `## แหล่งข้อมูล\n`;
    if (report.sources && report.sources.length > 0) {
        report.sources.forEach(s => md += `* [${s.title || 'แหล่งข้อมูลไม่มีชื่อ'}](${s.uri})\n`);
    } else {
        md += `ไม่พบแหล่งข้อมูล\n`;
    }
    return md;
};

export const exportResult = (result: AnalysisResult, prompt: string) => {
    let markdownContent = '';
    let filename = `การวิเคราะห์-พรรคประชาชน-ai.md`;
    const timestamp = new Date().toISOString().split('T')[0];

    switch (result.type) {
        case 'comprehensive':
            markdownContent = generateMarkdownForComprehensive(result.data);
            filename = `บทสรุปข่าวกรอง-${timestamp}.md`;
            break;
        case 'dossier':
            markdownContent = generateMarkdownForDossier(result.data);
            filename = `แฟ้มข้อมูลไซเบอร์-${result.data.personOfInterest.replace(/\s/g, '_')}-${timestamp}.md`;
            break;
        case 'briefing':
            markdownContent = generateMarkdownForBriefing(result.data);
            filename = `บทสรุปข่าวกรอง-${result.data.topic.slice(0, 30).replace(/\s/g, '_')}-${timestamp}.md`;
            break;
        case 'plan':
            markdownContent = generateMarkdownForPlan(result.data);
            filename = `แผนกลยุทธ์-substrate-${result.data.scope.slice(0, 30).replace(/\s/g, '_')}-${timestamp}.md`;
            break;
        case 'procurement':
            // Placeholder for procurement markdown export
            markdownContent = JSON.stringify(result.data, null, 2);
            filename = `วิเคราะห์การจัดซื้อ-${timestamp}.json`;
            break;
        case 'agent_report':
            markdownContent = generateMarkdownForAgentReport(result.data);
            filename = `สืบค้นเชิงลึก-${prompt.replace('Deep Search: ', '').slice(0, 30).replace(/\s/g, '_')}-${timestamp}.md`;
            break;
        default:
            console.error("Unknown result type for export");
            return;
    }

    if(markdownContent){
        const mimeType = filename.endsWith('.json') ? 'application/json' : 'text/markdown;charset=utf-8';
        downloadFile(filename, markdownContent, mimeType);
    } else {
        alert("ยังไม่รองรับการส่งออกสำหรับรายงานประเภทนี้");
    }
};