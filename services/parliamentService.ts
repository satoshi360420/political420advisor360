
// Mock service to simulate fetching data from the parliament API

export interface NewAgenda {
    title: string;
    description: string;
}

export const fetchNewAgendas = async (): Promise<NewAgenda[]> => {
    // In a real application, this would be a fetch() call to an external API.
    // Here, we simulate a network delay and return mock data.
    return new Promise(resolve => {
        setTimeout(() => {
            // Return an empty array sometimes to simulate no new agendas
            if (Math.random() > 0.3) {
                resolve([
                    { 
                        title: 'พ.ร.บ. ภาษีสินทรัพย์ดิจิทัล ฉบับใหม่', 
                        description: 'เสนอการปรับปรุงโครงสร้างการเก็บภาษีกำไรจากการลงทุนในคริปโตเคอร์เรนซีและสินทรัพย์ดิจิทัล' 
                    },
                    { 
                        title: 'ร่าง พ.ร.บ. อากาศสะอาดเพื่อประชาชน', 
                        description: 'เสนอกฎหมายแม่บทเพื่อจัดการปัญหามลพิษทางอากาศ โดยเฉพาะฝุ่น PM2.5 และมลพิษข้ามพรมแดน' 
                    }
                ]);
            } else {
                resolve([]);
            }
        }, 1500);
    });
};
